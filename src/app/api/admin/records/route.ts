import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { SYS_DIVISION_MARKER } from "@/lib/siteConfig";
import { tierForCategory } from "@/lib/adminConstants";
import {
  safeUpdateJurisRecord,
  safeUpsertJurisRecord,
} from "@/lib/jurisRecordsSafe";

export async function GET() {
  try {
    let client = supabase;
    try {
      const { getServiceRoleClient } = await import("@/lib/supabase");
      client = getServiceRoleClient();
    } catch {
      // Fallback to anon client
    }

    const { data, error } = await client
      .from("juris_records")
      .select("*")
      .neq("division", SYS_DIVISION_MARKER)
      .order("created_at", { ascending: false });

    if (error) throw error;
    const cleaned = (data || [])
      .filter((r: any) => !String(r.id || "").startsWith("__sys_"))
      .map((r: any) => ({
        ...r,
        is_visible:
          r.is_visible !== undefined
            ? r.is_visible
            : r.firmInfo?.is_visible !== undefined
            ? r.firmInfo.is_visible
            : true,
        sort_order:
          r.sort_order !== undefined && r.sort_order !== null
            ? r.sort_order
            : r.firmInfo?.sort_order ?? null,
        linked_user_email:
          r.linked_user_email || r.firmInfo?.authorized_emails || null,
      }));
    return NextResponse.json(cleaned);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { getServiceRoleClient } = await import("@/lib/supabase");
    const body = await req.json();
    const db = getServiceRoleClient();

    const { data, error } = await safeUpsertJurisRecord(db, body);
    if (error) throw error;

    return NextResponse.json({ success: true, id: body.id, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { getServiceRoleClient } = await import("@/lib/supabase");
    const body = await req.json();
    const {
      id,
      sort_order,
      is_visible,
      status,
      name,
      type,
      division,
      category,
      year,
      location,
      jurisdiction,
      practiceAreas,
      whyThisRecord,
      firmInfo,
      badge,
      linked_user_email,
    } = body;

    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const db = getServiceRoleClient();
    const updatePayload: Record<string, unknown> = {};

    if (sort_order !== undefined) {
      updatePayload.sort_order =
        sort_order === "" || sort_order === null ? null : Number(sort_order);
    }
    if (is_visible !== undefined) updatePayload.is_visible = Boolean(is_visible);
    if (status !== undefined) updatePayload.status = status;
    if (name !== undefined) updatePayload.name = name;
    if (type !== undefined) updatePayload.type = type;
    if (division !== undefined) updatePayload.division = division;
    if (category !== undefined) {
      updatePayload.category = category;
      if (division) {
        updatePayload.tier = tierForCategory(division, category);
      }
    }
    if (year !== undefined) {
      updatePayload.year = year;
      if (badge === undefined) updatePayload.badge = `RECOGNISED · ${year}`;
    }
    if (badge !== undefined) updatePayload.badge = badge;
    if (location !== undefined) updatePayload.location = location;
    if (jurisdiction !== undefined) updatePayload.jurisdiction = jurisdiction;
    if (practiceAreas !== undefined) updatePayload.practiceAreas = practiceAreas;
    if (whyThisRecord !== undefined) updatePayload.whyThisRecord = whyThisRecord;
    if (linked_user_email !== undefined) {
      updatePayload.linked_user_email = linked_user_email
        ? String(linked_user_email).trim()
        : null;
    }
    if (firmInfo !== undefined) {
      updatePayload.firmInfo = firmInfo;
      if (
        typeof firmInfo === "object" &&
        firmInfo !== null &&
        "logo_url" in firmInfo
      ) {
        updatePayload.logoType = (firmInfo as any).logo_url ? "image" : "text";
      }
    }

    const { error } = await safeUpdateJurisRecord(db, id, updatePayload);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { getServiceRoleClient } = await import("@/lib/supabase");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const db = getServiceRoleClient();
    const { error } = await db.from("juris_records").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
