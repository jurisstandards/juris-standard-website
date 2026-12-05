import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getServiceRoleClient } from "@/lib/supabase";

const PRIVATE_BUCKET = "submission-documents";
const PUBLIC_BUCKET = "public-media";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

const ALLOWED_SUBMISSION_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
];

function getAuthClient(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: authHeader ? { Authorization: authHeader } : {} } }
  );
}

async function ensureBuckets(db: ReturnType<typeof getServiceRoleClient>) {
  const [{ data: priv }, { data: pub }] = await Promise.all([
    db.storage.getBucket(PRIVATE_BUCKET),
    db.storage.getBucket(PUBLIC_BUCKET),
  ]);

  if (!priv) {
    await db.storage.createBucket(PRIVATE_BUCKET, {
      public: false,
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: ALLOWED_SUBMISSION_TYPES,
    });
  } else {
    await db.storage.updateBucket(PRIVATE_BUCKET, {
      public: false,
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: ALLOWED_SUBMISSION_TYPES,
    });
  }

  if (!pub) {
    await db.storage.createBucket(PUBLIC_BUCKET, {
      public: true,
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: ALLOWED_IMAGE_TYPES,
    });
  } else if (!pub.public) {
    await db.storage.updateBucket(PUBLIC_BUCKET, {
      public: true,
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: ALLOWED_IMAGE_TYPES,
    });
  }
}

async function isAdminUser(
  db: ReturnType<typeof getServiceRoleClient>,
  user: { id: string; email?: string | null }
) {
  if (ADMIN_EMAILS.includes((user.email ?? "").toLowerCase())) return true;
  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return profile?.role?.toLowerCase() === "admin";
}

export async function POST(req: NextRequest) {
  try {
    const authClient = getAuthClient(req);
    const {
      data: { user },
    } = await authClient.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please log in to upload files." },
        { status: 401 }
      );
    }

    const form = await req.formData();
    const file = form.get("file");
    const kind = String(form.get("kind") || "document").replace(
      /[^a-z0-9_-]/gi,
      ""
    );
    const scope = String(form.get("scope") || "submission");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file received." }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json(
        { error: "The selected file is empty." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File is too large. Maximum size is 10 MB." },
        { status: 413 }
      );
    }

    const db = getServiceRoleClient();
    await ensureBuckets(db);

    // Admin curated public upload (for edited photos & standardised logos)
    if (scope === "public") {
      const adminOk = await isAdminUser(db, user);
      if (!adminOk) {
        return NextResponse.json(
          { error: "Only administrators can publish curated public media." },
          { status: 403 }
        );
      }
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            error:
              "Public photo/logo must be an image (JPG, PNG, WEBP, or SVG).",
          },
          { status: 415 }
        );
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-80);
      const path = `curated/${kind}-${Date.now()}-${safeName}`;

      const { error } = await db.storage
        .from(PUBLIC_BUCKET)
        .upload(path, Buffer.from(await file.arrayBuffer()), {
          contentType: file.type,
          upsert: true,
        });
      if (error) throw error;

      const { data: pubData } = db.storage
        .from(PUBLIC_BUCKET)
        .getPublicUrl(path);

      return NextResponse.json({
        success: true,
        file: {
          path,
          bucket: PUBLIC_BUCKET,
          url: pubData.publicUrl,
          name: file.name,
          size: file.size,
          type: file.type,
          kind,
        },
      });
    }

    // Standard applicant submission upload (stored privately until approved)
    if (!ALLOWED_SUBMISSION_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Please upload JPG, PNG, WEBP, SVG, PDF, DOC or DOCX.",
        },
        { status: 415 }
      );
    }
    if (
      (kind === "photo" || kind === "logo") &&
      !ALLOWED_IMAGE_TYPES.includes(file.type)
    ) {
      return NextResponse.json(
        {
          error:
            "Photograph / Logo must be an image file (JPG, PNG, WEBP, or SVG).",
        },
        { status: 415 }
      );
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-80);
    const path = `${user.id}/${kind}-${Date.now()}-${safeName}`;

    const { error } = await db.storage
      .from(PRIVATE_BUCKET)
      .upload(path, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false,
      });
    if (error) throw error;

    return NextResponse.json({
      success: true,
      file: {
        path,
        bucket: PRIVATE_BUCKET,
        name: file.name,
        size: file.size,
        type: file.type,
        kind,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
