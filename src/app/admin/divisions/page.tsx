"use client";

export const dynamic = "force-dynamic";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { authFetch } from "@/lib/authFetch";
import {
  BandConfig,
  DEFAULT_SITE_CONFIG,
  DivisionSlug,
  fetchSiteConfigClient,
  SiteConfig,
} from "@/lib/siteConfig";
import {
  ArrowUp, ArrowDown, Eye, EyeOff, Save, RotateCcw, ExternalLink,
  Layers, Check, Loader2, Rows3, LayoutGrid, ChevronDown, Sparkles,
} from "lucide-react";

const DIVISION_TABS: { slug: DivisionSlug; short: string }[] = [
  { slug: "law-firms", short: "Law Firm Excellence" },
  { slug: "corporate-elite", short: "Corporate Elite" },
  { slug: "litigation-masters", short: "Litigation Masters" },
  { slug: "women-leaders", short: "Women Leaders" },
  { slug: "future-leaders", short: "Future Leaders" },
  { slug: "legal-innovation", short: "Legal Innovation" },
];

const ORDINALS = ["1st", "2nd", "3rd", "4th", "5th", "6th"];

function DivisionsStudioInner() {
  const searchParams = useSearchParams();
  const initialDiv = (searchParams.get("div") as DivisionSlug) || "law-firms";

  const [activeSlug, setActiveSlug] = useState<DivisionSlug>(
    DIVISION_TABS.some((d) => d.slug === initialDiv) ? initialDiv : "law-firms"
  );
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [expandedBandEdit, setExpandedBandEdit] = useState<string | null>(null);
  const [showHeroEditor, setShowHeroEditor] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const loadConfig = useCallback(async () => {
    setLoading(true);
    const loaded = await fetchSiteConfigClient();
    setConfig(loaded);
    setDirty(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const currentDiv = config.divisions[activeSlug];
  const sortedBands = [...currentDiv.bands].sort((a, b) => a.order - b.order);

  const updateCurrentDivisionBands = (nextBands: BandConfig[]) => {
    const normalized = nextBands.map((b, idx) => ({ ...b, order: idx + 1 }));
    setConfig((prev) => ({
      ...prev,
      divisions: {
        ...prev.divisions,
        [activeSlug]: {
          ...prev.divisions[activeSlug],
          bands: normalized,
        },
      },
    }));
    setDirty(true);
  };

  const moveBand = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sortedBands.length) return;
    const copy = [...sortedBands];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateCurrentDivisionBands(copy);
  };

  const jumpBandToPosition = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const copy = [...sortedBands];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    updateCurrentDivisionBands(copy);
  };

  const patchBand = (bandId: string, patch: Partial<BandConfig>) => {
    const next = sortedBands.map((b) => (b.id === bandId ? { ...b, ...patch } : b));
    updateCurrentDivisionBands(next);
  };

  const handleResetDivision = () => {
    const defDiv = structuredClone(DEFAULT_SITE_CONFIG.divisions[activeSlug]);
    setConfig((prev) => ({
      ...prev,
      divisions: {
        ...prev.divisions,
        [activeSlug]: defDiv,
      },
    }));
    setDirty(true);
    showToast(`Reset ${defDiv.name} layout to factory defaults (click Save to publish).`);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authFetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to save");
      const { config: savedCfg } = await res.json();
      setConfig(savedCfg);
      setDirty(false);
      showToast("Division band order & visibility published live!");
    } catch (e: any) {
      showToast("Error saving: " + (e?.message || String(e)));
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28">
        <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1450px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/55 text-[#E3CDA4] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Index Architecture Control
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Divisions &amp; Category Bands Studio
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light max-w-2xl">
            Choose which category appears 1st, 2nd or 3rd, show or hide any category band, switch between Carousel and Grid view, and customize headings on all 6 division pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={currentDiv.publicPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/15 hover:border-[#C5A059]/50 text-[10.5px] uppercase tracking-[0.18em] text-white/75 hover:text-white rounded-[2px] transition-colors"
          >
            <span>Open Live Page</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
          </a>

          <button
            type="button"
            onClick={handleResetDivision}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/15 hover:border-white/30 text-[10.5px] uppercase tracking-[0.18em] text-white/65 hover:text-white rounded-[2px] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Division</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={`jf-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] ${
              dirty ? "ring-2 ring-[#E3CDA4]/50" : ""
            }`}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? "Publishing..." : dirty ? "Save & Publish Changes *" : "Save Layout"}</span>
          </button>
        </div>
      </div>

      {/* 6 Division Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {DIVISION_TABS.map((tab) => {
          const isAct = activeSlug === tab.slug;
          const d = config.divisions[tab.slug];
          const vis = d.bands.filter((b) => b.visible).length;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => {
                setActiveSlug(tab.slug);
                setExpandedBandEdit(null);
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-[2px] text-[11px] uppercase tracking-[0.16em] font-semibold border transition-all cursor-pointer ${
                isAct
                  ? "bg-gradient-to-r from-[#C5A059]/22 to-[#C5A059]/[0.06] border-[#C5A059]/65 text-white shadow-[0_6px_24px_rgba(197,160,89,0.12)]"
                  : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white hover:border-white/25"
              }`}
            >
              <span>{tab.short}</span>
              <span
                className={`text-[9.5px] px-1.5 py-0.5 rounded-[2px] ${
                  isAct ? "bg-[#C5A059]/30 text-[#F3EADA]" : "bg-white/[0.05] text-white/40"
                }`}
              >
                {vis}/{d.bands.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Division Hero Text Customizer (Collapsible) */}
      <div className="mb-6 bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowHeroEditor(!showHeroEditor)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                {currentDiv.name} — Hero Banner Copy
              </p>
              <p className="text-[11px] text-white/40 mt-0.5 truncate max-w-xl">
                {currentDiv.heroEyebrow} · {currentDiv.heroSubtitle}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-white/50 transition-transform ${
              showHeroEditor ? "rotate-180" : ""
            }`}
          />
        </button>

        {showHeroEditor && (
          <div className="px-6 pb-6 pt-2 border-t border-white/[0.06] grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold">
                Hero Eyebrow Label
              </label>
              <input
                type="text"
                value={currentDiv.heroEyebrow}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    divisions: {
                      ...prev.divisions,
                      [activeSlug]: { ...prev.divisions[activeSlug], heroEyebrow: e.target.value },
                    },
                  }));
                  setDirty(true);
                }}
                className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold">
                Homepage Card Tagline
              </label>
              <input
                type="text"
                value={currentDiv.homepageSubtitle}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    divisions: {
                      ...prev.divisions,
                      [activeSlug]: {
                        ...prev.divisions[activeSlug],
                        homepageSubtitle: e.target.value,
                      },
                    },
                  }));
                  setDirty(true);
                }}
                className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold">
                Hero Editorial Description
              </label>
              <textarea
                rows={2}
                value={currentDiv.heroSubtitle}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    divisions: {
                      ...prev.divisions,
                      [activeSlug]: { ...prev.divisions[activeSlug], heroSubtitle: e.target.value },
                    },
                  }));
                  setDirty(true);
                }}
                className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none resize-y"
              />
            </div>
          </div>
        )}
      </div>

      {/* Category Bands Reorder & Visibility Studio */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] bg-[#0c0c0c] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 text-[#C5A059]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-white">
              Category Bands Display Order &amp; Visibility ({currentDiv.name})
            </h2>
          </div>
          <span className="text-[11px] text-white/45">
            Top band appears <strong className="text-[#E3CDA4]">1st</strong> on the public page
          </span>
        </div>

        <div className="divide-y divide-white/[0.08]">
          {sortedBands.map((band, idx) => {
            const isEditing = expandedBandEdit === band.id;
            return (
              <div
                key={band.id}
                className={`p-5 md:p-6 transition-colors ${
                  band.visible ? "bg-[#090909]" : "bg-[#050505]/70 opacity-65"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left: Position Badge + Up/Down + Band Info */}
                  <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                    {/* Up / Down Stack */}
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveBand(idx, -1)}
                        title="Move category up"
                        className="p-1.5 rounded-[2px] bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/50 text-white/70 hover:text-[#E3CDA4] disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedBands.length - 1}
                        onClick={() => moveBand(idx, 1)}
                        title="Move category down"
                        className="p-1.5 rounded-[2px] bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/50 text-white/70 hover:text-[#E3CDA4] disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Direct Position Selector (1st / 2nd / 3rd...) */}
                    <div className="flex flex-col shrink-0">
                      <span className="text-[9px] uppercase tracking-[0.2em] text-white/35 mb-1">
                        Position
                      </span>
                      <select
                        value={idx}
                        onChange={(e) => jumpBandToPosition(idx, Number(e.target.value))}
                        className="bg-[#111] border border-[#C5A059]/40 text-[#E3CDA4] text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-[2px] focus:outline-none focus:border-[#C5A059] cursor-pointer"
                      >
                        {sortedBands.map((_, pIdx) => (
                          <option key={pIdx} value={pIdx}>
                            {ORDINALS[pIdx] || `#${pIdx + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Title & Metadata */}
                    <div className="min-w-0 flex-1 pl-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C5A059]">
                          {band.tag}
                        </span>
                        {!band.visible && (
                          <span className="px-2 py-0.5 text-[9.5px] uppercase tracking-widest bg-red-500/15 text-red-300 border border-red-500/30 rounded-[2px]">
                            Hidden on Website
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-lg md:text-xl text-white truncate">
                        {band.title}
                      </h3>
                      <p className="text-xs text-white/45 truncate mt-0.5">{band.subtitle}</p>
                    </div>
                  </div>

                  {/* Right Controls: Default View + Edit Labels + Show/Hide Toggle */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {/* Default View Mode */}
                    <div className="inline-flex rounded-[2px] border border-white/10 overflow-hidden bg-[#050505]">
                      <button
                        type="button"
                        onClick={() => patchBand(band.id, { defaultView: "carousel" })}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-[10px] uppercase tracking-[0.15em] cursor-pointer transition-colors ${
                          band.defaultView === "carousel"
                            ? "bg-[#C5A059]/20 text-[#E3CDA4] font-semibold"
                            : "text-white/45 hover:text-white"
                        }`}
                        title="Default to horizontal scrolling carousel"
                      >
                        <Rows3 className="w-3.5 h-3.5" />
                        <span>Carousel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => patchBand(band.id, { defaultView: "grid" })}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-[10px] uppercase tracking-[0.15em] border-l border-white/10 cursor-pointer transition-colors ${
                          band.defaultView === "grid"
                            ? "bg-[#C5A059]/20 text-[#E3CDA4] font-semibold"
                            : "text-white/45 hover:text-white"
                        }`}
                        title="Default to expanded multi-column grid"
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>Grid</span>
                      </button>
                    </div>

                    {/* Customize Text Button */}
                    <button
                      type="button"
                      onClick={() => setExpandedBandEdit(isEditing ? null : band.id)}
                      className="px-3.5 py-2 border border-white/12 hover:border-[#C5A059]/45 text-[10px] uppercase tracking-[0.16em] text-white/70 hover:text-white rounded-[2px] transition-colors cursor-pointer"
                    >
                      {isEditing ? "Close Text" : "Edit Text"}
                    </button>

                    {/* Show / Hide Button */}
                    <button
                      type="button"
                      onClick={() => patchBand(band.id, { visible: !band.visible })}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-[10.5px] font-semibold uppercase tracking-[0.16em] border transition-all cursor-pointer ${
                        band.visible
                          ? "bg-emerald-500/12 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/20"
                          : "bg-white/[0.04] border-white/15 text-white/55 hover:text-white hover:border-white/30"
                      }`}
                    >
                      {band.visible ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Shown</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expandable Heading / Subtitle Editor */}
                {isEditing && (
                  <div className="mt-5 pt-5 border-t border-white/[0.07] grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                        Public Band Heading
                      </label>
                      <input
                        type="text"
                        value={band.title}
                        onChange={(e) => patchBand(band.id, { title: e.target.value })}
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                        Eyebrow Tag Above Heading
                      </label>
                      <input
                        type="text"
                        value={band.tag}
                        onChange={(e) => patchBand(band.id, { tag: e.target.value })}
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                        Filter Tab Short Name
                      </label>
                      <input
                        type="text"
                        value={band.shortLabel}
                        onChange={(e) => patchBand(band.id, { shortLabel: e.target.value })}
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                        Band Subtitle / Description
                      </label>
                      <input
                        type="text"
                        value={band.subtitle}
                        onChange={(e) => patchBand(band.id, { subtitle: e.target.value })}
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminDivisionsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-28">
          <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
        </div>
      }
    >
      <DivisionsStudioInner />
    </Suspense>
  );
}
