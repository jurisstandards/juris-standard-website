import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase";
import { verifyEditorialActor } from "@/lib/editorialServer";

const BUCKET = "editorial-covers";
const MAX_BYTES = 6 * 1024 * 1024; // 6 MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function ensurePublicBucket(db: ReturnType<typeof getServiceRoleClient>) {
  const { data } = await db.storage.getBucket(BUCKET);
  if (data) return;
  await db.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_BYTES,
    allowedMimeTypes: ALLOWED_IMAGE_TYPES,
  });
}

export async function POST(req: NextRequest) {
  try {
    const actor = await verifyEditorialActor(req);
    if (!actor) {
      return NextResponse.json(
        { error: "Please sign in to upload a custom cover image, or choose one of our curated presets." },
        { status: 401 }
      );
    }

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Cover image must be under 6 MB." },
        { status: 413 }
      );
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Cover image must be JPG, PNG or WEBP." },
        { status: 415 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-60);
    const storagePath = `covers/${Date.now()}-${safeName}`;

    try {
      const db = getServiceRoleClient();
      await ensurePublicBucket(db);
      const { error } = await db.storage.from(BUCKET).upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
      });
      if (!error) {
        const { data: pub } = db.storage.from(BUCKET).getPublicUrl(storagePath);
        if (pub?.publicUrl) {
          return NextResponse.json({ success: true, url: pub.publicUrl });
        }
      }
    } catch {
      // Fallback below if storage bucket unavailable
    }

    // Fallback: inline data URL for small images (<1.5MB) so cover upload never breaks offline
    if (file.size <= 1.5 * 1024 * 1024) {
      const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
      return NextResponse.json({ success: true, url: dataUrl });
    }

    return NextResponse.json(
      { error: "Storage service unavailable. Please use an image under 1.5 MB or paste an image URL." },
      { status: 500 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Cover upload failed" },
      { status: 500 }
    );
  }
}
