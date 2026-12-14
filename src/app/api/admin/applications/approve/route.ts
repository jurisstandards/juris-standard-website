import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase";
import {
  CATEGORIES,
  normalizeDivision,
  tierForCategory,
} from "@/lib/adminConstants";
import { sendApprovalEmail } from "@/lib/email";
import {
  loadApplicationCompanionMetaMap,
  safeUpsertJurisRecord,
} from "@/lib/jurisRecordsSafe";

const PRIVATE_BUCKET = "submission-documents";
const PUBLIC_BUCKET = "public-media";

function slugify(str: string) {
  return (str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getDivisionProfilePath(division: string, id: string): string {
  const lower = (division || "").toLowerCase();
  if (lower.startsWith("law firm")) return `/juris-index/law-firms/${id}`;
  if (lower.includes("innovation")) return `/juris-index/legal-innovation/${id}`;
  if (lower.includes("litigation"))
    return `/juris-index/professionals/litigation-masters/${id}`;
  if (lower.includes("women"))
    return `/juris-index/professionals/women-leaders/${id}`;
  if (lower.includes("future"))
    return `/juris-index/professionals/future-leaders/${id}`;
  return `/juris-index/professionals/corporate-elite/${id}`;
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
  if (!fileEntry.path) {
    return fileEntry.url ? String(fileEntry.url) : "";
  }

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

    // Merge companion metadata if documents / submission_details were stored in companion row
    const companionMap = await loadApplicationCompanionMetaMap(db, [
      String(application_id),
    ]);
    const companion = companionMap[String(application_id)];
    const docs = {
      ...(app.documents && typeof app.documents === "object"
        ? app.documents
        : {}),
      ...(companion?.documents && typeof companion.documents === "object"
        ? companion.documents
        : {}),
    };
    const subDetails =
      (app.submission_details && typeof app.submission_details === "object"
        ? app.submission_details
        : null) ||
      (companion?.submission_details &&
      typeof companion.submission_details === "object"
        ? companion.submission_details
        : {});

    const submittedByUserId =
      app.submitted_by_user_id || companion?.submitted_by_user_id || null;

    const subIdentity = subDetails?.identity || {};
    const subPractice = subDetails?.practice || {};
    const subBiography = subDetails?.biography || {};
    const subPresence = subDetails?.presence || {};

    const isFirmOrOrg =
      assigned_division.startsWith("Law Firm") ||
      assigned_division.toLowerCase().includes("innovation");

    const recognisedName = !isFirmOrOrg
      ? subIdentity.fullName || app.contact_name || app.firm_name
      : subIdentity.firmName ||
        subIdentity.orgName ||
        app.firm_name ||
        app.contact_name;

    const baseSlug = slugify(recognisedName || app.firm_name || "record");
    const id = `${baseSlug}-${assigned_year}-${Math.random().toString(36).slice(2, 6)}`;

    const allRecords = await db.from("juris_records").select("id");
    const nonSysCount =
      (allRecords.data || []).filter(
        (r: any) => !String(r.id || "").startsWith("__sys_")
      ).length + 1;
    const recognitionId = `JS-${assigned_division
      .slice(0, 3)
      .toUpperCase()
      .replace(/[^A-Z]/g, "")}-${assigned_year}-${String(nonSysCount).padStart(3, "0")}`;

    // Resolve public Photo & Logo URLs
    let finalPhotoUrl: string =
      curated_photo_url || docs.curated_photo?.url || "";
    let finalLogoUrl: string =
      curated_logo_url || docs.curated_logo?.url || app.logo_url || "";

    const rawPhotoEntry = docs.photo || docs.portrait || docs.headshot;
    const rawLogoEntry = docs.logo || docs.firmLogo;

    if (!finalPhotoUrl && rawPhotoEntry) {
      finalPhotoUrl = await promotePrivateFileToPublic(
        db,
        rawPhotoEntry,
        id,
        "photo"
      );
    }
    if (!finalLogoUrl && rawLogoEntry) {
      finalLogoUrl = await promotePrivateFileToPublic(
        db,
        rawLogoEntry,
        id,
        "logo"
      );
    }

    // Smart cross-slot fallback so uploaded media always displays on cards & profiles
    if (isFirmOrOrg && !finalLogoUrl && finalPhotoUrl) {
      finalLogoUrl = finalPhotoUrl;
    }
    if (!isFirmOrOrg && !finalPhotoUrl && finalLogoUrl) {
      finalPhotoUrl = finalLogoUrl;
    }

    const individualFirmName = !isFirmOrOrg
      ? subIdentity.organization ||
        (app.firm_name && app.firm_name !== recognisedName ? app.firm_name : "")
      : "";

    const fullNarrative =
      app.about_firm ||
      subBiography.bio ||
      subBiography.firmHistory ||
      subBiography.companyInnovation ||
      subBiography.publicationPhilosophy ||
      "";

    const practiceAreasList: string[] =
      Array.isArray(app.practice_areas) && app.practice_areas.length > 0
        ? app.practice_areas
        : Array.isArray(subDetails?.selected_practice_areas) &&
          subDetails.selected_practice_areas.length > 0
        ? subDetails.selected_practice_areas
        : String(
            subPractice.primaryPracticeAreas ||
              subPractice.primaryPractice ||
              subPractice.primaryInnovationArea ||
              ""
          )
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

    const record = {
      id,
      recognitionId,
      name: recognisedName,
      type: isFirmOrOrg
        ? assigned_division.startsWith("Law Firm")
          ? "law_firm"
          : "organisation"
        : "professional",
      division: assigned_division,
      category: assigned_category,
      tier: tierForCategory(assigned_division, assigned_category),
      year: String(assigned_year),
      location:
        app.headquarters_city ||
        subIdentity.hqCity ||
        subIdentity.city ||
        "",
      jurisdiction:
        app.country ||
        subIdentity.hqCountry ||
        subIdentity.country ||
        "India",
      practiceAreas: practiceAreasList,
      status: "active",
      badge: `RECOGNISED · ${assigned_year}`,
      logoType: finalLogoUrl ? "image" : "text",
      whyThisRecord:
        app.key_areas_for_recognition ||
        (practiceAreasList.length > 0
          ? `Recognised for distinguished capability and leadership across ${practiceAreasList
              .slice(0, 4)
              .join(", ")}.`
          : ""),
      linked_user_id: submittedByUserId,
      linked_user_email: app.contact_email || null,
      sort_order: null,
      is_visible: true,
      firmInfo: {
        firm_name: individualFirmName,
        designation:
          subIdentity.designation || app.contact_designation || "",
        managing_partner:
          subIdentity.managingPartner ||
          (isFirmOrOrg ? app.contact_name : "") ||
          "",
        founder_ceo: subIdentity.founderCeo || "",
        founded: app.year_established || subIdentity.yearEstablished || "",
        size:
          app.firm_size ||
          subPractice.firmSize ||
          subPractice.orgSize ||
          subPractice.teamSize ||
          "",
        years_of_practice: subPractice.yearsOfPractice || "",
        description: fullNarrative,
        full_bio: fullNarrative,
        achievements:
          app.achievements ||
          subPresence.publications ||
          subPresence.publicationsInsights ||
          subPresence.caseStudies ||
          "",
        industries:
          subPractice.industries ||
          subPractice.industriesServed ||
          subPractice.industryFocus ||
          "",
        memberships: subPractice.memberships || "",
        secondary_practices:
          subPractice.secondaryPractices ||
          subPractice.secondaryPracticeAreas ||
          "",
        product_category: subPractice.productCategory || "",
        markets_served:
          subPractice.marketsServed || subPractice.geographicCoverage || "",
        website:
          app.website_url ||
          subPresence.website ||
          subPresence.firmProfile ||
          subPresence.productPage ||
          "",
        linkedin: subPresence.linkedin || "",
        profile_url: subPresence.profileUrl || "",
        partners: app.num_partners || "",
        lawyers: app.num_lawyers || "",
        offices: app.offices || subPractice.officeLocations || "",
        photo_url: finalPhotoUrl,
        logo_url: finalLogoUrl,
        linked_user_id: submittedByUserId,
        authorized_emails: app.contact_email || "",
        is_visible: true,
      },
      recognitionHistory: [
        {
          year: String(assigned_year),
          division: assigned_division,
          category: assigned_category,
        },
      ],
      relatedRecords: [],
    };

    const { error: recErr } = await safeUpsertJurisRecord(db, record);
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
      record_url: getDivisionProfilePath(assigned_division, id),
      photo_url: finalPhotoUrl,
      logo_url: finalLogoUrl,
      email_sent: emailSent,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
