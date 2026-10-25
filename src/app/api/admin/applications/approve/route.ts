import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase";
import { CATEGORIES, normalizeDivision, tierForCategory } from "@/lib/adminConstants";
import { sendApprovalEmail } from "@/lib/email";

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { application_id, assigned_category, assigned_year, admin_note } = body;
    // Always store the canonical division string the public pages filter on (with trademark symbol)
    const assigned_division = normalizeDivision(body.assigned_division);
    if (!application_id || !assigned_division || !assigned_category || !assigned_year) {
      return NextResponse.json({ error: "application_id, assigned_division, assigned_category, assigned_year required" }, { status: 400 });
    }

    if (!assigned_division) {
      return NextResponse.json({ error: `Unknown division: ${body.assigned_division}` }, { status: 400 });
    }
    if (!(CATEGORIES[assigned_division] ?? []).includes(assigned_category)) {
      return NextResponse.json({ error: `Category "${assigned_category}" does not belong to ${assigned_division}` }, { status: 400 });
    }

    const db = getServiceRoleClient();

    const { data: app, error: fetchErr } = await db
      .from("firm_applications")
      .select("*")
      .eq("id", application_id)
      .single();

    if (fetchErr || !app) return NextResponse.json({ error: "Application not found" }, { status: 404 });

    const baseSlug = slugify(app.firm_name);
    // Make unique: append year + random suffix to avoid overwriting a different firm with same name
    const id = `${baseSlug}-${assigned_year}-${Math.random().toString(36).slice(2, 6)}`;
    const allRecords = await db.from("juris_records").select("id").order("created_at");
    const count = (allRecords.data?.length ?? 0) + 1;
    const recognitionId = `JS-${assigned_division.slice(0, 3).toUpperCase().replace(/ /g, "")}-${assigned_year}-${String(count).padStart(3, "0")}`;

    const recognisedName = app.firm_type === "Legal Professional" ? (app.contact_name || app.firm_name) : app.firm_name;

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
      badge: `RECOGNISED - ${assigned_year}`,
      logoType: "text",
      whyThisRecord: app.key_areas_for_recognition || "",
      // Link back to the submitting user so My Records page can filter correctly
      linked_user_id: app.submitted_by_user_id || null,
      linked_user_email: app.contact_email || null,
      sort_order: null,    // admin can set this later via Records panel
      is_visible: true,    // visible by default
      firmInfo: {
        firm_name: app.firm_type === "Legal Professional" ? app.firm_name : "",
        designation: app.contact_designation || "",
        founded: app.year_established || "",
        size: app.firm_size || "",
        description: app.about_firm || "",
        website: app.website_url || "",
        partners: app.num_partners || "",
        lawyers: app.num_lawyers || "",
        offices: app.offices || "",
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

    // Send official congratulations / recognition confirmed email to the applicant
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

    return NextResponse.json({ success: true, record_id: id, email_sent: emailSent });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
