import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getServiceRoleClient } from "@/lib/supabase";

const BUCKET = "submission-documents";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function getAuthClient(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: authHeader ? { Authorization: authHeader } : {} } }
  );
}

async function ensureBucket(db: ReturnType<typeof getServiceRoleClient>) {
  const { data } = await db.storage.getBucket(BUCKET);
  if (data) return;
  // Private bucket: files are only reachable through short-lived signed links (admin only)
  await db.storage.createBucket(BUCKET, {
    public: false,
    fileSizeLimit: MAX_BYTES,
    allowedMimeTypes: ALLOWED_TYPES,
  });
}

export async function POST(req: NextRequest) {
  try {
    const authClient = getAuthClient(req);
    const { data: { user } } = await authClient.auth.getUser();
    if (!user) return NextResponse.json({ error: "Please log in to upload files." }, { status: 401 });

    const form = await req.formData();
    const file = form.get("file");
    const kind = String(form.get("kind") || "document").replace(/[^a-z0-9_-]/gi, "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file received." }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File is too large. Maximum size is 10 MB." }, { status: 413 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload JPG, PNG, WEBP, PDF, DOC or DOCX." },
        { status: 415 }
      );
    }
    if (kind === "photo" && !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Photograph must be an image (JPG, PNG or WEBP)." }, { status: 415 });
    }

    const db = getServiceRoleClient();
    await ensureBucket(db);

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-80);
    const path = `${user.id}/${kind}-${Date.now()}-${safeName}`;

    const { error } = await db.storage
      .from(BUCKET)
      .upload(path, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false,
      });
    if (error) throw error;

    return NextResponse.json({
      success: true,
      file: { path, name: file.name, size: file.size, type: file.type, kind },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
