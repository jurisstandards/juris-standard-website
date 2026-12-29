"use client";

export const dynamic = "force-dynamic";

import { Suspense, useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { DIVISIONS, CATEGORIES, stripTM, tierForCategory } from "@/lib/adminConstants";
import {
  AdminRecordWebsitePreviewModal,
  AdminWebsitePreviewData,
} from "@/components/admin/AdminRecordWebsitePreviewModal";
import {
  Plus, Check, AlertCircle, Trash2, ExternalLink, ArrowRight,
  RefreshCw, Search, Loader2, FileText, Eye, EyeOff, Edit3, X, Save,
  UploadCloud, Download, Image as ImageIcon, Building2, User,
} from "lucide-react";

interface JurisRecord {
  id: string;
  recognitionId: string;
  name: string;
  type: string;
  division: string;
  category: string;
  tier: string;
  year: string;
  location: string;
  jurisdiction: string;
  practiceAreas: string[];
  status: string;
  badge: string;
  logoType: string;
  whyThisRecord: string;
  sort_order: number | null;
  is_visible: boolean;
  linked_user_email?: string | null;
  firmInfo: {
    firm_name?: string;
    designation?: string;
    founded?: string;
    size?: string;
    description?: string;
    full_bio?: string;
    achievements?: string;
    years_of_practice?: string;
    managing_partner?: string;
    linkedin?: string;
    photo_url?: string;
    logo_url?: string;
    website?: string;
    partners?: string;
    lawyers?: string;
    offices?: string;
    authorized_emails?: string;
  };
  recognitionHistory: { year: string; division: string; category: string }[];
  relatedRecords: { name: string; type: string; id: string }[];
}

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const EMPTY_RECORD = {
  name: "",
  type: "law_firm",
  division: DIVISIONS[0],
  category: CATEGORIES[DIVISIONS[0]][0],
  year: "2027",
  location: "",
  jurisdiction: "India",
  status: "active",
  whyThisRecord: "",
  practiceAreasStr: "",
  linked_user_email: "",
  firmInfo: {
    firm_name: "",
    designation: "",
    founded: "",
    size: "",
    description: "",
    full_bio: "",
    achievements: "",
    years_of_practice: "",
    managing_partner: "",
    website: "",
    linkedin: "",
    offices: "",
    photo_url: "",
    logo_url: "",
    authorized_emails: "",
  },
};

async function downloadMediaUrl(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("fetch failed");
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function PublicMediaUploadCard({
  label,
  slot,
  value,
  onChange,
  onToast,
}: {
  label: string;
  slot: "photo" | "logo";
  value: string;
  onChange: (url: string) => void;
  onToast: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      onToast("Error: Image exceeds 10 MB limit.");
      return;
    }
    setUploading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Session expired. Please log in again.");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", `record_${slot}`);
      fd.append("scope", "public");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed");
      onChange(json.file.url);
      onToast(`${slot === "logo" ? "Logo" : "Photograph"} uploaded!`);
    } catch (e: any) {
      onToast("Error: " + (e?.message || "Upload failed"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!uploading) handleUpload(e.dataTransfer.files?.[0]);
      }}
      className="border border-white/15 bg-[#070707] rounded-[3px] p-3.5 flex flex-col gap-3"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => handleUpload(e.target.files?.[0])}
      />
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" />
          {label}
        </span>
        <span className="text-[9.5px] text-white/40">
          {slot === "logo" ? "Transparent PNG / SVG / WEBP" : "3:4 or 1:1 Portrait"}
        </span>
      </div>

      {uploading ? (
        <div className="py-6 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 text-[#C5A059] animate-spin" />
          <span className="text-xs text-white/60">Uploading...</span>
        </div>
      ) : value ? (
        <div className="flex items-center gap-3.5">
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className={`rounded-[2px] overflow-hidden border border-[#C5A059]/35 bg-black flex items-center justify-center shrink-0 ${
              slot === "logo" ? "w-24 h-16 p-2" : "w-16 h-20"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className={slot === "logo" ? "max-w-full max-h-full object-contain" : "w-full h-full object-cover"}
            />
          </a>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C5A059]/15 hover:bg-[#C5A059]/25 border border-[#C5A059]/45 text-[#E3CDA4] text-[10px] uppercase tracking-wider font-semibold rounded-[2px] cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={() => downloadMediaUrl(value, `${slot}-${Date.now()}.png`)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-white/15 hover:border-white/35 text-white/75 hover:text-white text-[10px] uppercase tracking-wider rounded-[2px] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-500/30 hover:bg-red-500/10 text-red-300 text-[10px] uppercase tracking-wider rounded-[2px] cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="py-4 px-3 border border-dashed border-white/15 hover:border-[#C5A059]/60 bg-black/40 hover:bg-[#C5A059]/[0.05] rounded-[2px] flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
        >
          <UploadCloud className="w-4 h-4 text-[#C5A059] mb-1.5" />
          <span className="text-xs text-white/75">Click or drag to upload {slot}</span>
        </div>
      )}
    </div>
  );
}

const fieldClass =
  "w-full bg-[#050505] border border-white/15 text-white text-xs px-3.5 py-2.5 focus:outline-none focus:border-[#C5A059]/60 placeholder:text-white/35 rounded-[2px] transition-colors";
const labelClass =
  "text-[10px] uppercase tracking-[0.2em] text-[#C5A059] block mb-1.5 font-semibold";

function getPublicUrl(r: JurisRecord) {
  if (r.type === "law_firm" || r.division?.startsWith("Law Firm")) {
    return `/juris-index/law-firms/${r.id}`;
  }
  if (r.division?.toLowerCase().includes("legal innovation")) {
    return `/juris-index/legal-innovation/${r.id}`;
  }
  const slug = (r.division || "")
    .toLowerCase()
    .replace(/[™\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `/juris-index/professionals/${slug}/${r.id}`;
}

function AdminRecordsInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "create" ? "create" : "list";
  const initialDiv = searchParams.get("division") || "all";

  const [records, setRecords] = useState<JurisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "create">(initialTab);
  const [divisionFilter, setDivisionFilter] = useState<string>(initialDiv);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ ...EMPTY_RECORD });
  const [editingRecord, setEditingRecord] = useState<JurisRecord | null>(null);
  const [editPracticeStr, setEditPracticeStr] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<AdminWebsitePreviewData | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/records");
      const data = await res.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (divisionFilter !== "all" && r.division !== divisionFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const hit =
          (r.name || "").toLowerCase().includes(q) ||
          (r.division || "").toLowerCase().includes(q) ||
          (r.category || "").toLowerCase().includes(q) ||
          (r.location || "").toLowerCase().includes(q) ||
          (r.recognitionId || "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [records, divisionFilter, search]);

  const handlePublish = async () => {
    if (!form.name || !form.location) {
      setError("Name and Location are required.");
      return;
    }
    setSaving(true);
    setError("");
    const id = `${slugify(form.name)}-${form.year}`;
    const recognitionId = `JS-${form.division
      ?.slice(0, 3)
      .toUpperCase()
      .replace(/ /g, "")}-${form.year}-${String(records.length + 1).padStart(3, "0")}`;

    const record: JurisRecord = {
      id,
      recognitionId,
      name: form.name,
      type: form.type,
      division: form.division,
      category: form.category,
      tier: tierForCategory(form.division, form.category),
      year: form.year,
      location: form.location,
      jurisdiction: form.jurisdiction,
      practiceAreas: (form.practiceAreasStr || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      status: form.status,
      badge: `RECOGNISED · ${form.year}`,
      logoType: form.firmInfo.logo_url ? "image" : "text",
      whyThisRecord: form.whyThisRecord,
      linked_user_email: (form.linked_user_email || "").trim() || null,
      firmInfo: {
        ...form.firmInfo,
        authorized_emails: (form.linked_user_email || "").trim(),
      },
      sort_order: null,
      is_visible: true,
      recognitionHistory: [],
      relatedRecords: [],
    };

    try {
      const res = await fetch("/api/admin/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (!res.ok) throw new Error(await res.text());
      showToast("Record published live!");
      setForm({ ...EMPTY_RECORD });
      setView("list");
      fetchRecords();
    } catch (e: any) {
      setError(e?.message || String(e));
    }
    setSaving(false);
  };

  const openEditModal = (r: JurisRecord) => {
    const cloned = structuredClone(r);
    cloned.linked_user_email = r.linked_user_email || r.firmInfo?.authorized_emails || "";
    setEditingRecord(cloned);
    setEditPracticeStr((r.practiceAreas || []).join(", "));
  };

  const handleSaveEdit = async () => {
    if (!editingRecord) return;
    setSaving(true);
    const ownerRule = (editingRecord.linked_user_email || "").trim();
    try {
      const res = await fetch("/api/admin/records", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingRecord.id,
          name: editingRecord.name,
          type: editingRecord.type,
          division: editingRecord.division,
          category: editingRecord.category,
          year: editingRecord.year,
          location: editingRecord.location,
          jurisdiction: editingRecord.jurisdiction,
          status: editingRecord.status,
          practiceAreas: editPracticeStr
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          whyThisRecord: editingRecord.whyThisRecord,
          linked_user_email: ownerRule || null,
          firmInfo: {
            ...(editingRecord.firmInfo || {}),
            authorized_emails: ownerRule,
          },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setEditingRecord(null);
      showToast("Record updated.");
      fetchRecords();
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
    setSaving(false);
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1600px] mx-auto">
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
            Official Registry Database
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Index Records Manager
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            {records.length} published records · Change category tiers, set display rank (1, 2, 3...), hide/show or edit any entry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <a
            href="/admin/divisions"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C5A059]/35 bg-[#C5A059]/10 hover:bg-[#C5A059]/20 text-[#E3CDA4] text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] transition-colors"
            title="Show/Hide categories (Principal, Distinguished, Rising) or hold sections"
          >
            <span>Category Visibility &amp; Order</span>
          </a>
          <button
            type="button"
            onClick={fetchRecords}
            className="p-2.5 border border-white/15 hover:border-[#C5A059]/45 text-white/70 hover:text-white rounded-[2px] transition-colors cursor-pointer"
            title="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => setView(view === "create" ? "list" : "create")}
            className="jf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
          >
            <Plus className="w-4 h-4" />
            <span>{view === "create" ? "Back to Records" : "Create New Record"}</span>
          </button>
        </div>
      </div>

      {view === "list" && (
        <>
          {/* Division Filter Pills + Search */}
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDivisionFilter("all")}
                className={`px-3.5 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.15em] font-semibold border cursor-pointer transition-all ${
                  divisionFilter === "all"
                    ? "bg-[#C5A059]/18 border-[#C5A059]/60 text-white"
                    : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
                }`}
              >
                All Divisions ({records.length})
              </button>
              {DIVISIONS.map((d) => {
                const count = records.filter((r) => r.division === d).length;
                const active = divisionFilter === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDivisionFilter(d)}
                    className={`px-3.5 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.15em] font-semibold border cursor-pointer transition-all ${
                      active
                        ? "bg-[#C5A059]/18 border-[#C5A059]/60 text-white"
                        : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
                    }`}
                  >
                    {stripTM(d)} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C5A059]" />
              <input
                className="w-full bg-[#0a0a0a] border border-white/12 text-white text-xs pl-11 pr-10 py-3 focus:outline-none focus:border-[#C5A059]/50 placeholder:text-white/35 rounded-[2px]"
                placeholder="Search records by name, city, division, category or Record ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center border border-white/10 rounded-[3px] bg-[#0a0a0a]">
              <FileText className="w-8 h-8 text-white/30 mx-auto mb-3" strokeWidth={1.2} />
              <p className="text-white/50 text-sm">
                {search || divisionFilter !== "all"
                  ? "No records match your current filter."
                  : "No published records yet."}
              </p>
            </div>
          ) : (
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-x-auto">
              <div className="min-w-[880px]">
                <div className="grid grid-cols-[1.4fr_220px_70px_90px_110px_115px] gap-4 px-5 py-3.5 border-b border-white/[0.08] bg-[#0d0d0d]">
                  {["Record / ID", "Division & Category Band", "Year", "Status", "Order & Vis.", "Actions"].map(
                    (h) => (
                      <div
                        key={h}
                        className="text-[10px] uppercase tracking-[0.18em] text-[#C5A059]/85 font-semibold"
                      >
                        {h}
                      </div>
                    )
                  )}
                </div>
                <div className="divide-y divide-white/[0.06]">
                  {filtered.map((r) => (
                    <RecordRow
                      key={r.id}
                      r={r}
                      onRefresh={fetchRecords}
                      onEdit={() => openEditModal(r)}
                      onPreview={() =>
                        setPreviewData({
                          name: r.name,
                          division: r.division,
                          category: r.category,
                          year: r.year,
                          recognitionId: r.recognitionId,
                          location: r.location,
                          jurisdiction: r.jurisdiction,
                          designation: r.firmInfo?.designation,
                          firmName: r.firmInfo?.firm_name,
                          founded: r.firmInfo?.founded,
                          size: r.firmInfo?.size,
                          yearsOfPractice: r.firmInfo?.years_of_practice,
                          managingPartner: r.firmInfo?.managing_partner,
                          offices: r.firmInfo?.offices,
                          website: r.firmInfo?.website,
                          linkedin: r.firmInfo?.linkedin,
                          practiceAreas: r.practiceAreas,
                          whyThisRecord: r.whyThisRecord,
                          biography: r.firmInfo?.full_bio || r.firmInfo?.description,
                          achievements: r.firmInfo?.achievements,
                          photoUrl: r.firmInfo?.photo_url,
                          logoUrl: r.firmInfo?.logo_url,
                          liveUrl: getPublicUrl(r),
                        })
                      }
                      onToast={showToast}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {view === "create" && (
        <div className="bg-[#0a0a0a] border border-white/12 rounded-[3px] p-6 md:p-8 max-w-4xl">
          <div className="mb-6 pb-4 border-b border-white/[0.08]">
            <h2 className="text-lg font-serif text-white">Create &amp; Publish Official Record</h2>
            <p className="text-xs text-white/45 mt-1">
              Add a recognised law firm, counsel or legal innovator directly to the live Index.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className={labelClass}>Recognised Name *</label>
              <input
                className={fieldClass}
                placeholder="e.g. Khaitan & Co or Senior Counsel Name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div>
              <label className={labelClass}>Entity Type</label>
              <select
                className={fieldClass}
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="law_firm">Law Firm</option>
                <option value="professional">Legal Professional</option>
                <option value="organisation">LegalTech / Organisation</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Division *</label>
              <select
                className={fieldClass}
                value={form.division}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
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
              <label className={labelClass}>Category Band *</label>
              <select
                className={fieldClass}
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {(CATEGORIES[form.division] || []).map((c) => (
                  <option key={c} value={c}>
                    {stripTM(c)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Recognition Year</label>
              <input
                className={fieldClass}
                type="number"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
              />
            </div>

            <div>
              <label className={labelClass}>City / Location *</label>
              <input
                className={fieldClass}
                placeholder="e.g. Mumbai"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              />
            </div>

            <div>
              <label className={labelClass}>Country / Jurisdiction</label>
              <input
                className={fieldClass}
                placeholder="e.g. India"
                value={form.jurisdiction}
                onChange={(e) => setForm((f) => ({ ...f, jurisdiction: e.target.value }))}
              />
            </div>

            <div>
              <label className={labelClass}>Firm / Organisation Name (for individuals)</label>
              <input
                className={fieldClass}
                placeholder="e.g. AZB & Partners"
                value={form.firmInfo.firm_name || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, firm_name: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Designation / Role</label>
              <input
                className={fieldClass}
                placeholder="e.g. Managing Partner"
                value={form.firmInfo.designation || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, designation: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Founded Year</label>
              <input
                className={fieldClass}
                placeholder="e.g. 1995"
                value={form.firmInfo.founded || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, firmInfo: { ...f.firmInfo, founded: e.target.value } }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Firm Structure</label>
              <select
                className={fieldClass}
                value={form.firmInfo.size || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, firmInfo: { ...f.firmInfo, size: e.target.value } }))
                }
              >
                <option value="">Select structure</option>
                <option>Full Service</option>
                <option>Specialist</option>
                <option>Boutique</option>
                <option>Mid Size</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Practice Areas (comma-separated)</label>
              <input
                className={fieldClass}
                placeholder="Corporate & M&A, Banking & Finance, Dispute Resolution"
                value={form.practiceAreasStr}
                onChange={(e) => setForm((f) => ({ ...f, practiceAreasStr: e.target.value }))}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Editorial Citation / Why Recognised</label>
              <textarea
                className={`${fieldClass} min-h-[80px] resize-y`}
                placeholder="Official editorial rationale..."
                value={form.whyThisRecord}
                onChange={(e) => setForm((f) => ({ ...f, whyThisRecord: e.target.value }))}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Full Editorial Biography / Institutional Overview
              </label>
              <textarea
                className={`${fieldClass} min-h-[110px] resize-y`}
                placeholder="Complete biography, practice overview, career milestones or firm history shown on the full profile page..."
                value={form.firmInfo.full_bio || form.firmInfo.description || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: {
                      ...f.firmInfo,
                      full_bio: e.target.value,
                      description: e.target.value,
                    },
                  }))
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Representative Mandates, Publications &amp; Achievements
              </label>
              <textarea
                className={`${fieldClass} min-h-[75px] resize-y`}
                placeholder="Landmark matters, notable advisory mandates, articles or recognition highlights..."
                value={form.firmInfo.achievements || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, achievements: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Official Website URL</label>
              <input
                className={fieldClass}
                placeholder="https://..."
                value={form.firmInfo.website || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, website: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>LinkedIn Profile URL</label>
              <input
                className={fieldClass}
                placeholder="https://linkedin.com/in/..."
                value={form.firmInfo.linkedin || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, linkedin: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Years of Practice / Managing Partner</label>
              <input
                className={fieldClass}
                placeholder="e.g. 18 Years or Haigreve Khaitan"
                value={form.firmInfo.years_of_practice || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, years_of_practice: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className={labelClass}>Office Locations</label>
              <input
                className={fieldClass}
                placeholder="e.g. Mumbai, New Delhi, Bengaluru, Singapore"
                value={form.firmInfo.offices || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    firmInfo: { ...f.firmInfo, offices: e.target.value },
                  }))
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Authorised Vault Owner Email(s) or Domain (Certificate &amp; Share Card Access)
              </label>
              <input
                className={fieldClass}
                placeholder="e.g. partner@khaitanco.com, media@khaitanco.com or @khaitanco.com"
                value={form.linked_user_email || ""}
                onChange={(e) => setForm((f) => ({ ...f, linked_user_email: e.target.value }))}
              />
              <p className="text-[10px] text-white/40 mt-1">
                Only accounts matching this email or @domain (plus Site Admins) can view or download this record&apos;s Official Certificate and Share Card.
              </p>
            </div>

            <PublicMediaUploadCard
              label="Public Portrait Photograph"
              slot="photo"
              value={form.firmInfo.photo_url || ""}
              onChange={(url) =>
                setForm((f) => ({
                  ...f,
                  firmInfo: { ...f.firmInfo, photo_url: url },
                }))
              }
              onToast={showToast}
            />

            <PublicMediaUploadCard
              label="Official Firm / Org Logo"
              slot="logo"
              value={form.firmInfo.logo_url || ""}
              onChange={(url) =>
                setForm((f) => ({
                  ...f,
                  firmInfo: { ...f.firmInfo, logo_url: url },
                }))
              }
              onToast={showToast}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs mt-4">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="jf-btn-primary inline-flex items-center gap-2 px-7 py-3 text-xs font-bold uppercase tracking-[0.2em] rounded-[2px]"
            >
              <span>{saving ? "Publishing..." : "Publish Record"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setPreviewData({
                  name: form.name || "Sample Honouree",
                  division: form.division,
                  category: form.category,
                  year: form.year,
                  location: form.location,
                  jurisdiction: form.jurisdiction,
                  designation: form.firmInfo.designation,
                  firmName: form.firmInfo.firm_name,
                  founded: form.firmInfo.founded,
                  size: form.firmInfo.size,
                  yearsOfPractice: form.firmInfo.years_of_practice,
                  offices: form.firmInfo.offices,
                  website: form.firmInfo.website,
                  linkedin: form.firmInfo.linkedin,
                  practiceAreas: (form.practiceAreasStr || "")
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  whyThisRecord: form.whyThisRecord,
                  biography: form.firmInfo.full_bio || form.firmInfo.description,
                  achievements: form.firmInfo.achievements,
                  photoUrl: form.firmInfo.photo_url,
                  logoUrl: form.firmInfo.logo_url,
                })
              }
              className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#C5A059]" />
              <span>Preview on Website</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setForm({ ...EMPTY_RECORD });
                setView("list");
              }}
              className="px-5 py-3 border border-white/15 text-white/65 text-xs uppercase tracking-[0.16em] hover:text-white rounded-[2px] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Edit Record Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0b0b0b] border border-[#C5A059]/40 rounded-[3px] w-full max-w-2xl shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0e0e0e]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A059] block">
                  Edit Official Record
                </span>
                <h2 className="font-serif text-lg text-white">{editingRecord.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="p-1.5 text-white/55 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
              <div className="sm:col-span-2">
                <label className={labelClass}>Name</label>
                <input
                  className={fieldClass}
                  value={editingRecord.name}
                  onChange={(e) =>
                    setEditingRecord((prev) => (prev ? { ...prev, name: e.target.value } : null))
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Division</label>
                <select
                  className={fieldClass}
                  value={editingRecord.division}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            division: e.target.value,
                            category: CATEGORIES[e.target.value]?.[0] || "",
                          }
                        : null
                    )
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
                <label className={labelClass}>Category Band</label>
                <select
                  className={fieldClass}
                  value={editingRecord.category}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev ? { ...prev, category: e.target.value } : null
                    )
                  }
                >
                  {(CATEGORIES[editingRecord.division] || []).map((c) => (
                    <option key={c} value={c}>
                      {stripTM(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Location / City</label>
                <input
                  className={fieldClass}
                  value={editingRecord.location || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev ? { ...prev, location: e.target.value } : null
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Jurisdiction</label>
                <input
                  className={fieldClass}
                  value={editingRecord.jurisdiction || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev ? { ...prev, jurisdiction: e.target.value } : null
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Year</label>
                <input
                  className={fieldClass}
                  value={editingRecord.year || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) => (prev ? { ...prev, year: e.target.value } : null))
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  className={fieldClass}
                  value={editingRecord.status}
                  onChange={(e) =>
                    setEditingRecord((prev) => (prev ? { ...prev, status: e.target.value } : null))
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Practice Areas (comma-separated)</label>
                <input
                  className={fieldClass}
                  value={editPracticeStr}
                  onChange={(e) => setEditPracticeStr(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Editorial Citation / Why Recognised</label>
                <textarea
                  rows={2}
                  className={fieldClass}
                  value={editingRecord.whyThisRecord || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev ? { ...prev, whyThisRecord: e.target.value } : null
                    )
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Full Editorial Biography / Institutional Overview
                </label>
                <textarea
                  rows={4}
                  className={fieldClass}
                  placeholder="Full biography, career milestones or firm profile displayed on the public record page..."
                  value={
                    editingRecord.firmInfo?.full_bio ||
                    editingRecord.firmInfo?.description ||
                    ""
                  }
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            firmInfo: {
                              ...(prev.firmInfo || {}),
                              full_bio: e.target.value,
                              description: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Notable Mandates, Publications &amp; Achievements
                </label>
                <textarea
                  rows={2}
                  className={fieldClass}
                  value={editingRecord.firmInfo?.achievements || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            firmInfo: {
                              ...(prev.firmInfo || {}),
                              achievements: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Designation / Role</label>
                <input
                  className={fieldClass}
                  value={editingRecord.firmInfo?.designation || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            firmInfo: {
                              ...(prev.firmInfo || {}),
                              designation: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Firm / Organisation Name</label>
                <input
                  className={fieldClass}
                  value={editingRecord.firmInfo?.firm_name || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            firmInfo: {
                              ...(prev.firmInfo || {}),
                              firm_name: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Website URL</label>
                <input
                  className={fieldClass}
                  value={editingRecord.firmInfo?.website || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            firmInfo: {
                              ...(prev.firmInfo || {}),
                              website: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>LinkedIn URL</label>
                <input
                  className={fieldClass}
                  value={editingRecord.firmInfo?.linkedin || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev
                        ? {
                            ...prev,
                            firmInfo: {
                              ...(prev.firmInfo || {}),
                              linkedin: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Authorised Vault Owner Email(s) or Domain (Certificate &amp; Share Card Access)
                </label>
                <input
                  className={fieldClass}
                  placeholder="e.g. partner@khaitanco.com or @khaitanco.com"
                  value={editingRecord.linked_user_email || ""}
                  onChange={(e) =>
                    setEditingRecord((prev) =>
                      prev ? { ...prev, linked_user_email: e.target.value } : null
                    )
                  }
                />
                <p className="text-[10px] text-white/40 mt-1">
                  Only users signed in with this email or @domain (plus Site Admins) can view or download this record&apos;s Official Certificate and Share Card.
                </p>
              </div>

              <PublicMediaUploadCard
                label="Public Portrait Photograph"
                slot="photo"
                value={editingRecord.firmInfo?.photo_url || ""}
                onChange={(url) =>
                  setEditingRecord((prev) =>
                    prev
                      ? {
                          ...prev,
                          firmInfo: { ...(prev.firmInfo || {}), photo_url: url },
                        }
                      : null
                  )
                }
                onToast={showToast}
              />

              <PublicMediaUploadCard
                label="Official Firm / Org Logo"
                slot="logo"
                value={editingRecord.firmInfo?.logo_url || ""}
                onChange={(url) =>
                  setEditingRecord((prev) =>
                    prev
                      ? {
                          ...prev,
                          firmInfo: { ...(prev.firmInfo || {}), logo_url: url },
                        }
                      : null
                  )
                }
                onToast={showToast}
              />
            </div>

            <div className="px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setPreviewData({
                    name: editingRecord.name,
                    division: editingRecord.division,
                    category: editingRecord.category,
                    year: editingRecord.year,
                    recognitionId: editingRecord.recognitionId,
                    location: editingRecord.location,
                    jurisdiction: editingRecord.jurisdiction,
                    designation: editingRecord.firmInfo?.designation,
                    firmName: editingRecord.firmInfo?.firm_name,
                    founded: editingRecord.firmInfo?.founded,
                    size: editingRecord.firmInfo?.size,
                    yearsOfPractice: editingRecord.firmInfo?.years_of_practice,
                    offices: editingRecord.firmInfo?.offices,
                    website: editingRecord.firmInfo?.website,
                    linkedin: editingRecord.firmInfo?.linkedin,
                    practiceAreas: editPracticeStr
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    whyThisRecord: editingRecord.whyThisRecord,
                    biography:
                      editingRecord.firmInfo?.full_bio ||
                      editingRecord.firmInfo?.description,
                    achievements: editingRecord.firmInfo?.achievements,
                    photoUrl: editingRecord.firmInfo?.photo_url,
                    logoUrl: editingRecord.firmInfo?.logo_url,
                    liveUrl: getPublicUrl(editingRecord),
                  })
                }
                className="jf-btn-outline inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Preview Website View</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="px-4 py-2 border border-white/15 text-xs uppercase tracking-wider text-white/65 hover:text-white rounded-[2px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="jf-btn-primary inline-flex items-center gap-2 px-6 py-2 text-xs font-bold uppercase tracking-wider rounded-[2px]"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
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

function RecordRow({
  r,
  onRefresh,
  onEdit,
  onPreview,
  onToast,
}: {
  r: JurisRecord;
  onRefresh: () => void;
  onEdit: () => void;
  onPreview: () => void;
  onToast: (msg: string) => void;
}) {
  const [pos, setPos] = useState(r.sort_order !== null && r.sort_order !== undefined ? String(r.sort_order) : "");
  const [saving, setSaving] = useState(false);

  const patchRecord = async (payload: Record<string, unknown>, msg?: string) => {
    setSaving(true);
    await fetch("/api/admin/records", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, ...payload }),
    });
    setSaving(false);
    if (msg) onToast(msg);
    onRefresh();
  };

  const handlePosBlur = () => {
    const num = pos.trim();
    const parsed = num === "" ? null : parseInt(num, 10);
    if (isNaN(parsed as number) && num !== "") return;
    if (parsed === r.sort_order) return;
    patchRecord({ sort_order: num === "" ? "" : parsed }, "Display rank updated.");
  };

  const handleDelete = async () => {
    if (!confirm(`Delete record "${r.name}" permanently?`)) return;
    await fetch(`/api/admin/records?id=${r.id}`, { method: "DELETE" });
    onToast("Record deleted.");
    onRefresh();
  };

  const divCategories = CATEGORIES[r.division] || [];

  const thumb = r.firmInfo?.logo_url || r.firmInfo?.photo_url || "";
  const isLogoThumb = Boolean(r.firmInfo?.logo_url);

  return (
    <div className="grid grid-cols-[1.4fr_220px_70px_90px_110px_115px] gap-4 items-center px-5 py-3.5 hover:bg-white/[0.02] transition-colors">
      <div className="min-w-0 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/25 flex items-center justify-center shrink-0 overflow-hidden">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumb}
              alt={r.name}
              className={isLogoThumb ? "w-full h-full object-contain p-1" : "w-full h-full object-cover"}
            />
          ) : r.division?.startsWith("Law Firm") ? (
            <Building2 className="w-3.5 h-3.5 text-[#E3CDA4]" />
          ) : (
            <User className="w-3.5 h-3.5 text-[#E3CDA4]" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-white font-medium truncate">{r.name}</p>
          <p className="text-[10.5px] font-mono text-white/40 mt-0.5 truncate">
            {r.recognitionId} · {r.location}
            {(r.linked_user_email || r.firmInfo?.authorized_emails) && (
              <span className="text-[#C5A059]/85"> · Vault: {r.linked_user_email || r.firmInfo?.authorized_emails}</span>
            )}
          </p>
        </div>
      </div>

      {/* Quick Inline Category Band Switcher */}
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-[#C5A059] truncate mb-1">
          {stripTM(r.division)}
        </p>
        {divCategories.length > 0 ? (
          <select
            value={r.category}
            disabled={saving}
            onChange={(e) =>
              patchRecord(
                { division: r.division, category: e.target.value },
                `Moved ${r.name} to ${stripTM(e.target.value)}`
              )
            }
            className="w-full bg-[#050505] border border-white/12 hover:border-[#C5A059]/45 text-[11px] text-white/85 px-2 py-1 rounded-[2px] focus:outline-none cursor-pointer"
          >
            {divCategories.map((c) => (
              <option key={c} value={c}>
                {stripTM(c)}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-xs text-white/60 truncate">{r.category}</p>
        )}
      </div>

      <p className="text-xs text-white/75">{r.year}</p>

      <button
        type="button"
        onClick={() =>
          patchRecord(
            { status: r.status === "active" ? "inactive" : "active" },
            `Status set to ${r.status === "active" ? "inactive" : "active"}.`
          )
        }
        className={`px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-widest w-fit cursor-pointer ${
          r.status === "active"
            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
            : "bg-white/[0.06] text-white/50 border border-white/15"
        }`}
      >
        {r.status}
      </button>

      {/* Order & Visibility */}
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min={1}
          value={pos}
          onChange={(e) => setPos(e.target.value)}
          onBlur={handlePosBlur}
          placeholder="#"
          className="w-12 bg-[#050505] border border-white/15 text-white text-xs text-center px-1.5 py-1 focus:outline-none focus:border-[#C5A059] rounded-[2px]"
          title="Card position inside its category (1 = first)"
        />
        <button
          type="button"
          onClick={() =>
            patchRecord(
              { is_visible: !r.is_visible },
              r.is_visible ? "Hidden on website." : "Visible on website."
            )
          }
          disabled={saving}
          title={r.is_visible ? "Visible — click to hide" : "Hidden — click to show"}
          className={`p-1.5 rounded-[2px] border transition-colors cursor-pointer ${
            r.is_visible
              ? "border-emerald-500/30 text-emerald-300 bg-emerald-500/10"
              : "border-white/10 text-white/30 bg-white/[0.03]"
          }`}
        >
          {r.is_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Preview / Edit / View / Delete */}
      <div className="flex items-center gap-1 justify-end">
        <button
          type="button"
          onClick={onPreview}
          className="p-1.5 text-[#C5A059] hover:text-[#F3EADA] border border-transparent hover:border-[#C5A059]/35 rounded-[2px] transition-colors cursor-pointer"
          title="Preview Website Card & Profile"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="p-1.5 text-white/55 hover:text-[#E3CDA4] border border-transparent hover:border-white/15 rounded-[2px] transition-colors cursor-pointer"
          title="Edit record"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        <a
          href={getPublicUrl(r)}
          target="_blank"
          rel="noreferrer"
          className="p-1.5 text-white/55 hover:text-[#C5A059] border border-transparent hover:border-white/15 rounded-[2px] transition-colors"
          title="Open live profile"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        <button
          type="button"
          onClick={handleDelete}
          className="p-1.5 text-white/45 hover:text-red-400 border border-transparent hover:border-red-500/30 rounded-[2px] transition-colors cursor-pointer"
          title="Delete record"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function AdminRecordsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
        </div>
      }
    >
      <AdminRecordsInner />
    </Suspense>
  );
}
