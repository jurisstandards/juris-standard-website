import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import { getServiceRoleClient } from "@/lib/supabase";
import {
  NetworkInquiry,
  SYS_DIVISION_MARKER,
  SYS_INQUIRIES_RECORD_ID,
} from "@/lib/siteConfig";

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];
const LOCAL_INQUIRIES_PATH = path.join(process.cwd(), "data", "network-inquiries.json");

async function readInquiries(): Promise<NetworkInquiry[]> {
  try {
    const db = getServiceRoleClient();
    const { data, error } = await db
      .from("juris_records")
      .select("firmInfo")
      .eq("id", SYS_INQUIRIES_RECORD_ID)
      .maybeSingle();

    if (!error && data?.firmInfo && Array.isArray((data.firmInfo as any).items)) {
      return (data.firmInfo as any).items as NetworkInquiry[];
    }
  } catch {
    // Fallback below
  }

  try {
    const raw = await fs.readFile(LOCAL_INQUIRIES_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveInquiries(items: NetworkInquiry[]) {
  try {
    await fs.mkdir(path.dirname(LOCAL_INQUIRIES_PATH), { recursive: true });
    await fs.writeFile(LOCAL_INQUIRIES_PATH, JSON.stringify(items, null, 2), "utf-8");
  } catch {
    // Ignore read-only fs in serverless
  }

  try {
    const db = getServiceRoleClient();
    await db.from("juris_records").upsert({
      id: SYS_INQUIRIES_RECORD_ID,
      recognitionId: "SYS-INQUIRIES",
      name: "System Network Inquiries",
      type: "system",
      division: SYS_DIVISION_MARKER,
      category: "System",
      tier: "99",
      year: "2027",
      location: "Global",
      jurisdiction: "Global",
      practiceAreas: [],
      status: "system",
      badge: "SYSTEM",
      logoType: "text",
      whyThisRecord: "",
      sort_order: null,
      is_visible: false,
      firmInfo: { items },
      recognitionHistory: [],
      relatedRecords: [],
    });
  } catch {
    // Local fallback saved
  }
}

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

export async function GET(req: NextRequest) {
  const isAdmin = await verifyAdmin(req);
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await readInquiries();
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const organisation = String(body.organisation || "").trim();
    const designation = String(body.designation || "").trim();
    const jurisdiction = String(body.jurisdiction || "").trim();
    const interestType = String(body.interestType || "Founding Charter Fellowship").trim();
    const note = String(body.note || "").trim();

    if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide your full name and a valid institutional email." },
        { status: 400 }
      );
    }

    const existing = await readInquiries();
    const newItem: NetworkInquiry = {
      id: `NWI-${Date.now().toString(36).toUpperCase()}`,
      fullName,
      email,
      organisation,
      designation,
      jurisdiction,
      interestType,
      note,
      status: "new",
      submittedAt: new Date().toISOString(),
    };

    await saveInquiries([newItem, ...existing]);
    return NextResponse.json({ success: true, inquiryId: newItem.id });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Submission failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const isAdmin = await verifyAdmin(req);
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, status } = await req.json();
  if (!id || !status) return NextResponse.json({ error: "id and status required" }, { status: 400 });

  const items = await readInquiries();
  const updated = items.map((item) => (item.id === id ? { ...item, status } : item));
  await saveInquiries(updated);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const isAdmin = await verifyAdmin(req);
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const items = await readInquiries();
  await saveInquiries(items.filter((i) => i.id !== id));
  return NextResponse.json({ success: true });
}
