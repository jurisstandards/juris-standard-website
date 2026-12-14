import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { getServiceRoleClient } from "@/lib/supabase";
import {
  MagazineEditionMeta,
  MagazinePageItem,
  readMagazineStore,
  writeMagazineStore,
} from "@/lib/magazineStore";

export const dynamic = "force-dynamic";

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

async function verifyAdminOrEditor(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: authHeader ? { Authorization: authHeader } : {} } }
  );
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return null;

  const email = (user.email || "").toLowerCase();
  if (ADMIN_EMAILS.includes(email)) return user;

  const db = getServiceRoleClient();
  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  const role = profile?.role?.toLowerCase();
  if (role === "admin" || role === "editor") return user;
  return null;
}

export async function GET(req: NextRequest) {
  try {
    const user = await verifyAdminOrEditor(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const store = await readMagazineStore();
    return NextResponse.json(store);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}

/**
 * POST: Create or update a single Magazine Page / Spread
 */
export async function POST(req: NextRequest) {
  try {
    const user = await verifyAdminOrEditor(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const store = await readMagazineStore();

    const pageId = body.id ? String(body.id) : `mag-${randomUUID()}`;
    const incoming: MagazinePageItem = {
      id: pageId,
      page_number: Number(body.page_number || store.pages.length + 1),
      category: String(body.category || "Editorial Feature"),
      heading: String(body.heading || "Untitled Feature"),
      subheading: body.subheading ? String(body.subheading) : "",
      author: body.author ? String(body.author) : "",
      pullQuote: body.pullQuote ? String(body.pullQuote) : "",
      imageUrl: body.imageUrl ? String(body.imageUrl) : "",
      content: String(body.content || ""),
      visible: body.visible !== false,
    };

    const existingIdx = store.pages.findIndex((p) => p.id === pageId);
    if (existingIdx >= 0) {
      store.pages[existingIdx] = incoming;
    } else {
      store.pages.push(incoming);
    }

    const saved = await writeMagazineStore(store);
    return NextResponse.json({ success: true, store: saved, page: incoming });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}

/**
 * PUT: Update Edition Cover & Masthead metadata and/or bulk-reorder pages
 */
export async function PUT(req: NextRequest) {
  try {
    const user = await verifyAdminOrEditor(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const store = await readMagazineStore();

    const updatedEdition: MagazineEditionMeta = {
      ...store.edition,
      ...(body.edition && typeof body.edition === "object" ? body.edition : {}),
    };

    const updatedPages: MagazinePageItem[] = Array.isArray(body.pages)
      ? body.pages
      : store.pages;

    const saved = await writeMagazineStore({
      edition: updatedEdition,
      pages: updatedPages,
    });

    return NextResponse.json({ success: true, store: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}

/**
 * DELETE: Delete a magazine page by id
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await verifyAdminOrEditor(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const store = await readMagazineStore();
    store.pages = store.pages
      .filter((p) => p.id !== id)
      .map((p, idx) => ({ ...p, page_number: idx + 1 }));

    const saved = await writeMagazineStore(store);
    return NextResponse.json({ success: true, store: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
