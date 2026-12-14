import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  dispatchEditorialNotification,
  ensureUniqueSlug,
  getEditorialStore,
  verifyEditorialActor,
  writeEditorialStore,
} from "@/lib/editorialServer";
import {
  calculateReadingTime,
  EDITORIAL_CATEGORIES,
  EditorialArticle,
  EditorialCategory,
} from "@/lib/editorialTypes";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const title = String(body.title || "").trim();
    const introduction = String(body.introduction || "").trim();
    const articleBody = String(body.body || "").trim();
    const authorName = String(body.authorName || "").trim();
    const authorEmail = String(body.authorEmail || "").trim().toLowerCase();
    const authorDesignation = String(body.authorDesignation || "").trim();
    const authorAffiliation = String(body.authorAffiliation || "").trim();
    const authorBio = String(body.authorBio || "").trim();
    const conflictDisclosure =
      String(body.conflictDisclosure || "").trim() ||
      "No external commercial conflicts of interest declared.";
    const coverImage =
      String(body.coverImage || "").trim() || "/collections/firm_lobby_hero.jpg";

    const rawCat = String(body.category || "Articles").trim() as EditorialCategory;
    const category: EditorialCategory = EDITORIAL_CATEGORIES.includes(rawCat)
      ? rawCat
      : "Articles";

    const references: string[] = Array.isArray(body.references)
      ? body.references.map((r: any) => String(r).trim()).filter(Boolean)
      : String(body.referencesText || "")
          .split(/\r?\n/)
          .map((r) => r.trim())
          .filter(Boolean);

    if (!title || title.length < 8) {
      return NextResponse.json(
        { error: "Please provide a clear article headline (at least 8 characters)." },
        { status: 400 }
      );
    }
    if (!introduction || introduction.length < 30) {
      return NextResponse.json(
        {
          error:
            "Please provide an executive summary / abstract (at least 30 characters).",
        },
        { status: 400 }
      );
    }
    if (!articleBody || articleBody.length < 80) {
      return NextResponse.json(
        {
          error:
            "Please provide the full insight or article body (at least 80 characters).",
        },
        { status: 400 }
      );
    }
    if (!authorName) {
      return NextResponse.json(
        { error: "Author full name is required." },
        { status: 400 }
      );
    }
    if (!authorEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
      return NextResponse.json(
        { error: "A valid professional email address is required." },
        { status: 400 }
      );
    }

    const actor = await verifyEditorialActor(req);
    const store = await getEditorialStore();

    const id = `ed-${randomUUID()}`;
    const slug = ensureUniqueSlug(title, store.articles, id);
    const nowIso = new Date().toISOString();
    const readingTimeMinutes = calculateReadingTime(articleBody, introduction);

    const submission: EditorialArticle = {
      id,
      slug,
      title,
      introduction,
      body: articleBody,
      category,
      coverImage,
      authorName,
      authorDesignation,
      authorAffiliation,
      authorBio,
      conflictDisclosure,
      references,
      status: "review",
      isFeatured: false,
      publishedAt: null,
      scheduledAt: null,
      failedScheduleError: null,
      readingTimeMinutes,
      createdByEmail: actor?.email || authorEmail,
      createdByRole: actor?.role || "contributor",
      approvedByEmail: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.articles.unshift(submission);
    store.activity.unshift({
      id: `act-${randomUUID().slice(0, 8)}`,
      articleId: id,
      articleTitle: title,
      action: `Submitted for Editorial Review (${authorName})`,
      actorEmail: actor?.email || authorEmail,
      timestamp: nowIso,
    });

    await writeEditorialStore(store, `Public Insight Submission: ${title}`);

    await dispatchEditorialNotification(
      store.notifications,
      "onNewSubmission",
      `New Insight Submission: ${title}`,
      `${authorName} (${authorAffiliation || authorEmail}) submitted "${title}" under ${category} for editorial review.`
    );

    const referenceCode = `JS-INS-${new Date().getFullYear()}-${id
      .slice(-4)
      .toUpperCase()}`;

    return NextResponse.json({
      success: true,
      referenceCode,
      slug,
      readingTimeMinutes,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Unable to submit insight right now." },
      { status: 500 }
    );
  }
}
