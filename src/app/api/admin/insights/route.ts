import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import {
  dispatchEditorialNotification,
  ensureUniqueSlug,
  getEditorialStore,
  readEditorialBackups,
  verifyEditorialActor,
  writeEditorialStore,
} from "@/lib/editorialServer";
import {
  calculateReadingTime,
  computeSeoMetadata,
  EDITORIAL_CATEGORIES,
  EditorialArticle,
  EditorialCategory,
  EditorialStatus,
} from "@/lib/editorialTypes";

export const dynamic = "force-dynamic";

function revalidateEditorialRoutes(slug?: string) {
  try {
    revalidatePath("/");
    revalidatePath("/insights");
    revalidatePath("/sitemap.xml");
    if (slug) revalidatePath(`/insights/${slug}`);
  } catch {
    // Ignore revalidation errors outside request lifecycle
  }
}

export async function GET(req: NextRequest) {
  try {
    const actor = await verifyEditorialActor(req);
    if (!actor || actor.role === "user") {
      return NextResponse.json({ error: "Editorial access required" }, { status: 403 });
    }

    const store = await getEditorialStore();
    const backups = actor.role === "admin" ? await readEditorialBackups() : [];

    // Contributors only view their own submissions
    const visibleArticles =
      actor.role === "contributor"
        ? store.articles.filter(
            (a) => (a.createdByEmail || "").toLowerCase() === actor.email
          )
        : store.articles;

    return NextResponse.json({
      actor,
      articles: visibleArticles,
      activity: actor.role === "contributor" ? [] : store.activity,
      notifications: store.notifications,
      backups: backups.map((b) => ({
        id: b.id,
        createdAt: b.createdAt,
        reason: b.reason,
        articleCount: b.articleCount,
      })),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load editorial console" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await verifyEditorialActor(req);
    if (!actor || actor.role === "user") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const store = await getEditorialStore();
    const now = new Date().toISOString();

    const existingIdx = body.id
      ? store.articles.findIndex((a) => a.id === body.id)
      : -1;
    const existing = existingIdx >= 0 ? store.articles[existingIdx] : null;

    if (
      actor.role === "contributor" &&
      existing &&
      (existing.createdByEmail || "").toLowerCase() !== actor.email
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Article title is required." },
        { status: 400 }
      );
    }

    const category: EditorialCategory = EDITORIAL_CATEGORIES.includes(body.category)
      ? body.category
      : "Articles";

    const requestedStatus: EditorialStatus = body.status || existing?.status || "draft";

    // Enforce editorial independence & permissions: Contributors can ONLY save drafts or submit for review
    let nextStatus: EditorialStatus = requestedStatus;
    if (actor.role === "contributor") {
      nextStatus = requestedStatus === "review" ? "review" : "draft";
    }

    const introduction = String(body.introduction || "").trim();
    const articleBody = String(body.body || "").trim();
    const authorName = String(body.authorName || "").trim() || "Editorial Contributor";

    if (
      (nextStatus === "published" || nextStatus === "scheduled") &&
      (!introduction || !articleBody)
    ) {
      return NextResponse.json(
        { error: "An introduction and full article body are required before publishing or scheduling." },
        { status: 400 }
      );
    }

    const id = existing?.id || `ed-${randomUUID()}`;
    const slug = ensureUniqueSlug(
      body.slug || existing?.slug || title,
      store.articles,
      id
    );

    const references: string[] = Array.isArray(body.references)
      ? body.references.map((r: any) => String(r).trim()).filter(Boolean)
      : String(body.references || "")
          .split(/\r?\n/)
          .map((r) => r.trim())
          .filter(Boolean);

    const seo = computeSeoMetadata({
      title,
      introduction,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
    });

    let publishedAt = existing?.publishedAt ?? null;
    let scheduledAt =
      nextStatus === "scheduled" && body.scheduledAt
        ? new Date(body.scheduledAt).toISOString()
        : null;

    if (nextStatus === "published" && !publishedAt) {
      publishedAt = now;
    }
    if (nextStatus !== "scheduled") {
      scheduledAt = null;
    }

    const approvedByEmail =
      nextStatus === "approved" || nextStatus === "published" || nextStatus === "scheduled"
        ? existing?.approvedByEmail || actor.email
        : existing?.approvedByEmail ?? null;

    const isFeatured =
      actor.role !== "contributor" && nextStatus === "published"
        ? Boolean(body.isFeatured ?? existing?.isFeatured)
        : false;

    if (isFeatured) {
      store.articles.forEach((a) => {
        if (a.id !== id) a.isFeatured = false;
      });
    }

    const savedArticle: EditorialArticle = {
      id,
      slug,
      title,
      introduction,
      body: articleBody,
      category,
      coverImage:
        String(body.coverImage || "").trim() || "/collections/firm_lobby_hero.jpg",
      authorName,
      authorDesignation: String(body.authorDesignation || "").trim(),
      authorAffiliation: String(body.authorAffiliation || "").trim(),
      authorBio: String(body.authorBio || "").trim(),
      conflictDisclosure: String(body.conflictDisclosure || "").trim(),
      references,
      status: nextStatus,
      isFeatured,
      publishedAt,
      scheduledAt,
      failedScheduleError: null,
      readingTimeMinutes: calculateReadingTime(articleBody, introduction),
      seoTitle: body.seoTitle?.trim() || seo.title,
      seoDescription: body.seoDescription?.trim() || seo.description,
      createdByEmail: existing?.createdByEmail || actor.email,
      createdByRole: existing?.createdByRole || actor.role,
      approvedByEmail,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      store.articles[existingIdx] = savedArticle;
    } else {
      store.articles.unshift(savedArticle);
    }

    const actionLabel =
      nextStatus === "published" && existing?.status !== "published"
        ? "Published"
        : nextStatus === "scheduled"
        ? "Scheduled for Publication"
        : nextStatus === "review" && existing?.status !== "review"
        ? "Submitted for Editorial Review"
        : nextStatus === "approved" && existing?.status !== "approved"
        ? "Approved"
        : existing
        ? "Updated Article"
        : "Created Draft";

    store.activity.unshift({
      id: `act-${randomUUID().slice(0, 8)}`,
      articleId: savedArticle.id,
      articleTitle: savedArticle.title,
      action: actionLabel,
      actorEmail: actor.email,
      timestamp: now,
    });

    await writeEditorialStore(
      store,
      nextStatus === "published" ? `Published: ${savedArticle.title}` : undefined
    );

    if (nextStatus === "review" && existing?.status !== "review") {
      await dispatchEditorialNotification(
        store.notifications,
        actor.role === "contributor" ? "onNewSubmission" : "onPendingApproval",
        `Pending Editorial Review: ${savedArticle.title}`,
        `"${savedArticle.title}" (${savedArticle.category}) was submitted for review by ${actor.email}.`
      );
    }

    revalidateEditorialRoutes(savedArticle.slug);
    return NextResponse.json({ success: true, article: savedArticle });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to save article" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const actor = await verifyEditorialActor(req);
    if (!actor || actor.role === "user" || actor.role === "contributor") {
      return NextResponse.json(
        { error: "Authorised Editor or Administrator privileges required." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const store = await getEditorialStore();
    const now = new Date().toISOString();

    // Settings update (Administrator only)
    if (body.action === "update_notifications") {
      if (actor.role !== "admin") {
        return NextResponse.json({ error: "Administrator required" }, { status: 403 });
      }
      store.notifications = {
        ...store.notifications,
        ...(body.notifications || {}),
      };
      await writeEditorialStore(store);
      return NextResponse.json({ success: true, notifications: store.notifications });
    }

    // Restore automatic backup snapshot (Administrator only)
    if (body.action === "restore_backup") {
      if (actor.role !== "admin") {
        return NextResponse.json({ error: "Administrator required" }, { status: 403 });
      }
      const backups = await readEditorialBackups();
      const target = backups.find((b) => b.id === body.backupId);
      if (!target) {
        return NextResponse.json({ error: "Backup snapshot not found" }, { status: 404 });
      }
      store.articles = structuredClone(target.articles);
      store.activity.unshift({
        id: `act-${randomUUID().slice(0, 8)}`,
        articleId: "system",
        articleTitle: `Snapshot (${new Date(target.createdAt).toLocaleDateString("en-GB")})`,
        action: "Restored Editorial Backup",
        actorEmail: actor.email,
        timestamp: now,
      });
      await writeEditorialStore(store, `Before restoring backup ${target.id}`);
      revalidateEditorialRoutes();
      return NextResponse.json({ success: true, articles: store.articles });
    }

    const article = store.articles.find((a) => a.id === body.id);
    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const action = String(body.action || "");
    let logLabel = "";
    let backupReason: string | undefined;

    switch (action) {
      case "submit_review":
        article.status = "review";
        logLabel = "Moved to Editorial Review";
        break;

      case "approve":
        article.status = "approved";
        article.approvedByEmail = actor.email;
        article.failedScheduleError = null;
        logLabel = "Approved for Publication";
        await dispatchEditorialNotification(
          store.notifications,
          "onEditorialDecision",
          `Approved: ${article.title}`,
          `"${article.title}" has been approved by ${actor.email}.`
        );
        break;

      case "schedule": {
        if (!body.scheduledAt) {
          return NextResponse.json(
            { error: "Please select a valid publication date and time." },
            { status: 400 }
          );
        }
        if (!article.introduction.trim() || !article.body.trim()) {
          return NextResponse.json(
            { error: "Complete the introduction and article body before scheduling." },
            { status: 400 }
          );
        }
        article.status = "scheduled";
        article.scheduledAt = new Date(body.scheduledAt).toISOString();
        article.approvedByEmail = article.approvedByEmail || actor.email;
        article.failedScheduleError = null;
        logLabel = "Scheduled Publication";
        break;
      }

      case "publish":
        if (!article.introduction.trim() || !article.body.trim()) {
          return NextResponse.json(
            { error: "Complete the introduction and article body before publishing." },
            { status: 400 }
          );
        }
        article.status = "published";
        article.publishedAt = article.publishedAt || now;
        article.scheduledAt = null;
        article.approvedByEmail = article.approvedByEmail || actor.email;
        article.failedScheduleError = null;
        logLabel = "Published";
        backupReason = `Published: ${article.title}`;
        await dispatchEditorialNotification(
          store.notifications,
          "onEditorialDecision",
          `Published: ${article.title}`,
          `"${article.title}" is now live on Insights & Editorial.`
        );
        break;

      case "feature":
        if (article.status !== "published") {
          return NextResponse.json(
            { error: "Only published articles can be selected as Editor's Selection." },
            { status: 400 }
          );
        }
        store.articles.forEach((a) => {
          a.isFeatured = a.id === article.id;
        });
        logLabel = "Selected as Editor's Selection";
        break;

      case "unfeature":
        article.isFeatured = false;
        logLabel = "Removed from Editor's Selection";
        break;

      case "archive":
        article.status = "archived";
        article.isFeatured = false;
        article.scheduledAt = null;
        logLabel = "Archived";
        backupReason = `Archived: ${article.title}`;
        break;

      case "restore":
        article.status = article.publishedAt ? "approved" : "draft";
        logLabel = "Restored from Archive";
        break;

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }

    article.updatedAt = now;
    store.activity.unshift({
      id: `act-${randomUUID().slice(0, 8)}`,
      articleId: article.id,
      articleTitle: article.title,
      action: logLabel,
      actorEmail: actor.email,
      timestamp: now,
    });

    await writeEditorialStore(store, backupReason);
    revalidateEditorialRoutes(article.slug);

    return NextResponse.json({
      success: true,
      article,
      articles: store.articles,
      activity: store.activity,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Action failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await verifyEditorialActor(req);
    if (!actor || actor.role !== "admin") {
      return NextResponse.json(
        { error: "Only an Administrator can permanently delete publications." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Article ID required" }, { status: 400 });
    }

    const store = await getEditorialStore();
    const target = store.articles.find((a) => a.id === id);
    if (!target) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Save snapshot BEFORE deletion so recovery is always possible
    await writeEditorialStore(store, `Pre-delete backup: ${target.title}`);

    store.articles = store.articles.filter((a) => a.id !== id);
    store.activity.unshift({
      id: `act-${randomUUID().slice(0, 8)}`,
      articleId: id,
      articleTitle: target.title,
      action: "Deleted Permanently",
      actorEmail: actor.email,
      timestamp: new Date().toISOString(),
    });

    await writeEditorialStore(store);
    revalidateEditorialRoutes(target.slug);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Delete failed" },
      { status: 500 }
    );
  }
}
