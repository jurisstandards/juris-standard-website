import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase";
import {
  CATEGORIES,
  normalizeDivision,
  tierForCategory,
} from "@/lib/adminConstants";
import { sendApprovalEmail } from "@/lib/email";

const PRIVATE_BUCKET = "submission-documents";
const PUBLIC_BUCKET = "public-media";

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function ensurePublicBucket(db: ReturnType<typeof getServiceRoleClient>) {
  const { data } = await db.storage.getBucket(PUBLIC_BUCKET);
  if (!data) {
    await db.storage.createBucket(PUBLIC_BUCKET, {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/svg+xml",
      ],
    });
  } else if (!data.public) {
    await db.storage.updateBucket(PUBLIC_BUCKET, { public: true });
  }
}

async function promotePrivateFileToPublic(
  db: ReturnType<typeof getServiceRoleClient>,
  fileEntry: any,
  recordId: string,
  slot: "photo" | "logo"
): Promise<string> {
  if (!fileEntry || typeof fileEntry !== "object") return "";
  if (fileEntry.url && fileEntry.bucket === PUBLIC_BUCKET) {
    return String(fileEntry.url);
  }
  if (!fileEntry.path) return "";

  const srcBucket = fileEntry.bucket || PRIVATE_BUCKET;
  if (srcBucket === PUBLIC_BUCKET) {
    const { data } = db.storage
      .from(PUBLIC_BUCKET)
      .getPublicUrl(fileEntry.path);
    return data.publicUrl;
  }

  const { data: blob, error: dlErr } = await db.storage
    .from(srcBucket)
    .download(fileEntry.path);
  if (dlErr || !blob) return "";

  const safeName = String(fileEntry.name || `${slot}.png`)
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .slice(-60);
  const destPath = `approved/${recordId}-${slot}-${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await blob.arrayBuffer());

  const { error: upErr } = await db.storage
    .from(PUBLIC_BUCKET)
    .upload(destPath, buffer, {
      contentType: fileEntry.type || blob.type || "image/png",
      upsert: true,
    });
  if (upErr) return "";

  const { data: pub } = db.storage.from(PUBLIC_BUCKET).getPublicUrl(destPath);
  return pub.publicUrl;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      application_id,
      assigned_category,
      assigned_year,
      admin_note,
      curated_photo_url,
      curated_logo_url,
    } = body;
    // Always store the canonical division string the public pages filter on (with trademark symbol)
    const assigned_division = normalizeDivision(body.assigned_division);
    if (
      !application_id ||
      !assigned_division ||
      !assigned_category ||
      !assigned_year
    ) {
      return NextResponse.json(
        {
          error:
            "application_id, assigned_division, assigned_category, assigned_year required",
        },
        { status: 400 }
      );
    }

    if (!(CATEGORIES[assigned_division] ?? []).includes(assigned_category)) {
      return NextResponse.json(
        {
          error: `Category "${assigned_category}" does not belong to ${assigned_division}`,
        },
        { status: 400 }
      );
    }

    const db = getServiceRoleClient();
    await ensurePublicBucket(db);

    const { data: app, error: fetchErr } = await db
      .from("firm_applications")
      .select("*")
      .eq("id", application_id)
      .single();

    if (fetchErr || !app) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    const baseSlug = slugify(app.firm_name);
    // Make unique: append year + random suffix to avoid overwriting a different firm with same name
    const id = `${baseSlug}-${assigned_year}-${Math.random().toString(36).slice(2, 6)}`;
    const allRecords = await db
      .from("juris_records")
      .select("id")
      .order("created_at");
    const count = (allRecords.data?.length ?? 0) + 1;
    const recognitionId = `JS-${assigned_division
      .slice(0, 3)
      .toUpperCase()
      .replace(/ /g, "")}-${assigned_year}-${String(count).padStart(3, "0")}`;

    const recognisedName =
      app.firm_type === "Legal Professional"
        ? app.contact_name || app.firm_name
        : app.firm_name;

    // Resolve public Photo & Logo URLs:
    // Priority 1: Admin's curated/edited version (passed directly or saved on app.documents)
    // Priority 2: Applicant's uploaded original promoted into the public-media bucket
    const docs =
      app.documents && typeof app.documents === "object" ? app.documents : {};
    const isFirmOrOrg =
      assigned_division.startsWith("Law Firm") ||
      assigned_division.toLowerCase().includes("innovation");

    let finalPhotoUrl: string =
      curated_photo_url || docs.curated_photo?.url || "";
    let finalLogoUrl: string =
      curated_logo_url || docs.curated_logo?.url || app.logo_url || "";

    if (!finalPhotoUrl && docs.photo) {
      finalPhotoUrl = await promotePrivateFileToPublic(
        db,
        docs.photo,
        id,
        "photo"
      );
    }
    if (!finalLogoUrl && docs.logo) {
      finalLogoUrl = await promotePrivateFileToPublic(
        db,
        docs.logo,
        id,
        "logo"
      );
    }
    // Graceful fallback for Law Firms / Organisations that uploaded their logo into the `photo` slot
    if (isFirmOrOrg && !finalLogoUrl && finalPhotoUrl) {
      finalLogoUrl = finalPhotoUrl;
    }

    const subIdentity = app.submission_details?.identity || {};
    const individualFirmName =
      app.firm_type === "Legal Professional"
        ? subIdentity.organization ||
          (app.firm_name !== recognisedName ? app.firm_name : "")
        : "";

    const record = {
      id,
      recognitionId,
      name: recognisedName,
      type: app.firm_type || "law_firm",
      division: assigned_division,
      category: assigned_category,
      tier: tierForCategory(assigned_division, assigned_category),
      year: assigned_year,
      location: app.headquarters_city || "",
      jurisdiction: app.country || "India",
      practiceAreas: app.practice_areas ?? [],
      status: "active",
      badge: `RECOGNISED · ${assigned_year}`,
      logoType: finalLogoUrl ? "image" : "text",
      whyThisRecord: app.key_areas_for_recognition || "",
      linked_user_id: app.submitted_by_user_id || null,
      linked_user_email: app.contact_email || null,
      sort_order: null,
      is_visible: true,
      firmInfo: {
        firm_name: individualFirmName,
        designation: app.contact_designation || "",
        founded: app.year_established || "",
        size: app.firm_size || "",
        description: app.about_firm || "",
        website: app.website_url || "",
        partners: app.num_partners || "",
        lawyers: app.num_lawyers || "",
        offices: app.offices || "",
        photo_url: finalPhotoUrl,
        logo_url: finalLogoUrl,
      },
      recognitionHistory: [],
      relatedRecords: [],
    };

    const { error: recErr } = await db.from("juris_records").upsert(record);
    if (recErr) throw recErr;

    const { error: updErr } = await db
      .from("firm_applications")
      .update({
        status: "approved",
        assigned_division,
        assigned_category,
        assigned_year,
        admin_note: admin_note || null,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", application_id);
    if (updErr) throw updErr;

    let emailSent = false;
    if (app.contact_email) {
      emailSent = await sendApprovalEmail({
        application_id: app.id,
        contact_email: app.contact_email,
        contact_name: app.contact_name,
        recognised_name: recognisedName,
        division: assigned_division,
        category: assigned_category,
        year: assigned_year,
        recognitionId,
        recordId: id,
      });
    }

    return NextResponse.json({
      success: true,
      record_id: id,
      photo_url: finalPhotoUrl,
      logo_url: finalLogoUrl,
      email_sent: emailSent,
    });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
