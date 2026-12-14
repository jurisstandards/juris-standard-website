"use client";

import { useEffect, useRef, useState } from "react";
import { authFetch } from "@/lib/authFetch";
import { supabase } from "@/lib/supabase";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

interface MagazinePageItem {
  id?: string;
  page_number: number;
  category: string;
  heading: string;
  subheading?: string;
  author?: string;
  pullQuote?: string;
  imageUrl?: string;
  content: string;
  visible: boolean;
}

interface MagazineEditionMeta {
  issueLabel: string;
  title: string;
  coverHeadline: string;
  subtitle: string;
  coverImage: string;
  editorNote: string;
  editorName: string;
  externalPdfUrl: string;
  showOnHomepage: boolean;
  updatedAt?: string;
}

const COVER_PRESETS = [
  { label: "Grand Counsel Hall", url: "/collections/firm_lobby_hero.jpg" },
  { label: "Classical Pillars", url: "/collections/firm_pillars_monument_new.jpg" },
  { label: "Corporate Monument", url: "/collections/corporate_elite_monument.jpg" },
  { label: "Chamber Rotunda", url: "/collections/hero_hall.jpg" },
];

const CATEGORY_PRESETS = [
  "Cover Feature",
  "Institutional Charter",
  "Boardroom Dossier",
  "Counsel Spotlight",
  "Global Briefing",
  "Registry Protocol",
  "Editorial Commentary",
];

const fieldClass =
  "w-full bg-[#050505] border border-white/15 text-white text-xs px-3.5 py-2.5 focus:outline-none focus:border-[#C5A059] placeholder:text-white/35 rounded-[2px] transition-colors";
const labelClass =
  "block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold";

export default function AdminMagazineStudio() {
  const [activeTab, setActiveTab] = useState<"pages" | "cover">("pages");
  const [edition, setEdition] = useState<MagazineEditionMeta>({
    issueLabel: "VOLUME I · ISSUE 01 · 2027 ANNUAL EDITION",
    title: "THE JURIS STANDARD MAGAZINE™",
    coverHeadline: "The New Era of Cross-Border Legal Leadership",
    subtitle: "",
    coverImage: "/collections/firm_lobby_hero.jpg",
    editorNote: "",
    editorName: "Editorial Board · The Juris Standard™",
    externalPdfUrl: "",
    showOnHomepage: true,
  });
  const [pages, setPages] = useState<MagazinePageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingEdition, setSavingEdition] = useState(false);

  const [editing, setEditing] = useState<MagazinePageItem | null>(null);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [savingPage, setSavingPage] = useState(false);

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPageImg, setUploadingPageImg] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const pageImgInputRef = useRef<HTMLInputElement>(null);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const fetchMagazine = async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/magazine");
      const data = await res.json();
      if (data && typeof data === "object") {
        if (data.edition) setEdition(data.edition);
        if (Array.isArray(data.pages)) setPages(data.pages);
      }
    } catch (e) {
      console.error("Failed to fetch magazine store:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMagazine();
  }, []);

  const uploadPublicImage = async (
    file: File | undefined,
    kind: string,
    onUrl: (url: string) => void,
    setBusy: (b: boolean) => void
  ) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast("Error: Image exceeds 10 MB limit.");
      return;
    }
    setBusy(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Session expired. Please log in again.");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      fd.append("scope", "public");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed");
      onUrl(json.file.url);
      showToast("Image uploaded to cloud media!");
    } catch (e: any) {
      showToast("Error: " + (e?.message || "Upload failed"));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdition = async () => {
    setSavingEdition(true);
    try {
      const res = await authFetch("/api/admin/magazine", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ edition }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save edition");
      if (json.store?.edition) setEdition(json.store.edition);
      showToast("Magazine cover & edition settings published live!");
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    } finally {
      setSavingEdition(false);
    }
  };

  const handleSavePage = async () => {
    if (!editing) return;
    if (!editing.heading.trim()) {
      showToast("Error: Page heading is required.");
      return;
    }
    setSavingPage(true);
    try {
      const res = await authFetch("/api/admin/magazine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save page");
      if (json.store?.pages) setPages(json.store.pages);
      setEditing(null);
      showToast("Magazine feature page published live!");
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    } finally {
      setSavingPage(false);
    }
  };

  const handleReorderOrToggle = async (nextPages: MagazinePageItem[], msg: string) => {
    const numbered = nextPages.map((p, idx) => ({ ...p, page_number: idx + 1 }));
    setPages(numbered);
    try {
      const res = await authFetch("/api/admin/magazine", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pages: numbered }),
      });
      if (!res.ok) throw new Error("Failed to update order");
      showToast(msg);
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
      fetchMagazine();
    }
  };

  const handleMovePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    const copy = [...pages];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    handleReorderOrToggle(copy, "Page sequence updated.");
  };

  const handleToggleVisible = (idx: number) => {
    const copy = [...pages];
    copy[idx] = { ...copy[idx], visible: !copy[idx].visible };
    handleReorderOrToggle(
      copy,
      copy[idx].visible ? "Page visible in Magazine." : "Page hidden from Magazine."
    );
  };

  const handleDeletePage = async (id?: string) => {
    if (!id || !confirm("Delete this magazine page permanently?")) return;
    try {
      const res = await authFetch(`/api/admin/magazine?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed");
      if (json.store?.pages) setPages(json.store.pages);
      showToast("Magazine page deleted.");
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Flagship Digital Publication Studio
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            The Juris Standard Magazine™ Manager
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            Everything you write or configure here updates live on <span className="text-[#E3CDA4]">/magazine</span>, the Homepage spotlight, and The Index hub.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/magazine"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C5A059]/40 bg-[#C5A059]/10 hover:bg-[#C5A059]/20 text-[10.5px] uppercase tracking-[0.18em] text-[#E3CDA4] font-semibold rounded-[2px]"
          >
            <span>Open Live Magazine</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={fetchMagazine}
            className="p-2.5 border border-white/15 hover:border-[#C5A059]/45 text-white/70 hover:text-white rounded-[2px] cursor-pointer"
            title="Refresh Magazine Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("pages");
              setEditorMode("write");
              setEditing({
                page_number: pages.length + 1,
                category: "Editorial Feature",
                heading: "",
                subheading: "",
                author: "The Juris Standard Editorial Council",
                pullQuote: "",
                imageUrl: "/collections/firm_lobby_hero.jpg",
                content: "",
                visible: true,
              });
            }}
            className="jf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Feature Page</span>
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-7">
        <button
          type="button"
          onClick={() => setActiveTab("pages")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] text-[10.5px] uppercase tracking-[0.18em] font-semibold border cursor-pointer transition-all ${
            activeTab === "pages"
              ? "bg-[#C5A059]/18 border-[#C5A059]/65 text-white"
              : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>Magazine Pages &amp; Features ({pages.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cover")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] text-[10.5px] uppercase tracking-[0.18em] font-semibold border cursor-pointer transition-all ${
            activeTab === "cover"
              ? "bg-[#C5A059]/18 border-[#C5A059]/65 text-white"
              : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>Cover, Masthead &amp; Homepage Spotlight</span>
        </button>
      </div>

      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
        </div>
      ) : activeTab === "cover" ? (
        /* ── TAB 2: EDITION COVER & MASTHEAD SETTINGS ── */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-[#0a0a0a] border border-white/12 rounded-[3px] p-6 sm:p-8 space-y-5">
            <div className="pb-4 border-b border-white/[0.08]">
              <h2 className="font-serif text-lg text-white">
                Edition Cover &amp; Masthead Configuration
              </h2>
              <p className="text-xs text-white/45 mt-1">
                Controls the Magazine Hero, 3D Cover Folio, Homepage Spotlight, and Index Hub showcase.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Issue / Volume Eyebrow</label>
                <input
                  className={fieldClass}
                  value={edition.issueLabel}
                  onChange={(e) => setEdition({ ...edition, issueLabel: e.target.value })}
                  placeholder="VOLUME I · ISSUE 01 · 2027 ANNUAL EDITION"
                />
              </div>
              <div>
                <label className={labelClass}>Publication Title</label>
                <input
                  className={fieldClass}
                  value={edition.title}
                  onChange={(e) => setEdition({ ...edition, title: e.target.value })}
                  placeholder="THE JURIS STANDARD MAGAZINE™"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Cover Story Headline *</label>
              <input
                className={fieldClass}
                value={edition.coverHeadline}
                onChange={(e) => setEdition({ ...edition, coverHeadline: e.target.value })}
                placeholder="The New Era of Cross-Border Legal Leadership"
              />
            </div>

            <div>
              <label className={labelClass}>Cover Subtitle / Deck</label>
              <textarea
                rows={2}
                className={fieldClass}
                value={edition.subtitle}
                onChange={(e) => setEdition({ ...edition, subtitle: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Editor&apos;s Note / Welcome Letter</label>
                <textarea
                  rows={4}
                  className={fieldClass}
                  value={edition.editorNote}
                  onChange={(e) => setEdition({ ...edition, editorNote: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Editor Sign-Off</label>
                <input
                  className={fieldClass}
                  value={edition.editorName}
                  onChange={(e) => setEdition({ ...edition, editorName: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Optional External PDF URL</label>
                <input
                  className={fieldClass}
                  value={edition.externalPdfUrl}
                  onChange={(e) => setEdition({ ...edition, externalPdfUrl: e.target.value })}
                  placeholder="Leave blank to use built-in Print/Save PDF"
                />
              </div>
            </div>

            {/* Cover Photography Upload + Presets */}
            <div className="pt-2">
              <label className={labelClass}>Cover Photography</label>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  uploadPublicImage(
                    e.target.files?.[0],
                    "magazine_cover",
                    (url) => setEdition((prev) => ({ ...prev, coverImage: url })),
                    setUploadingCover
                  )
                }
              />
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#C5A059]/15 hover:bg-[#C5A059]/25 border border-[#C5A059]/45 text-[#E3CDA4] text-[10px] uppercase tracking-wider font-semibold rounded-[2px] cursor-pointer"
                >
                  {uploadingCover ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="w-3.5 h-3.5" />
                  )}
                  <span>{uploadingCover ? "Uploading..." : "Upload Custom Cover"}</span>
                </button>

                {COVER_PRESETS.map((p) => (
                  <button
                    key={p.url}
                    type="button"
                    onClick={() => setEdition({ ...edition, coverImage: p.url })}
                    className={`px-3 py-2 text-[10px] uppercase tracking-wider rounded-[2px] border cursor-pointer ${
                      edition.coverImage === p.url
                        ? "border-[#C5A059] bg-[#C5A059]/15 text-[#F3EADA]"
                        : "border-white/10 bg-black text-white/55 hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Homepage Toggle */}
            <label className="flex items-center justify-between p-4 bg-[#060606] border border-white/10 rounded-[2px] cursor-pointer">
              <div>
                <span className="text-xs font-medium text-white block">
                  Feature Magazine Spotlight on Homepage
                </span>
                <span className="text-[11px] text-white/45">
                  Displays the current issue cover and headline on the main Homepage.
                </span>
              </div>
              <input
                type="checkbox"
                checked={edition.showOnHomepage}
                onChange={(e) =>
                  setEdition({ ...edition, showOnHomepage: e.target.checked })
                }
                className="w-4 h-4 accent-[#C5A059]"
              />
            </label>

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={handleSaveEdition}
                disabled={savingEdition}
                className="jf-btn-primary inline-flex items-center gap-2 px-7 py-3 text-xs font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
              >
                {savingEdition ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{savingEdition ? "Saving..." : "Publish Cover & Settings"}</span>
              </button>
            </div>
          </div>

          {/* Live Cover Folio Preview */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold mb-3">
              Live 3D Cover Folio Preview
            </span>
            <div className="w-full max-w-[360px] aspect-[3/4.1] rounded-[3px] border border-[#C5A059]/50 bg-[#070605] shadow-[0_28px_70px_rgba(0,0,0,0.95)] relative overflow-hidden flex flex-col justify-between p-7">
              {edition.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={edition.coverImage}
                  alt={edition.coverHeadline}
                  className="absolute inset-0 w-full h-full object-cover opacity-50"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/35 to-black/95" />
              <div className="absolute inset-3 border border-[#C5A059]/40 pointer-events-none" />

              <div className="relative z-10 text-center pt-2 border-b border-[#C5A059]/30 pb-3">
                <span className="block text-[8.5px] uppercase tracking-[0.28em] text-[#E3CDA4]/85 mb-1">
                  {edition.issueLabel}
                </span>
                <h3 className="font-[family-name:var(--font-display-serif)] text-lg tracking-[0.2em] text-white uppercase">
                  The Juris Standard™
                </h3>
              </div>

              <div className="relative z-10 text-left mt-auto pt-8">
                <span className="inline-block px-2 py-0.5 bg-[#C5A059]/20 border border-[#C5A059]/45 text-[8px] uppercase tracking-[0.22em] text-[#E3CDA4] mb-2.5">
                  Annual Review
                </span>
                <h4 className="font-serif text-2xl text-white leading-snug mb-2">
                  {edition.coverHeadline || "Cover Story Headline"}
                </h4>
                <p className="text-[11px] text-white/70 line-clamp-3 font-light leading-relaxed">
                  {edition.subtitle}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── TAB 1: MAGAZINE PAGES & FEATURE SPREADS ── */
        <div>
          {/* Page Editor Drawer/Card */}
          {editing && (
            <div className="mb-8 bg-[#0a0a0a] border border-[#C5A059]/45 rounded-[3px] overflow-hidden shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/[0.08] bg-[#0e0c09]">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold block">
                    {editing.id ? "Edit Magazine Feature" : "Compose New Magazine Feature"}
                  </span>
                  <h2 className="font-serif text-lg text-white">
                    {editing.heading || `Page ${editing.page_number}`}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditorMode("write")}
                    className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] font-semibold rounded-[2px] border cursor-pointer ${
                      editorMode === "write"
                        ? "bg-[#C5A059]/20 border-[#C5A059] text-[#F3EADA]"
                        : "border-white/10 text-white/55"
                    }`}
                  >
                    Compose
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("preview")}
                    className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] font-semibold rounded-[2px] border cursor-pointer ${
                      editorMode === "preview"
                        ? "bg-[#C5A059]/20 border-[#C5A059] text-[#F3EADA]"
                        : "border-white/10 text-white/55"
                    }`}
                  >
                    Live Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="p-1.5 text-white/50 hover:text-white cursor-pointer ml-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {editorMode === "write" ? (
                <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-2">
                    <label className={labelClass}>Page #</label>
                    <input
                      type="number"
                      min={1}
                      className={fieldClass}
                      value={editing.page_number}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          page_number: parseInt(e.target.value, 10) || 1,
                        })
                      }
                    />
                  </div>

                  <div className="md:col-span-4">
                    <label className={labelClass}>Section / Rubric</label>
                    <input
                      list="mag-categories"
                      className={fieldClass}
                      value={editing.category}
                      onChange={(e) =>
                        setEditing({ ...editing, category: e.target.value })
                      }
                      placeholder="e.g. Cover Feature"
                    />
                    <datalist id="mag-categories">
                      {CATEGORY_PRESETS.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  <div className="md:col-span-6">
                    <label className={labelClass}>Author / Editorial Desk</label>
                    <input
                      className={fieldClass}
                      value={editing.author || ""}
                      onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                      placeholder="e.g. The Juris Standard Editorial Council"
                    />
                  </div>

                  <div className="md:col-span-12">
                    <label className={labelClass}>Feature Headline *</label>
                    <input
                      className={fieldClass}
                      value={editing.heading}
                      onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
                      placeholder="THE NEW ERA OF CROSS-BORDER LEGAL EXCELLENCE"
                    />
                  </div>

                  <div className="md:col-span-12">
                    <label className={labelClass}>Subheading / Standfirst</label>
                    <input
                      className={fieldClass}
                      value={editing.subheading || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, subheading: e.target.value })
                      }
                      placeholder="Concise editorial deck introducing this feature..."
                    />
                  </div>

                  <div className="md:col-span-12">
                    <label className={labelClass}>Highlighted Pull Quote (Optional)</label>
                    <input
                      className={fieldClass}
                      value={editing.pullQuote || ""}
                      onChange={(e) =>
                        setEditing({ ...editing, pullQuote: e.target.value })
                      }
                      placeholder="Memorable editorial quote highlighted in bronze-gold..."
                    />
                  </div>

                  <div className="md:col-span-12">
                    <label className={labelClass}>Feature Photography (Optional)</label>
                    <input
                      ref={pageImgInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        uploadPublicImage(
                          e.target.files?.[0],
                          "magazine_feature",
                          (url) =>
                            setEditing((prev) =>
                              prev ? { ...prev, imageUrl: url } : null
                            ),
                          setUploadingPageImg
                        )
                      }
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingPageImg}
                        onClick={() => pageImgInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C5A059]/15 hover:bg-[#C5A059]/25 border border-[#C5A059]/45 text-[#E3CDA4] text-[10px] uppercase tracking-wider font-semibold rounded-[2px] cursor-pointer"
                      >
                        {uploadingPageImg ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5" />
                        )}
                        <span>Upload Image</span>
                      </button>

                      {COVER_PRESETS.map((p) => (
                        <button
                          key={p.url}
                          type="button"
                          onClick={() => setEditing({ ...editing, imageUrl: p.url })}
                          className={`px-3 py-2 text-[10px] uppercase tracking-wider rounded-[2px] border cursor-pointer ${
                            editing.imageUrl === p.url
                              ? "border-[#C5A059] bg-[#C5A059]/15 text-[#F3EADA]"
                              : "border-white/10 bg-black text-white/50 hover:text-white"
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}

                      {editing.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, imageUrl: "" })}
                          className="px-2.5 py-2 text-[10px] uppercase tracking-wider text-red-300 border border-red-500/30 rounded-[2px] cursor-pointer"
                        >
                          Clear Image
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-12">
                    <label className={labelClass}>
                      Editorial Body Copy (Supports **Bold** and Paragraphs) *
                    </label>
                    <textarea
                      rows={10}
                      className={`${fieldClass} leading-relaxed`}
                      value={editing.content}
                      onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                      placeholder="Write your full magazine article or spread content here..."
                    />
                  </div>
                </div>
              ) : (
                /* Live Page Spread Preview */
                <div className="p-8 bg-[#060606] flex justify-center">
                  <div className="w-full max-w-2xl bg-[#f5efe2] text-[#171512] p-8 sm:p-12 rounded-[2px] shadow-2xl">
                    <div className="flex items-center justify-between border-b border-black/15 pb-3 mb-6 text-[10px] uppercase tracking-[0.24em] text-[#6b5627] font-semibold">
                      <span>{editing.category || "Editorial Feature"}</span>
                      <span>PAGE {String(editing.page_number).padStart(2, "0")}</span>
                    </div>
                    <h3 className="font-serif text-2xl text-[#111] mb-2 leading-snug">
                      {editing.heading || "Untitled Feature"}
                    </h3>
                    {editing.subheading && (
                      <p className="font-serif italic text-sm text-[#4a4337] mb-4">
                        {editing.subheading}
                      </p>
                    )}
                    {editing.imageUrl && (
                      <div className="w-full h-44 mb-5 overflow-hidden rounded-[2px] border border-black/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={editing.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {editing.pullQuote && (
                      <blockquote className="my-4 pl-4 border-l-2 border-[#8c6d2c] font-serif italic text-sm text-[#594318]">
                        &ldquo;{editing.pullQuote}&rdquo;
                      </blockquote>
                    )}
                    <div className="text-xs leading-[1.85] text-[#26231e] font-serif whitespace-pre-line">
                      {editing.content}
                    </div>
                  </div>
                </div>
              )}

              <div className="px-6 py-4 border-t border-white/10 bg-[#0d0d0d] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 border border-white/15 text-xs uppercase tracking-widest text-white/65 hover:text-white rounded-[2px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePage}
                  disabled={savingPage}
                  className="jf-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-widest rounded-[2px] cursor-pointer"
                >
                  {savingPage ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{savingPage ? "Publishing..." : "Publish Page Live"}</span>
                </button>
              </div>
            </div>
          )}

          {/* Pages List */}
          <div className="grid gap-3">
            {pages.length === 0 ? (
              <div className="py-16 px-6 text-center border border-white/10 rounded-[3px] bg-[#0a0a0a]">
                <BookOpen className="w-8 h-8 text-[#C5A059]/45 mx-auto mb-3" strokeWidth={1.2} />
                <p className="text-xs text-white/55">
                  No magazine pages published yet. Click &ldquo;Add Feature Page&rdquo; above to compose your first editorial spread.
                </p>
              </div>
            ) : (
              pages.map((page, idx) => (
                <div
                  key={page.id || page.page_number}
                  className={`p-5 bg-[#0a0a0a] border rounded-[3px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    page.visible === false
                      ? "border-white/[0.06] opacity-60"
                      : "border-white/10 hover:border-[#C5A059]/40"
                  }`}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {page.imageUrl ? (
                      <div className="w-16 h-16 rounded-[2px] overflow-hidden border border-[#C5A059]/30 bg-black shrink-0 hidden sm:block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={page.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : null}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#E3CDA4] px-2 py-0.5 bg-[#C5A059]/12 border border-[#C5A059]/30 rounded-[2px]">
                          Page {String(page.page_number).padStart(2, "0")}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                          {page.category || "Editorial Feature"}
                        </span>
                        {page.visible === false && (
                          <span className="text-[9.5px] uppercase tracking-widest text-white/45 px-2 py-0.5 border border-white/10 rounded-[2px]">
                            Hidden
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-serif text-white truncate">
                        {page.heading}
                      </h3>
                      <p className="text-xs text-white/45 line-clamp-2 max-w-2xl font-light mt-0.5">
                        {page.subheading || page.content}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePage(idx, -1)}
                      className="p-2 bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/45 disabled:opacity-30 text-white/65 hover:text-white rounded-[2px] cursor-pointer"
                      title="Move page earlier"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === pages.length - 1}
                      onClick={() => handleMovePage(idx, 1)}
                      className="p-2 bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/45 disabled:opacity-30 text-white/65 hover:text-white rounded-[2px] cursor-pointer"
                      title="Move page later"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVisible(idx)}
                      className="p-2 bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/45 text-white/65 hover:text-white rounded-[2px] cursor-pointer"
                      title={page.visible === false ? "Show page" : "Hide page"}
                    >
                      {page.visible === false ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditorMode("write");
                        setEditing({ ...page });
                      }}
                      className="p-2 bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/45 text-white/70 hover:text-white rounded-[2px] cursor-pointer"
                      title="Edit page"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePage(page.id)}
                      className="p-2 bg-red-500/10 border border-red-500/25 hover:border-red-500/50 text-red-300 rounded-[2px] cursor-pointer"
                      title="Delete page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
