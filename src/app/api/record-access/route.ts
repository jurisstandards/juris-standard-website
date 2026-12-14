import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getServiceRoleClient } from "@/lib/supabase";
import { SYS_DIVISION_MARKER } from "@/lib/siteConfig";

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

/**
 * Checks whether `userEmail` (lowercased) matches an authorized rule string.
 * Supports:
 * - Single email: "partner@khaitanco.com"
 * - Multiple comma/semicolon-separated emails: "a@firm.com, b@firm.com"
 * - Whole-firm domain wildcard: "@khaitanco.com"
 */
export function matchesAuthorizedEmails(
  userEmail: string,
  ruleStr: string | null | undefined
): boolean {
  if (!userEmail || !ruleStr) return false;
  const email = userEmail.trim().toLowerCase();
  if (!email.includes("@")) return false;
  const userDomain = "@" + email.split("@")[1];

  const tokens = String(ruleStr)
    .split(/[,;\n]+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  for (const token of tokens) {
    if (token.startsWith("@")) {
      if (token === userDomain) return true;
    } else if (token === email) {
      return true;
    }
  }
  return false;
}

async function resolveAuthenticatedUser(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!token) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const authClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const {
    data: { user },
    error,
  } = await authClient.auth.getUser(token);

  if (error || !user) return null;
  return user;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");
    const recordId = searchParams.get("id");

    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      if (mode === "mine") {
        return NextResponse.json({ isAdmin: false, records: [] });
      }
      return NextResponse.json({
        authorized: false,
        reason: "unauthenticated",
      });
    }

    const email = (user.email || "").trim().toLowerCase();
    const db = getServiceRoleClient();

    // Check Admin role
    let isAdmin = ADMIN_EMAILS.includes(email);
    if (!isAdmin) {
      const { data: profile } = await db
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.role?.toLowerCase() === "admin") {
        isAdmin = true;
      }
    }

    // Mode 1: List all records owned by the signed-in user
    if (mode === "mine") {
      const [{ data: allRecords }, { data: approvedApps }] = await Promise.all([
        db
          .from("juris_records")
          .select("*")
          .neq("division", SYS_DIVISION_MARKER)
          .order("year", { ascending: false }),
        db
          .from("firm_applications")
          .select("firm_name, contact_name, contact_email, submitted_by_user_id, status")
          .eq("status", "approved"),
      ]);

      const approvedNamesForUser = new Set<string>();
      for (const app of approvedApps || []) {
        const byId = app.submitted_by_user_id && app.submitted_by_user_id === user.id;
        const byEmail =
          app.contact_email && String(app.contact_email).trim().toLowerCase() === email;
        if (byId || byEmail) {
          if (app.firm_name) approvedNamesForUser.add(String(app.firm_name).trim().toLowerCase());
          if (app.contact_name) approvedNamesForUser.add(String(app.contact_name).trim().toLowerCase());
        }
      }

      const owned = (allRecords || []).filter((r: any) => {
        if (String(r.id || "").startsWith("__sys_")) return false;
        if (r.linked_user_id && r.linked_user_id === user.id) return true;
        if (r.firmInfo?.linked_user_id && r.firmInfo.linked_user_id === user.id) return true;
        if (matchesAuthorizedEmails(email, r.linked_user_email)) return true;
        if (matchesAuthorizedEmails(email, r.firmInfo?.authorized_emails)) return true;
        const recName = String(r.name || "").trim().toLowerCase();
        if (recName && approvedNamesForUser.has(recName)) return true;
        return false;
      });

      return NextResponse.json({
        isAdmin,
        email: user.email || "",
        records: owned,
      });
    }

    // Mode 2: Check access for a specific record ID
    if (!recordId) {
      return NextResponse.json({ error: "id required" }, { status: 400 });
    }

    if (isAdmin) {
      return NextResponse.json({
        authorized: true,
        mode: "admin",
        email: user.email || "",
      });
    }

    const { data: record, error: recErr } = await db
      .from("juris_records")
      .select("*")
      .eq("id", recordId)
      .maybeSingle();

    if (recErr || !record) {
      return NextResponse.json({
        authorized: false,
        reason: "not_found",
      });
    }

    const directMatch =
      (record.linked_user_id && record.linked_user_id === user.id) ||
      (record.firmInfo?.linked_user_id && record.firmInfo.linked_user_id === user.id) ||
      matchesAuthorizedEmails(email, record.linked_user_email) ||
      matchesAuthorizedEmails(email, record.firmInfo?.authorized_emails);

    if (directMatch) {
      return NextResponse.json({
        authorized: true,
        mode: "owner",
        email: user.email || "",
      });
    }

    // Fallback: Check approved applications matching this user & record name
    const recNameLower = String(record.name || "").trim().toLowerCase();
    if (recNameLower) {
      const { data: apps } = await db
        .from("firm_applications")
        .select("firm_name, contact_name, contact_email, submitted_by_user_id")
        .eq("status", "approved");

      const appMatch = (apps || []).some((app: any) => {
        const userOwnsApp =
          (app.submitted_by_user_id && app.submitted_by_user_id === user.id) ||
          (app.contact_email && String(app.contact_email).trim().toLowerCase() === email);
        if (!userOwnsApp) return false;
        const fn = String(app.firm_name || "").trim().toLowerCase();
        const cn = String(app.contact_name || "").trim().toLowerCase();
        return fn === recNameLower || cn === recNameLower;
      });

      if (appMatch) {
        return NextResponse.json({
          authorized: true,
          mode: "owner",
          email: user.email || "",
        });
      }
    }

    return NextResponse.json({
      authorized: false,
      reason: "forbidden",
      email: user.email || "",
    });
  } catch (err: any) {
    return NextResponse.json(
      { authorized: false, reason: "error", error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
