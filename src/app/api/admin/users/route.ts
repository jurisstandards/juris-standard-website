import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getServiceRoleClient } from "@/lib/supabase";

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];
const ALLOWED_ROLES = ["admin", "editor", "contributor", "user"];

async function verifyAdmin(req: NextRequest): Promise<boolean> {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return false;
    const authClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const {
      data: { user },
    } = await authClient.auth.getUser();
    if (!user) return false;
    if (ADMIN_EMAILS.includes((user.email ?? "").toLowerCase())) return true;

    const db = getServiceRoleClient();
    const { data: profile } = await db
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    return profile?.role?.toLowerCase() === "admin";
  } catch {
    return false;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(req);
    if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, role } = await req.json();
    if (!id || !ALLOWED_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Valid user id and role (admin, editor, contributor, user) required" },
        { status: 400 }
      );
    }

    const db = getServiceRoleClient();
    const { error } = await db.from("profiles").update({ role }).eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to update role" }, { status: 500 });
  }
}
