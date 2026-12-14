import { NextResponse } from "next/server";
import { readMagazineStore } from "@/lib/magazineStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await readMagazineStore();
    const visiblePages = store.pages
      .filter((p) => p.visible !== false)
      .sort((a, b) => a.page_number - b.page_number);

    return NextResponse.json({
      edition: store.edition,
      pages: visiblePages,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load magazine" },
      { status: 500 }
    );
  }
}
