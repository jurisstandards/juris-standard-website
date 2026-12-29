import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import { getServiceRoleClient, supabase } from "@/lib/supabase";
import { safeUpsertJurisRecord } from "@/lib/jurisRecordsSafe";
import {
  DEFAULT_SITE_CONFIG,
  mergeSiteConfig,
  SiteConfig,
  SYS_CONFIG_RECORD_ID,
  SYS_DIVISION_MARKER,
} from "@/lib/siteConfig";

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];
const LOCAL_CONFIG_PATH = path.join(process.cwd(), "data", "site-config.json");

async function readLocalFallback(): Promise<Partial<SiteConfig> | null> {
  try {
    const raw = await fs.readFile(LOCAL_CONFIG_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeLocalFallback(cfg: SiteConfig) {
  try {
    await fs.mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
    await fs.writeFile(LOCAL_CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem errors in serverless production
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

export async function GET() {
  // 1. Read from Supabase system config row via service role (or anon fallback)
  try {
    const db = (() => {
      try {
        return getServiceRoleClient();
      } catch {
        return supabase;
      }
    })();

    const { data, error } = await db
      .from("juris_records")
      .select("firmInfo")
      .eq("id", SYS_CONFIG_RECORD_ID)
      .maybeSingle();

    if (!error && data?.firmInfo && typeof data.firmInfo === "object") {
      return NextResponse.json(
        mergeSiteConfig(data.firmInfo as Partial<SiteConfig>)
      );
    }
  } catch {
    // Fallback below
  }

  // 2. Fallback to local file if present, else defaults
  const local = await readLocalFallback();
  return NextResponse.json(mergeSiteConfig(local ?? DEFAULT_SITE_CONFIG));
}

export async function PUT(req: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(req);
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const incoming = await req.json();
    const merged = mergeSiteConfig({
      ...incoming,
      updatedAt: new Date().toISOString(),
    });

    await writeLocalFallback(merged);

    // Schema-resilient upsert into Supabase `juris_records` system row
    let savedToCloud = false;
    try {
      const db = getServiceRoleClient();
      const { error } = await safeUpsertJurisRecord(db, {
        id: SYS_CONFIG_RECORD_ID,
        recognitionId: "SYS-CONFIG",
        name: "System Site Configuration",
        type: "system",
        division: SYS_DIVISION_MARKER,
        category: "System",
        tier: "99",
        year: merged.general.editionYear || "2027",
        location: "Global",
        jurisdiction: "Global",
        practiceAreas: [],
        status: "system",
        badge: "SYSTEM",
        logoType: "text",
        whyThisRecord: "",
        sort_order: null,
        is_visible: false,
        firmInfo: merged as unknown as Record<string, any>,
        recognitionHistory: [],
        relatedRecords: [],
      });
      if (!error) savedToCloud = true;
    } catch {
      // Local fallback already persisted
    }

    return NextResponse.json({ success: true, savedToCloud, config: merged });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to save config" },
      { status: 500 }
    );
  }
}
