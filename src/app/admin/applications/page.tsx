"use client";

export const dynamic = "force-dynamic";

import { Suspense, useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { authFetch } from "@/lib/authFetch";
import { supabase } from "@/lib/supabase";
import {
  DIVISIONS,
  CATEGORIES,
  normalizeDivision,
  stripTM,
} from "@/lib/adminConstants";
import {
  CheckCircle2,
  XCircle,
  PauseCircle,
  ChevronDown,
  Building2,
  Mail,
  Phone,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  Search,
  Check,
  FileText,
  Download,
  ExternalLink,
  AlertCircle,
  Image as ImageIcon,
  UploadCloud,
  Sparkles,
  RotateCcw,
  Eye,
} from "lucide-react";
import {
  AdminRecordWebsitePreviewModal,
  AdminWebsitePreviewData,
} from "@/components/admin/AdminRecordWebsitePreviewModal";

interface StoredDoc {
  path: string;
  bucket?: string;
  url?: string;
  download_url?: string;
  name: string;
  size: number;
  type: string;
  kind?: string;
}

interface Application {
  id: string;
  firm_name: string;
  firm_type: string;
  year_established: string;
  headquarters_city: string;
  country: string;
  website_url: string;
  logo_url?: string;
  practice_areas: string[];
  firm_size: string;
  num_partners: string;
  num_lawyers: string;
  offices: string;
  about_firm: string;
  achievements: string;
  key_areas_for_recognition: string;
  applying_for_division: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  contact_designation: string;
  status: string;
  admin_note?: string;
  assigned_division?: string;
  assigned_category?: string;
  assigned_year?: string;
  submitted_at: string;
  reviewed_at?: string;
  documents?: Record<string, StoredDoc>;
  document_links?: Record<string, StoredDoc & { url: string; download_url?: string }>;
  submission_details?: {
    track?: string | null;
    selected_practice_areas?: string[];
    primary_practice_area?: string | null;
    other_practice_area?: string;
    identity?: Record<string, string>;
    practice?: Record<string, string>;
    biography?: Record<string, string>;
    presence?: Record<string, string>;
  };
}

const STATUS_TABS = ["all", "pending", "approved", "rejected", "on_hold"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  approved: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  rejected: "bg-red-500/15 text-red-300 border border-red-500/30",
  on_hold: "bg-sky-500/15 text-sky-300 border border-sky-500/30",
};

const modalFieldClass =
  "w-full bg-[#050505] border border-[#C5A059]/35 text-white text-xs px-3.5 py-2.5 focus:outline-none focus:border-[#C5A059] placeholder:text-white/35 rounded-[2px]";
const modalLabelClass =
  "text-[10px] uppercase tracking-[0.2em] text-[#C5A059] block mb-1.5 font-semibold";

const DOC_LABELS: Record<string, string> = {
  photo: "Applicant Photograph",
  logo: "Official Logo",
  cv: "Curriculum Vitae",
  work: "Representative Work",
  supp: "Supporting Documents",
};

function formatBytes(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function triggerFileDownload(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Direct fetch failed");
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename || "download";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
  } catch {
    // Fallback to signed attachment URL in a temporary anchor
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "download";
    a.target = "_blank";
    a.rel = "noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

function humanize(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function DetailSection({
  title,
  rows,
}: {
  title: string;
  rows: [string, string][];
}) {
  const filled = rows.filter(([, v]) => v && String(v).trim());
  if (filled.length === 0) return null;
  return (
    <div className="border border-white/[0.08] bg-[#0a0a0a] rounded-[3px] p-4">
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-3 pb-2 border-b border-white/[0.08]">
        {title}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        {filled.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-0.5">
              {label}
            </p>
            <p className="text-xs text-white/85 break-words whitespace-pre-wrap leading-relaxed">
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Side-by-Side Original Download + Admin Curated Upload Card ── */
function MediaCurationRow({
  slot,
  title,
  hint,
  originalLink,
  curatedDoc,
  onSaveCurated,
  onToast,
}: {
  slot: "photo" | "logo";
  title: string;
  hint: string;
  originalLink?: StoredDoc & { url: string; download_url?: string };
  curatedDoc?: StoredDoc & { url?: string; download_url?: string };
  onSaveCurated: (curatedKey: "curated_photo" | "curated_logo", file: StoredDoc | null) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const curatedKey = slot === "photo" ? "curated_photo" : "curated_logo";
  const curatedUrl = curatedDoc?.url;

  const handleUploadEdited = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      onToast("Error: Image exceeds 10 MB limit.");
      return;
    }
    setUploading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Admin session expired. Please log in again.");

      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", curatedKey);
      fd.append("scope", "public");

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed");

      await onSaveCurated(curatedKey, json.file);
      onToast(`Standardised ${slot === "photo" ? "photograph" : "logo"} uploaded & saved!`);
    } catch (e: any) {
      onToast("Error: " + (e?.message || "Upload failed"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="border border-white/10 bg-[#070707] rounded-[3px] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-white/[0.07]">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-3.5 h-3.5 text-[#C5A059]" />
          <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#E3CDA4] font-semibold">
            {title}
          </span>
        </div>
        <span className="text-[10px] text-white/40">{hint}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: User Submitted Original */}
        <div className="border border-white/10 bg-[#0b0b0b] rounded-[3px] p-3.5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/50 font-semibold">
              1 · Submitted by Applicant (Original)
            </span>
            {originalLink ? (
              <span className="text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] bg-white/[0.06] text-white/70">
                {formatBytes(originalLink.size)}
              </span>
            ) : (
              <span className="text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] bg-white/[0.04] text-white/35">
                Not Uploaded
              </span>
            )}
          </div>

          {originalLink ? (
            <>
              <div className="flex items-center gap-4">
                <a
                  href={originalLink.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-[3px] overflow-hidden border border-white/15 bg-[#050505] flex items-center justify-center shrink-0 ${
                    slot === "logo" ? "w-32 h-24 p-2.5" : "w-24 h-28"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalLink.url}
                    alt={originalLink.name}
                    className={
                      slot === "logo"
                        ? "max-w-full max-h-full object-contain"
                        : "w-full h-full object-cover"
                    }
                  />
                </a>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white/90 font-medium truncate mb-1">
                    {originalLink.name}
                  </p>
                  <p className="text-[11px] text-white/45 leading-relaxed mb-3">
                    Download this file to format, crop, or adjust background to Juris Standard style.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        triggerFileDownload(
                          originalLink.download_url || originalLink.url,
                          originalLink.name
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#C5A059]/15 hover:bg-[#C5A059]/25 border border-[#C5A059]/45 text-[#E3CDA4] text-[10px] uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Original</span>
                    </button>
                    <a
                      href={originalLink.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-white/15 hover:border-white/35 text-white/70 hover:text-white text-[10px] uppercase tracking-[0.16em] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Full</span>
                    </a>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="py-6 text-center text-xs text-white/35 border border-dashed border-white/[0.07] rounded-[2px]">
              Applicant did not upload a {slot === "photo" ? "photograph" : "logo"}. You can still upload a standardised one on the right.
            </div>
          )}
        </div>

        {/* RIGHT: Admin Standardised / Edited Public Upload */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!uploading) handleUploadEdited(e.dataTransfer.files?.[0]);
          }}
          className={`border rounded-[3px] p-3.5 flex flex-col justify-between gap-3 transition-colors ${
            curatedUrl
              ? "border-emerald-500/40 bg-emerald-500/[0.04]"
              : "border-[#C5A059]/30 bg-[#0d0b07]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handleUploadEdited(e.target.files?.[0])}
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#E3CDA4] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#C5A059]" />
              2 · Standardised Public Version (Admin Edited)
            </span>
            {curatedUrl ? (
              <span className="text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-[2px] bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold">
                Active for Public Index
              </span>
            ) : originalLink ? (
              <span className="text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-[2px] bg-amber-500/15 border border-amber-500/30 text-amber-300">
                Using Original Unless Replaced
              </span>
            ) : null}
          </div>

          {uploading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 text-[#C5A059] animate-spin" />
              <span className="text-xs text-white/60">Uploading standardised {slot}...</span>
            </div>
          ) : curatedUrl ? (
            <div className="flex items-center gap-4">
              <a
                href={curatedUrl}
                target="_blank"
                rel="noreferrer"
                className={`rounded-[3px] overflow-hidden border border-emerald-500/40 bg-[#050505] flex items-center justify-center shrink-0 ${
                  slot === "logo" ? "w-32 h-24 p-2.5" : "w-24 h-28"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={curatedUrl}
                  alt={curatedDoc?.name || "Curated"}
                  className={
                    slot === "logo"
                      ? "max-w-full max-h-full object-contain"
                      : "w-full h-full object-cover"
                  }
                />
              </a>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-emerald-200 font-medium truncate mb-1">
                  {curatedDoc?.name || `Standardised ${slot}`}
                </p>
                <p className="text-[11px] text-white/55 leading-relaxed mb-3">
                  This formatted version will be displayed publicly on the Index cards and profile page.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#C5A059]/15 hover:bg-[#C5A059]/25 border border-[#C5A059]/45 text-[#E3CDA4] text-[10px] uppercase tracking-[0.15em] font-semibold cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Replace Edited</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        curatedDoc?.download_url || curatedUrl,
                        curatedDoc?.name || `curated-${slot}.png`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] border border-white/15 hover:border-white/35 text-white/70 hover:text-white text-[10px] uppercase tracking-[0.15em] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveCurated(curatedKey, null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-red-500/30 hover:bg-red-500/10 text-red-300 text-[10px] uppercase tracking-[0.15em] cursor-pointer"
                    title="Remove edited version and revert to original"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Revert</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={() => inputRef.current?.click()}
              className="py-5 px-4 border border-dashed border-[#C5A059]/35 hover:border-[#C5A059] bg-black/40 hover:bg-[#C5A059]/[0.06] rounded-[2px] flex flex-col items-center justify-center text-center cursor-pointer transition-all"
            >
              <UploadCloud className="w-5 h-5 text-[#C5A059] mb-2" />
              <span className="text-xs text-[#E3CDA4] font-medium">
                Click or drag to upload edited {slot === "photo" ? "photograph" : "logo"}
              </span>
              <span className="text-[10.5px] text-white/40 mt-1">
                PNG, WEBP, JPG or SVG · Ready for public display
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ApplicationDetails({
  app,
  onRefresh,
  onToast,
}: {
  app: Application;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const d = app.submission_details;
  const links = app.document_links || {};
  const docs = app.documents || {};
  const isFirmOrOrg =
    (app.applying_for_division || "").startsWith("Law Firm") ||
    (app.applying_for_division || "").toLowerCase().includes("innovation");

  const hasPhoto = Boolean(links.photo || docs.photo || links.curated_photo || docs.curated_photo);
  const hasLogo = Boolean(links.logo || docs.logo || links.curated_logo || docs.curated_logo || app.logo_url);
  const hasCv = Boolean(links.cv || docs.cv);

  const otherDocKeys = ["cv", "work", "supp"].filter(
    (k) => (!isFirmOrOrg && k === "cv") || links[k] || docs[k]
  );

  const toRows = (obj?: Record<string, string>): [string, string][] =>
    Object.entries(obj || {}).map(([k, v]) => [
      humanize(k),
      typeof v === "string" ? v : String(v ?? ""),
    ]);

  const handleSaveCurated = async (
    curatedKey: "curated_photo" | "curated_logo",
    file: StoredDoc | null
  ) => {
    const nextDocs: Record<string, StoredDoc> = { ...(app.documents || {}) };
    if (file) {
      nextDocs[curatedKey] = file;
    } else {
      delete nextDocs[curatedKey];
    }
    const res = await authFetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: app.id,
        documents: nextDocs,
        ...(curatedKey === "curated_logo" ? { logo_url: file?.url || null } : {}),
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to save curated media");
    }
    await onRefresh();
  };

  return (
    <div className="flex flex-col gap-4 mb-5">
      {/* Verification checklist summary */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] uppercase tracking-widest text-white/40 mr-1">
          Quick check
        </span>
        {[
          ["Contact email", !!app.contact_email],
          ["Phone", !!app.contact_phone || isFirmOrOrg],
          ["Practice areas", (app.practice_areas || []).length > 0],
          ...(isFirmOrOrg
            ? ([
                ["Official Logo", hasLogo || hasPhoto],
                ["Photograph (Opt.)", hasPhoto],
              ] as [string, boolean][])
            : ([
                ["Photograph", hasPhoto],
                ["CV", hasCv],
                ["Logo (Opt.)", hasLogo],
              ] as [string, boolean][])),
        ].map(([label, ok]) => {
          const isOptional = String(label).includes("(Opt.)");
          return (
            <span
              key={String(label)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-wider border ${
                ok
                  ? "text-emerald-300 border-emerald-500/30 bg-emerald-500/10"
                  : isOptional
                  ? "text-white/45 border-white/10 bg-white/[0.03]"
                  : "text-red-300 border-red-500/30 bg-red-500/10"
              }`}
            >
              {ok ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              {label as string}
            </span>
          );
        })}
      </div>

      {/* Side-by-Side Photo & Logo Standardisation Studio */}
      <div className="border border-[#C5A059]/30 bg-[#0a0a0a] rounded-[3px] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
          <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            Photo &amp; Logo Standardisation Studio (Download → Edit → Re-Upload)
          </p>
          <span className="text-[10px] text-white/45">
            Download applicant media, format to Juris Standard guidelines, and upload your edited public version on the right.
          </span>
        </div>

        {/* Show Logo first for Firms/Orgs, Photo first for Individuals */}
        {isFirmOrOrg ? (
          <>
            <MediaCurationRow
              slot="logo"
              title="Official Firm / Organisation Logo"
              hint="Recommended: Transparent PNG / SVG / WEBP · Clean horizontal or emblem mark"
              originalLink={links.logo || ( !links.logo && links.photo ? links.photo : undefined )}
              curatedDoc={links.curated_logo || docs.curated_logo}
              onSaveCurated={handleSaveCurated}
              onToast={onToast}
            />
            <MediaCurationRow
              slot="photo"
              title="Leadership / Firm Photograph (Optional)"
              hint="Recommended: 3:4 Portrait or 4:3 Studio · Dark / neutral background"
              originalLink={links.logo ? links.photo : undefined}
              curatedDoc={links.curated_photo || docs.curated_photo}
              onSaveCurated={handleSaveCurated}
              onToast={onToast}
            />
          </>
        ) : (
          <>
            <MediaCurationRow
              slot="photo"
              title="Counsel Portrait Photograph"
              hint="Recommended: 3:4 Portrait or 1:1 Headshot · Clean dark/neutral studio background"
              originalLink={links.photo}
              curatedDoc={links.curated_photo || docs.curated_photo}
              onSaveCurated={handleSaveCurated}
              onToast={onToast}
            />
            <MediaCurationRow
              slot="logo"
              title="Chamber / Law Firm Logo (Optional)"
              hint="Recommended: Transparent PNG / SVG / WEBP"
              originalLink={links.logo}
              curatedDoc={links.curated_logo || docs.curated_logo}
              onSaveCurated={handleSaveCurated}
              onToast={onToast}
            />
          </>
        )}

        {/* Supporting Files (CV, Representative Work, Supporting Docs) */}
        {otherDocKeys.length > 0 && (
          <div className="pt-2">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-semibold mb-2.5">
              Supporting Dossier Files (Private Editorial Review)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {otherDocKeys.map((key) => {
                const f = links[key] || docs[key];
                const viewUrl = links[key]?.url;
                const dlUrl = links[key]?.download_url || viewUrl;
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-[3px] border ${
                      f
                        ? "border-emerald-500/25 bg-emerald-500/[0.05]"
                        : "border-red-500/25 bg-red-500/[0.05]"
                    }`}
                  >
                    <FileText className="w-4 h-4 text-[#C5A059] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-widest text-white/45">
                        {DOC_LABELS[key] || humanize(key)}
                      </p>
                      <p className="text-xs text-white/85 truncate">
                        {f ? f.name : "Not uploaded"}
                      </p>
                    </div>
                    {viewUrl && (
                      <div className="flex items-center gap-1 shrink-0">
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open document"
                          className="p-1.5 text-white/60 hover:text-[#E3CDA4] border border-white/10 hover:border-[#C5A059]/40 rounded-[2px]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        {dlUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              triggerFileDownload(dlUrl, f?.name || `${key}.pdf`)
                            }
                            title="Download document"
                            className="p-1.5 text-white/60 hover:text-[#E3CDA4] border border-white/10 hover:border-[#C5A059]/40 rounded-[2px] cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Full submitted details */}
      {d ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <DetailSection
            title="Identity & Contact"
            rows={[
              ["Applying For", stripTM(app.applying_for_division)],
              ...toRows(d.identity),
              [
                "Submitted By",
                [app.contact_name, app.contact_designation]
                  .filter(Boolean)
                  .join(" — "),
              ],
            ]}
          />
          <DetailSection
            title="Practice & Scope"
            rows={[
              ["Primary Designated Area", d.primary_practice_area || ""],
              [
                "Selected Practice Areas",
                (d.selected_practice_areas || app.practice_areas || []).join(", "),
              ],
              ["Other (specified)", d.other_practice_area || ""],
              ...toRows(d.practice),
            ]}
          />
          <DetailSection
            title="Biography / Profile"
            rows={toRows(d.biography)}
          />
          <DetailSection
            title="Online Presence"
            rows={toRows(d.presence)}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <DetailSection
            title="Applicant Details"
            rows={[
              ["Type", app.firm_type],
              [
                "Location",
                [app.headquarters_city, app.country].filter(Boolean).join(", "),
              ],
              ["Year Established", app.year_established],
              ["Website", app.website_url],
              ["Firm Size", app.firm_size],
              [
                "Partners / Lawyers",
                app.num_partners || app.num_lawyers
                  ? `${app.num_partners || "—"} / ${app.num_lawyers || "—"}`
                  : "",
              ],
              ["Offices", app.offices],
              ["Practice Areas", (app.practice_areas || []).join(", ")],
            ]}
          />
          <DetailSection
            title="Contact & Narrative"
            rows={[
              ["Contact Name", app.contact_name],
              ["Designation", app.contact_designation],
              ["Email", app.contact_email],
              ["Phone", app.contact_phone],
              ["Biography / About", app.about_firm],
              ["Notable Mandates / Links", app.achievements],
              ["Recognition Rationale", app.key_areas_for_recognition],
            ]}
          />
        </div>
      )}

      {app.admin_note && (
        <div className="p-3 border border-amber-400/20 bg-amber-400/5 rounded-[2px]">
          <p className="text-[10px] uppercase tracking-widest text-amber-300/80 mb-1">
            Internal Note
          </p>
          <p className="text-xs text-amber-200/80 font-light">{app.admin_note}</p>
        </div>
      )}
    </div>
  );
}

function AdminApplicationsInner() {
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get("filter") as StatusTab) || "all";

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StatusTab>(
    STATUS_TABS.includes(initialFilter) ? initialFilter : "all"
  );
  const [search, setSearch] = useState("");
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [approveModal, setApproveModal] = useState<Application | null>(null);
  const [placement, setPlacement] = useState({
    division: DIVISIONS[0],
    category: CATEGORIES[DIVISIONS[0]][0],
    year: "2027",
    note: "",
  });
  const [approving, setApproving] = useState(false);
  const [rejectModal, setRejectModal] = useState<Application | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<AdminWebsitePreviewData | null>(null);
  const [lastApprovedUrl, setLastApprovedUrl] = useState<Record<string, string>>({});

  const buildPreviewFromApp = (
    app: Application,
    overrideDiv?: string,
    overrideCat?: string,
    overrideYear?: string
  ): AdminWebsitePreviewData => {
    const div =
      overrideDiv ||
      normalizeDivision(app.assigned_division || app.applying_for_division) ||
      DIVISIONS[0];
    const cat =
      overrideCat ||
      app.assigned_category ||
      CATEGORIES[div]?.[0] ||
      "Principal Record";
    const yr = overrideYear || app.assigned_year || "2027";
    const isFirmOrOrg =
      div.startsWith("Law Firm") || div.toLowerCase().includes("innovation");
    const subId = app.submission_details?.identity || {};
    const subPr = app.submission_details?.practice || {};
    const subBio = app.submission_details?.biography || {};
    const subPre = app.submission_details?.presence || {};

    const recognisedName = !isFirmOrOrg
      ? subId.fullName || app.contact_name || app.firm_name
      : subId.firmName || subId.orgName || app.firm_name;

    const photoUrl =
      app.document_links?.curated_photo?.url ||
      app.documents?.curated_photo?.url ||
      app.document_links?.photo?.url ||
      "";
    const logoUrl =
      app.document_links?.curated_logo?.url ||
      app.documents?.curated_logo?.url ||
      app.document_links?.logo?.url ||
      app.logo_url ||
      "";

    const divPath = div.startsWith("Law Firm")
      ? "/juris-index/law-firms"
      : div.toLowerCase().includes("innovation")
      ? "/juris-index/legal-innovation"
      : div.toLowerCase().includes("litigation")
      ? "/juris-index/professionals/litigation-masters"
      : div.toLowerCase().includes("women")
      ? "/juris-index/professionals/women-leaders"
      : div.toLowerCase().includes("future")
      ? "/juris-index/professionals/future-leaders"
      : "/juris-index/professionals/corporate-elite";

    return {
      name: recognisedName,
      division: div,
      category: cat,
      year: yr,
      location: app.headquarters_city || subId.hqCity || subId.city || "",
      jurisdiction: app.country || subId.hqCountry || subId.country || "India",
      designation: subId.designation || app.contact_designation || "",
      firmName: !isFirmOrOrg
        ? subId.organization ||
          (app.firm_name !== recognisedName ? app.firm_name : "")
        : "",
      founded: app.year_established || subId.yearEstablished || "",
      size: app.firm_size || subPr.firmSize || subPr.orgSize || "",
      yearsOfPractice: subPr.yearsOfPractice || "",
      managingPartner: subId.managingPartner || subId.founderCeo || "",
      offices: app.offices || subPr.officeLocations || "",
      industries: subPr.industries || subPr.industriesServed || "",
      memberships: subPr.memberships || "",
      website: app.website_url || subPre.website || subPre.firmProfile || "",
      linkedin: subPre.linkedin || "",
      practiceAreas:
        app.practice_areas?.length > 0
          ? app.practice_areas
          : app.submission_details?.selected_practice_areas || [],
      whyThisRecord: app.key_areas_for_recognition || "",
      biography:
        app.about_firm ||
        subBio.bio ||
        subBio.firmHistory ||
        subBio.companyInnovation ||
        "",
      achievements:
        app.achievements ||
        subPre.publications ||
        subPre.publicationsInsights ||
        subPre.caseStudies ||
        "",
      photoUrl,
      logoUrl,
      liveUrl:
        lastApprovedUrl[app.id] ||
        (app.status === "approved" ? divPath : undefined),
    };
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3400);
  };

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/applications");
      const data = await res.json();
      const list: Application[] = Array.isArray(data) ? data : [];
      setApplications(list);
      setApproveModal((prev) =>
        prev ? list.find((item) => item.id === prev.id) || prev : null
      );
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filtered = applications.filter((a) => {
    if (activeTab !== "all" && a.status !== activeTab) return false;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const hit =
        (a.firm_name || "").toLowerCase().includes(q) ||
        (a.contact_email || "").toLowerCase().includes(q) ||
        (a.headquarters_city || "").toLowerCase().includes(q) ||
        (a.applying_for_division || "").toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const counts = STATUS_TABS.reduce((acc, tab) => {
    acc[tab] =
      tab === "all"
        ? applications.length
        : applications.filter((a) => a.status === tab).length;
    return acc;
  }, {} as Record<StatusTab, number>);

  const handleApprove = async () => {
    if (!approveModal) return;
    setApproving(true);
    try {
      const res = await authFetch("/api/admin/applications/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application_id: approveModal.id,
          assigned_division: placement.division,
          assigned_category: placement.category,
          assigned_year: placement.year,
          admin_note: placement.note,
          curated_photo_url:
            approveModal.document_links?.curated_photo?.url ||
            approveModal.documents?.curated_photo?.url ||
            undefined,
          curated_logo_url:
            approveModal.document_links?.curated_logo?.url ||
            approveModal.documents?.curated_logo?.url ||
            undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      if (json.record_url) {
        setLastApprovedUrl((prev) => ({
          ...prev,
          [approveModal.id]: json.record_url,
        }));
      }
      setApproveModal(null);
      showToast("Application approved & published publicly with full profile & media!");
      fetchApplications();
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
    setApproving(false);
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setRejecting(true);
    try {
      await authFetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rejectModal.id,
          status: "rejected",
          admin_note: rejectNote,
        }),
      });
      setRejectModal(null);
      setRejectNote("");
      showToast("Application marked as rejected.");
      fetchApplications();
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
    setRejecting(false);
  };

  const handleHold = async (app: Application) => {
    await authFetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: app.id, status: "on_hold" }),
    });
    showToast("Application placed on hold.");
    fetchApplications();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this application permanently?")) return;
    await authFetch(`/api/admin/applications?id=${id}`, { method: "DELETE" });
    showToast("Application deleted.");
    fetchApplications();
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1500px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/55 text-[#E3CDA4] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Editorial Intake &amp; Evaluation
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Submissions Queue
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            {applications.length} total submissions · {counts.pending} awaiting editorial review
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApplications}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.18em] text-white/75 border border-white/15 hover:border-[#C5A059]/45 hover:text-white rounded-[2px] transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.16em] font-semibold border transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === tab
                  ? "bg-[#C5A059]/18 border-[#C5A059]/60 text-white"
                  : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
              }`}
            >
              <span>{tab.replace("_", " ")}</span>
              {counts[tab] > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold ${
                    tab === "pending"
                      ? "bg-amber-400/20 text-amber-300"
                      : "bg-white/10 text-white/65"
                  }`}
                >
                  {counts[tab]}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#C5A059]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or city..."
            className="w-full bg-[#0a0a0a] border border-white/12 text-xs text-white pl-9 pr-8 py-2.5 rounded-[2px] focus:outline-none focus:border-[#C5A059]/50"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center border border-white/10 rounded-[3px] bg-[#0a0a0a]">
          <Building2 className="w-8 h-8 text-white/30 mx-auto mb-3" strokeWidth={1.2} />
          <p className="text-white/50 text-sm">No applications found in this view.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((app) => {
            const rowThumb =
              app.document_links?.curated_photo?.url ||
              app.document_links?.curated_logo?.url ||
              app.document_links?.photo?.url ||
              app.document_links?.logo?.url ||
              app.logo_url ||
              "";
            const hasCurated = Boolean(
              app.documents?.curated_photo || app.documents?.curated_logo
            );

            return (
              <div
                key={app.id}
                className="border border-white/10 hover:border-[#C5A059]/30 bg-[#0a0a0a] rounded-[3px] overflow-hidden transition-colors"
              >
                <div
                  onClick={() =>
                    setExpandedApp(expandedApp === app.id ? null : app.id)
                  }
                  className="flex flex-wrap items-center gap-4 px-5 py-4 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center shrink-0 overflow-hidden">
                    {rowThumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={rowThumb}
                        alt={app.firm_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2
                        className="w-4 h-4 text-[#E3CDA4]"
                        strokeWidth={1.4}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-white font-medium truncate">
                        {app.firm_name}
                      </p>
                      {hasCurated && (
                        <span className="px-2 py-0.5 rounded-[2px] text-[9px] uppercase tracking-wider bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-semibold">
                          Media Edited
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] uppercase tracking-[0.15em] text-white/45 mt-0.5 truncate">
                      {app.firm_type} · {app.headquarters_city}, {app.country} ·{" "}
                      <span className="text-[#C5A059]">
                        {stripTM(app.applying_for_division)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-auto">
                    <span
                      className={`px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-widest ${
                        statusColors[app.status] ||
                        "text-white/60 bg-white/[0.06]"
                      }`}
                    >
                      {app.status.replace("_", " ")}
                    </span>
                    <span className="text-[11px] text-white/40 hidden sm:inline">
                      {new Date(app.submitted_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/50 transition-transform ${
                        expandedApp === app.id ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                {expandedApp === app.id && (
                  <div className="border-t border-white/[0.08] px-5 py-5 bg-[#070707]">
                    <ApplicationDetails
                      app={app}
                      onRefresh={fetchApplications}
                      onToast={showToast}
                    />

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setPreviewData(buildPreviewFromApp(app))}
                        className="jf-btn-outline inline-flex items-center gap-2 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] rounded-[2px] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Preview Website Card &amp; Profile</span>
                      </button>

                      {(app.status === "pending" || app.status === "on_hold") && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setApproveModal(app);
                              const div =
                                normalizeDivision(app.applying_for_division) ||
                                DIVISIONS[0];
                              setPlacement({
                                division: div,
                                category: CATEGORIES[div][0],
                                year: "2027",
                                note: "",
                              });
                            }}
                            className="jf-btn-primary inline-flex items-center gap-2 px-5 py-2 text-[10.5px] font-bold uppercase tracking-[0.18em] rounded-[2px]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve &amp; Publish</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setRejectModal(app)}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-red-500/35 text-red-300 text-[10.5px] uppercase tracking-[0.16em] hover:bg-red-500/10 rounded-[2px] cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>

                          {app.status !== "on_hold" && (
                            <button
                              type="button"
                              onClick={() => handleHold(app)}
                              className="inline-flex items-center gap-2 px-4 py-2 border border-sky-500/35 text-sky-300 text-[10.5px] uppercase tracking-[0.16em] hover:bg-sky-500/10 rounded-[2px] cursor-pointer"
                            >
                              <PauseCircle className="w-3.5 h-3.5" />
                              <span>Put on Hold</span>
                            </button>
                          )}
                        </>
                      )}

                      {app.status === "approved" && app.assigned_division && (
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="text-xs text-emerald-300/85">
                            Published in{" "}
                            <strong className="text-emerald-300">
                              {stripTM(app.assigned_division)}
                            </strong>{" "}
                            → {stripTM(app.assigned_category)} ({app.assigned_year})
                          </p>
                          <a
                            href={
                              lastApprovedUrl[app.id] ||
                              (app.assigned_division.startsWith("Law Firm")
                                ? "/juris-index/law-firms"
                                : app.assigned_division.toLowerCase().includes("innovation")
                                ? "/juris-index/legal-innovation"
                                : app.assigned_division.toLowerCase().includes("litigation")
                                ? "/juris-index/professionals/litigation-masters"
                                : app.assigned_division.toLowerCase().includes("women")
                                ? "/juris-index/professionals/women-leaders"
                                : app.assigned_division.toLowerCase().includes("future")
                                ? "/juris-index/professionals/future-leaders"
                                : "/juris-index/professionals/corporate-elite")
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-emerald-500/12 border border-emerald-400/35 text-emerald-300 text-[10px] uppercase tracking-[0.16em] font-semibold hover:bg-emerald-500/20"
                          >
                            <span>Open Live Section</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(app.id)}
                        className="ml-auto p-2 text-white/45 hover:text-red-400 transition-colors cursor-pointer"
                        title="Delete application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Approve Modal */}
      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0b0b0b] border border-[#C5A059]/45 rounded-[3px] w-full max-w-lg shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0e0e0e]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#C5A059]">
                  Approve &amp; Assign Placement
                </p>
                <h2 className="font-serif text-lg text-white">
                  {approveModal.firm_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApproveModal(null)}
                className="text-white/55 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              {/* Public Media Confirmation Strip */}
              {(() => {
                const pubPhoto =
                  approveModal.document_links?.curated_photo?.url ||
                  approveModal.document_links?.photo?.url;
                const pubLogo =
                  approveModal.document_links?.curated_logo?.url ||
                  approveModal.document_links?.logo?.url ||
                  approveModal.logo_url;
                const photoEdited = Boolean(
                  approveModal.document_links?.curated_photo?.url ||
                    approveModal.documents?.curated_photo?.url
                );
                const logoEdited = Boolean(
                  approveModal.document_links?.curated_logo?.url ||
                    approveModal.documents?.curated_logo?.url
                );
                if (!pubPhoto && !pubLogo) return null;
                return (
                  <div className="p-3.5 rounded-[2px] border border-[#C5A059]/30 bg-[#070707] flex items-center gap-4">
                    {pubPhoto && (
                      <div className="w-12 h-14 rounded-[2px] overflow-hidden border border-white/15 bg-black shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={pubPhoto}
                          alt="Public Photo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {pubLogo && (
                      <div className="w-16 h-12 p-1.5 rounded-[2px] overflow-hidden border border-white/15 bg-black flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={pubLogo}
                          alt="Public Logo"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#E3CDA4] font-semibold">
                        Public Media Ready to Publish
                      </p>
                      <p className="text-[11px] text-white/55 mt-0.5">
                        {pubPhoto
                          ? `Photo: ${photoEdited ? "Admin Standardised ✓" : "Applicant Original"}`
                          : ""}
                        {pubPhoto && pubLogo ? " · " : ""}
                        {pubLogo
                          ? `Logo: ${logoEdited ? "Admin Standardised ✓" : "Applicant Original"}`
                          : ""}
                      </p>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className={modalLabelClass}>Target Division *</label>
                <select
                  className={modalFieldClass}
                  value={placement.division}
                  onChange={(e) =>
                    setPlacement((p) => ({
                      ...p,
                      division: e.target.value,
                      category: CATEGORIES[e.target.value]?.[0] || "",
                    }))
                  }
                >
                  {DIVISIONS.map((d) => (
                    <option key={d} value={d}>
                      {stripTM(d)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={modalLabelClass}>Category Band / Tier *</label>
                <select
                  className={modalFieldClass}
                  value={placement.category}
                  onChange={(e) =>
                    setPlacement((p) => ({ ...p, category: e.target.value }))
                  }
                >
                  {(CATEGORIES[placement.division] || []).map((c) => (
                    <option key={c} value={c}>
                      {stripTM(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={modalLabelClass}>Recognition Year *</label>
                <select
                  className={modalFieldClass}
                  value={placement.year}
                  onChange={(e) =>
                    setPlacement((p) => ({ ...p, year: e.target.value }))
                  }
                >
                  {["2027", "2026", "2025"].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={modalLabelClass}>Internal Editorial Note</label>
                <textarea
                  className={`${modalFieldClass} min-h-[75px] resize-y`}
                  placeholder="Optional internal review note..."
                  value={placement.note}
                  onChange={(e) =>
                    setPlacement((p) => ({ ...p, note: e.target.value }))
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={approving}
                  className="jf-btn-primary flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-[0.2em] rounded-[2px]"
                >
                  {approving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{approving ? "Publishing..." : "Confirm & Publish"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewData(
                      buildPreviewFromApp(
                        approveModal,
                        placement.division,
                        placement.category,
                        placement.year
                      )
                    )
                  }
                  className="jf-btn-outline inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApproveModal(null)}
                  className="px-4 py-3 border border-white/15 text-xs uppercase tracking-[0.16em] text-white/65 hover:text-white rounded-[2px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b0b0b] border border-red-500/35 rounded-[3px] w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-red-400">
                  Decline Submission
                </p>
                <h2 className="font-serif text-lg text-white">
                  {rejectModal.firm_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRejectModal(null);
                  setRejectNote("");
                }}
                className="text-white/55 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-red-300 block mb-1.5">
                  Internal Reason
                </label>
                <textarea
                  className="w-full bg-[#050505] border border-red-500/30 text-white text-xs px-3.5 py-2.5 rounded-[2px] min-h-[90px] focus:outline-none"
                  placeholder="Optional internal note..."
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={rejecting}
                  className="flex-1 py-2.5 bg-red-500/15 border border-red-500/45 text-red-300 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-red-500/25 rounded-[2px] cursor-pointer"
                >
                  {rejecting ? "Saving..." : "Confirm Decline"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectModal(null);
                    setRejectNote("");
                  }}
                  className="px-4 py-2.5 border border-white/15 text-xs uppercase tracking-[0.16em] text-white/65 hover:text-white rounded-[2px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AdminRecordWebsitePreviewModal
        data={previewData}
        onClose={() => setPreviewData(null)}
      />
    </div>
  );
}

export default function AdminApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
        </div>
      }
    >
      <AdminApplicationsInner />
    </Suspense>
  );
}
