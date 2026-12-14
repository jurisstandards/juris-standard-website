import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";
import { sendSubmissionReceiptEmail } from "@/lib/email";
import {
  APP_META_PREFIX,
  loadApplicationCompanionMetaMap,
  saveApplicationCompanionMeta,
} from "@/lib/jurisRecordsSafe";

function getAuthClient(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: authHeader ? { Authorization: authHeader } : {} } }
  );
}

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

async function verifyAdmin(req: NextRequest) {
  const authClient = getAuthClient(req);
  const {
    data: { user },
  } = await authClient.auth.getUser();
  if (!user) return { ok: false as const, status: 401, error: "Unauthorized" };

  if (!ADMIN_EMAILS.includes((user.email ?? "").toLowerCase())) {
    const db2 = getServiceRoleClient();
    const { data: profile } = await db2
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role?.toLowerCase() !== "admin") {
      return { ok: false as const, status: 403, error: "Forbidden" };
    }
  }
  return { ok: true as const, user };
}

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdmin(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const db = getServiceRoleClient();
    const { data, error } = await db
      .from("firm_applications")
      .select("*")
      .order("submitted_at", { ascending: false });

    if (error) throw error;

    const rows = data ?? [];
    const companionMap = await loadApplicationCompanionMetaMap(
      db,
      rows.map((r: any) => String(r.id))
    );

    // Merge companion documents & submission_details + generate signed preview/download URLs
    await Promise.all(
      rows.map(async (row: any) => {
        const companion = companionMap[String(row.id)];
        if (companion) {
          if (
            (!row.documents || Object.keys(row.documents).length === 0) &&
            companion.documents
          ) {
            row.documents = companion.documents;
          } else if (row.documents && companion.documents) {
            row.documents = { ...row.documents, ...companion.documents };
          }
          if (!row.submission_details && companion.submission_details) {
            row.submission_details = companion.submission_details;
          }
          if (!row.submitted_by_user_id && companion.submitted_by_user_id) {
            row.submitted_by_user_id = companion.submitted_by_user_id;
          }
        }

        const docs =
          row.documents && typeof row.documents === "object"
            ? row.documents
            : {};
        const links: Record<string, any> = {};
        await Promise.all(
          Object.entries(docs).map(async ([key, f]: [string, any]) => {
            if (!f || typeof f !== "object") return;
            const bucket = f.bucket || "submission-documents";
            const fileName = f.name || `${key}-file`;

            if (bucket === "public-media" && f.url) {
              let downloadUrl = f.url;
              if (f.path) {
                const { data: dlSigned } = await db.storage
                  .from("public-media")
                  .createSignedUrl(f.path, 60 * 60, { download: fileName });
                if (dlSigned?.signedUrl) downloadUrl = dlSigned.signedUrl;
              }
              links[key] = { ...f, url: f.url, download_url: downloadUrl };
              return;
            }

            if (!f.path) return;
            const [{ data: viewSigned }, { data: dlSigned }] =
              await Promise.all([
                db.storage.from(bucket).createSignedUrl(f.path, 60 * 60),
                db.storage
                  .from(bucket)
                  .createSignedUrl(f.path, 60 * 60, { download: fileName }),
              ]);
            if (viewSigned?.signedUrl) {
              links[key] = {
                ...f,
                url: viewSigned.signedUrl,
                download_url: dlSigned?.signedUrl || viewSigned.signedUrl,
              };
            }
          })
        );
        row.document_links = links;
      })
    );
    return NextResponse.json(rows);
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authClient = getAuthClient(req);
    const {
      data: { user },
    } = await authClient.auth.getUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { firm_name, contact_name, contact_email } = body;
    if (!firm_name || !contact_name || !contact_email) {
      return NextResponse.json(
        { error: "firm_name, contact_name, contact_email are required" },
        { status: 400 }
      );
    }

    const db = getServiceRoleClient();
    let detailsSaved = true;
    let { data, error } = await db
      .from("firm_applications")
      .insert({ ...body, submitted_by_user_id: user.id, status: "pending" })
      .select()
      .single();

    if (
      error &&
      /documents|submission_details|submitted_by_user_id|column/i.test(
        error.message || ""
      )
    ) {
      const {
        documents: _d,
        submission_details: _s,
        logo_url: _l,
        ...legacyBody
      } = body;
      detailsSaved = false;
      ({ data, error } = await db
        .from("firm_applications")
        .insert({
          ...legacyBody,
          submitted_by_user_id: user.id,
          status: "pending",
        })
        .select()
        .single());

      if (error && /submitted_by_user_id|column/i.test(error.message || "")) {
        ({ data, error } = await db
          .from("firm_applications")
          .insert({
            ...legacyBody,
            status: "pending",
          })
          .select()
          .single());
      }
    }

    if (error) throw error;

    // Always persist documents & submission_details in companion juris_records row so nothing is ever lost
    if (data?.id && (body.documents || body.submission_details)) {
      await saveApplicationCompanionMeta(db, String(data.id), {
        documents: body.documents || {},
        submission_details: body.submission_details || {},
        submitted_by_user_id: user.id,
      });
      detailsSaved = true;
    }

    let emailSent = false;
    if (data?.contact_email) {
      emailSent = await sendSubmissionReceiptEmail({
        id: data.id,
        contact_email: data.contact_email,
        contact_name: data.contact_name,
        firm_name: data.firm_name,
        firm_type: data.firm_type,
        applying_for_division: data.applying_for_division,
        practice_areas: data.practice_areas,
        submitted_at: data.submitted_at,
      });
    }

    return NextResponse.json({
      success: true,
      id: data.id,
      email_sent: emailSent,
      details_saved: detailsSaved,
    });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await verifyAdmin(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const {
      id,
      status,
      admin_note,
      assigned_division,
      assigned_category,
      assigned_year,
      documents,
      logo_url,
    } = body;
    if (!id)
      return NextResponse.json({ error: "id required" }, { status: 400 });

    const db = getServiceRoleClient();
    const updatePayload: Record<string, unknown> = {};
    if (status !== undefined) {
      updatePayload.status = status;
      updatePayload.reviewed_at = new Date().toISOString();
    }
    if (admin_note !== undefined) updatePayload.admin_note = admin_note;
    if (assigned_division !== undefined)
      updatePayload.assigned_division = assigned_division;
    if (assigned_category !== undefined)
      updatePayload.assigned_category = assigned_category;
    if (assigned_year !== undefined)
      updatePayload.assigned_year = assigned_year;
    if (documents !== undefined) updatePayload.documents = documents;
    if (logo_url !== undefined) updatePayload.logo_url = logo_url;

    // Always persist updated documents (like curated_photo / curated_logo) in companion storage too
    if (documents !== undefined) {
      await saveApplicationCompanionMeta(db, String(id), { documents });
    }

    let { error } = await db
      .from("firm_applications")
      .update(updatePayload)
      .eq("id", id);

    if (error && /documents|logo_url|column/i.test(error.message || "")) {
      const { documents: _d, logo_url: _l, ...fallbackPayload } = updatePayload;
      if (Object.keys(fallbackPayload).length > 0) {
        ({ error } = await db
          .from("firm_applications")
          .update(fallbackPayload)
          .eq("id", id));
      } else {
        error = null;
      }
    }

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await verifyAdmin(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id)
      return NextResponse.json({ error: "id required" }, { status: 400 });

    const db = getServiceRoleClient();
    const { error } = await db.from("firm_applications").delete().eq("id", id);
    await db.from("juris_records").delete().eq("id", `${APP_META_PREFIX}${id}`);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
