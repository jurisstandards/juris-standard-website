"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Search, ArrowRight, MapPin, Award, Globe, Building2,
  ShieldCheck, Share2, FileText, Code2, QrCode, Briefcase,
  Landmark, X, Check, LayoutGrid, Rows3, Sparkles
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCountryStore } from "@/lib/countryStore";
import { supabase } from "@/lib/supabase";
import ScrollRow from "@/components/ui/ScrollRow";
import { DEFAULT_SITE_CONFIG, fetchSiteConfigClient, DivisionLayoutConfig } from "@/lib/siteConfig";

interface FirmRecord {
  id: string;
  name: string;
  originalName: string;
  type: string;
  loc: string;
  badge: string;
  logoType: string;
  tier: string;
  year: string;
  jurisdiction: string;
  practiceAreas: string[];
  firmSize: string;
  recognitionId: string;
  logoUrl?: string;
  photoUrl?: string;
}

const TIER_META = [
  {
    tier: "01",
    key: "principal",
    title: "Principal Record",
    tag: "TIER I · LAW FIRM EXCELLENCE™",
    subtitle: "Preeminent institutions defining national and cross-border legal standards.",
  },
  {
    tier: "02",
    key: "distinguished",
    title: "Distinguished Law Firms",
    tag: "TIER II · DISTINGUISHED RECORD™",
    subtitle: "Leading practices recognised for sustained capability and client impact.",
  },
  {
    tier: "03",
    key: "rising",
    title: "Rising Law Firms",
    tag: "TIER III · NEXT GENERATION™",
    subtitle: "High-momentum specialist and emerging firms shaping modern legal counsel.",
  },
];

export default function LawFirmExcellenceTerminal() {
  const containerClasses = "w-full max-w-[1680px] mx-auto px-6 md:px-12 lg:px-20 xl:px-24";
  const router = useRouter();
  const { selectedCountry } = useCountryStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [practiceArea, setPracticeArea] = useState("");
  const [location, setLocation] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [firmSize, setFirmSize] = useState("");
  const [expandedBands, setExpandedBands] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const directoryRef = useRef<HTMLDivElement>(null);

  const [allFirms, setAllFirms] = useState<FirmRecord[]>([]);
  const [divConfig, setDivConfig] = useState<DivisionLayoutConfig>(
    DEFAULT_SITE_CONFIG.divisions["law-firms"]
  );
  const [loading, setLoading] = useState(true);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3200);
  };

  const scrollToDirectory = () => {
    directoryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleReset = () => {
    setSearchQuery("");
    setPracticeArea("");
    setLocation("");
    setSelectedTier("all");
    setFirmSize("");
  };

  useEffect(() => {
    let active = true;

    async function fetchRecords() {
      try {
        const [cfg, supaRes] = await Promise.all([
          fetchSiteConfigClient(),
          supabase
            .from("juris_records")
            .select("*")
            .ilike("division", "Law Firm Excellence%")
            .order("sort_order", { ascending: true, nullsFirst: false }),
        ]);

        if (active && cfg?.divisions?.["law-firms"]) {
          const dc = cfg.divisions["law-firms"];
          setDivConfig(dc);
          const initialExpanded: Record<string, boolean> = {};
          dc.bands.forEach((b) => {
            if (b.defaultView === "grid") initialExpanded[b.id] = true;
          });
          setExpandedBands((prev) => ({ ...initialExpanded, ...prev }));
        }

        const { data, error } = supaRes;

        let rows: any[] = [];
        if (!error && Array.isArray(data)) {
          rows = data;
        } else {
          // Fallback: API endpoint with safe array validation
          const res = await fetch("/api/admin/records");
          if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json)) rows = json;
          }
        }

        const relevant = rows.filter(
          (d: any) =>
            d.status === "active" &&
            d.is_visible !== false &&
            typeof d.division === "string" &&
            d.division.startsWith("Law Firm Excellence")
        );

        const mapped: FirmRecord[] = relevant.map((f: any) => ({
          id: f.id,
          name: (f.name || "").replace(" ", "\n"),
          originalName: f.name || "",
          type: f.firmInfo?.description || f.type || "Advocates & Solicitors",
          loc: f.location || "",
          badge: f.badge || `RECOGNISED · ${f.year || "2027"}`,
          logoType: f.logoType || "text",
          tier: f.tier || "01",
          year: String(f.year || "2027"),
          jurisdiction: f.jurisdiction || "India",
          practiceAreas: Array.isArray(f.practiceAreas) ? f.practiceAreas : [],
          firmSize: f.firmInfo?.size || "",
          recognitionId: f.recognitionId || "",
          logoUrl: f.firmInfo?.logo_url || f.firmInfo?.photo_url || "",
          photoUrl: f.firmInfo?.photo_url || "",
        }));

        if (active) setAllFirms(mapped);
      } catch (e) {
        console.error("Error loading law firms:", e);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchRecords();
    return () => {
      active = false;
    };
  }, []);

  const hasActiveFilters = Boolean(
    searchQuery || practiceArea || location || firmSize || selectedTier !== "all"
  );

  const filteredFirms = useMemo(() => {
    return allFirms.filter((firm) => {
      if (selectedCountry !== "Global" && firm.jurisdiction !== selectedCountry) return false;
      if (selectedTier !== "all" && firm.tier !== selectedTier) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hit =
          firm.originalName.toLowerCase().includes(q) ||
          firm.type.toLowerCase().includes(q) ||
          firm.loc.toLowerCase().includes(q) ||
          firm.id.toLowerCase().includes(q) ||
          firm.recognitionId.toLowerCase().includes(q) ||
          firm.practiceAreas.some((p) => p.toLowerCase().includes(q));
        if (!hit) return false;
      }

      if (location) {
        const l = location.toLowerCase();
        if (l === "other cities") {
          const major = ["mumbai", "new delhi", "delhi", "bengaluru", "bangalore", "hyderabad", "chennai", "kolkata", "pune"];
          if (major.some((m) => firm.loc.toLowerCase().includes(m))) return false;
        } else if (!firm.loc.toLowerCase().includes(l)) {
          return false;
        }
      }

      if (practiceArea) {
        const pa = practiceArea.toLowerCase();
        const hit =
          firm.practiceAreas.some((p) => p.toLowerCase().includes(pa)) ||
          firm.type.toLowerCase().includes(pa);
        if (!hit) return false;
      }

      if (firmSize) {
        const fs = firmSize.toLowerCase();
        const hit =
          firm.firmSize.toLowerCase().includes(fs) ||
          firm.type.toLowerCase().includes(fs);
        if (!hit) return false;
      }

      return true;
    });
  }, [allFirms, selectedCountry, selectedTier, searchQuery, location, practiceArea, firmSize]);

  const availableLocations = useMemo(() => {
    const locs = new Set<string>();
    allFirms.forEach((f) => {
      if (f.loc) locs.add(f.loc);
    });
    return Array.from(locs).slice(0, 6);
  }, [allFirms]);

  const orderedVisibleBandsMeta = useMemo(() => {
    return [...divConfig.bands]
      .filter((b) => b.visible !== false)
      .sort((a, b) => a.order - b.order);
  }, [divConfig]);

  const visibleBands = useMemo(() => {
    return orderedVisibleBandsMeta
      .filter((m) => selectedTier === "all" || selectedTier === (m.matchTier || m.id))
      .map((meta) => ({
        key: meta.id,
        tier: meta.matchTier || "01",
        title: meta.title,
        shortLabel: meta.shortLabel || meta.title,
        tag: meta.tag,
        subtitle: meta.subtitle,
        firms: filteredFirms.filter((f) => f.tier === (meta.matchTier || "01")),
      }));
  }, [orderedVisibleBandsMeta, filteredFirms, selectedTier]);

  const toggleBandExpanded = (tierKey: string) => {
    setExpandedBands((prev) => ({ ...prev, [tierKey]: !prev[tierKey] }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040404] text-[#FFFFF0] flex flex-col items-center justify-center font-sans">
        <div className="w-9 h-9 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-[11px] uppercase tracking-[0.28em] text-[#C5A059]/80">
          Loading Official Directory
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#040404] selection:bg-[#C5A059]/30 flex flex-col font-sans text-[#FFFFF0] overflow-x-hidden">
      <Navbar />

      {/* Subtle floating toast feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08]/95 backdrop-blur-xl border border-[#C5A059]/50 text-[#E3CDA4] text-xs tracking-wide rounded-[2px] shadow-[0_12px_40px_rgba(0,0,0,0.8)]">
          <Check className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL LUXURY HERO SECTION
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[90vh] flex flex-col justify-between bg-[#030303] overflow-hidden pt-28 md:pt-32 pb-10 border-b border-[#C5A059]/20">
        {/* Bespoke Architectural Sanctuary Backdrop (Zero visual clutter) */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          {/* Subtle vertical classical colonnade fluting */}
          <div
            className="absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(197,160,89,0.06) 0px, rgba(197,160,89,0.06) 1px, transparent 1px, transparent 110px)",
              maskImage:
                "radial-gradient(ellipse 80% 75% at 55% 45%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 85%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 80% 75% at 55% 45%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 85%)",
            }}
          />
          {/* Right stage warm champagne-gold spotlight */}
          <div className="absolute top-1/2 right-[4%] -translate-y-1/2 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.16)_0%,rgba(197,160,89,0.04)_42%,transparent_72%)]" />
          {/* Left subtle ambient glow behind display heading */}
          <div className="absolute top-[30%] left-[-8%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.07)_0%,transparent_70%)]" />
          {/* Top & bottom obsidian vignettes */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#030303] via-[#030303]/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#040404] via-[#040404]/80 to-transparent" />
        </div>

        <div className={`${containerClasses} relative z-10 flex-1 flex flex-col justify-center`}>
          {/* Main 12-Column Split: Editorial Authority (Left) + 3D Crystal Sculpture Vitrine (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center py-4 md:py-6">
            {/* ── LEFT COLUMN (7 Cols): Classical Editorial Typography & Console ── */}
            <div className="lg:col-span-7 flex flex-col">
              {/* Division Breadcrumb & Live Counter Strip */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                  Division 01 / 06
                </span>
                <span className="hidden sm:inline-block w-5 h-[1px] bg-[#C5A059]/45" />
                <span className="text-[10.5px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold">
                  {divConfig.heroEyebrow}
                </span>
              </div>

              {/* Monumental Classical Roman Serif Title */}
              <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl xl:text-[4.35rem] font-medium leading-[1.06] tracking-[0.06em] uppercase mb-3">
                <span className="text-[#FFFFF0] block mb-1 drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)]">
                  Law Firm
                </span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049] inline-block drop-shadow-[0_8px_30px_rgba(197,160,89,0.18)]">
                  Excellence
                  <sup className="text-[0.32em] align-super ml-1.5 text-[#C5A059] font-sans font-semibold tracking-normal">
                    ™
                  </sup>
                </span>
              </h1>

              {/* Subtle Editorial Epigraph */}
              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/85 tracking-wide mb-5">
                Institutional capability, verified standing &amp; enduring legal leadership.
              </p>

              {/* Framed Editorial Lead Copy */}
              <div className="border-l-2 border-[#C5A059]/45 pl-5 mb-8 max-w-xl">
                <p className="text-neutral-300/90 text-sm md:text-[14.5px] leading-[1.78] font-light tracking-wide">
                  {divConfig.heroSubtitle}
                </p>
              </div>

              {/* Primary + Secondary CTAs & Methodology Link */}
              <div className="flex flex-wrap items-center gap-4 mb-9">
                <Link
                  href="/enter-the-index"
                  className="jf-btn-primary group inline-flex items-center justify-center gap-3 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                >
                  <span>Apply for Recognition</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <button
                  type="button"
                  onClick={scrollToDirectory}
                  className="jf-btn-outline inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
                >
                  <span>Explore Directory</span>
                </button>

                <Link
                  href="/methodology"
                  className="group inline-flex items-center gap-2 px-2 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/60 hover:text-[#E3CDA4] transition-colors"
                >
                  <span>Methodology</span>
                  <ArrowRight className="w-3 h-3 text-[#C5A059] group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              {/* Architectural 3-Pillar Institutional Console Strip */}
              <div className="w-full max-w-2xl relative rounded-[2px] bg-gradient-to-b from-[#11100c]/95 via-[#0a0907]/95 to-[#060605]/95 backdrop-blur-2xl border border-[#C5A059]/22 shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#E3CDA4]/55 to-transparent pointer-events-none" />
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07]">
                  {[
                    {
                      icon: Landmark,
                      code: "01 · REGISTRY",
                      title: `${allFirms.length} Institutions`,
                      sub: "Verified Active Records",
                    },
                    {
                      icon: ShieldCheck,
                      code: "02 · GOVERNANCE",
                      title: "Merit-Only",
                      sub: "Independent Council Review",
                    },
                    {
                      icon: Globe,
                      code: "03 · REACH",
                      title: "150+ Countries",
                      sub: "Global Legal Benchmark",
                    },
                  ].map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#C5A059]/[0.04] transition-colors"
                    >
                      <div className="w-8 h-8 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                        <item.icon className="w-3.5 h-3.5 text-[#E3CDA4]" strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[9px] uppercase tracking-[0.2em] text-[#C5A059]/80 font-semibold">
                          {item.code}
                        </span>
                        <span className="block text-xs font-semibold text-white tracking-wide truncate">
                          {item.title}
                        </span>
                        <span className="block text-[10px] text-white/40 truncate">
                          {item.sub}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN (5 Cols): Museum Vitrine 3D Crystal Sculpture ── */}
            <div className="lg:col-span-5 flex items-center justify-center relative">
              {/* Outer Concentric Seal Rings */}
              <div className="hidden sm:block absolute w-[420px] h-[420px] xl:w-[460px] xl:h-[460px] rounded-full border border-[#C5A059]/10 pointer-events-none" />
              <div className="hidden sm:block absolute w-[350px] h-[350px] xl:w-[390px] xl:h-[390px] rounded-full border border-dashed border-[#C5A059]/15 pointer-events-none" />

              {/* Framed Luxury Vitrine Card */}
              <div className="group relative w-full max-w-[410px] rounded-[4px] bg-gradient-to-b from-[#110e09]/90 via-[#060605]/95 to-[#020202]/98 border border-[#C5A059]/30 hover:border-[#C5A059]/60 transition-all duration-700 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_55px_rgba(197,160,89,0.10),inset_0_1px_0_rgba(255,255,255,0.07)] p-6 sm:p-7 overflow-hidden">
                {/* Top Metallic Specular Highlight */}
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/70 to-transparent" />

                {/* 4 Delicate Architectural Corner Brackets */}
                <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#E3CDA4]/60 pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#E3CDA4]/60 pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#E3CDA4]/60 pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#E3CDA4]/60 pointer-events-none" />

                {/* Warm Radial Spotlight Behind Crystal Trophy */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(212,175,55,0.20)_0%,rgba(197,160,89,0.04)_48%,transparent_72%)] pointer-events-none" />

                {/* Vitrine Top Header */}
                <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/[0.07]">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#C5A059]">
                    Official Insignia · 01
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.2em] text-[#E3CDA4]/85">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                    2027 Edition
                  </span>
                </div>

                {/* 3D Crystal & 24k Gold Sculpture */}
                <div className="relative z-10 h-[250px] sm:h-[280px] flex items-center justify-center my-2 mix-blend-lighten">
                  <img
                    src="/images/trophy_law_firm.jpg?v=2"
                    alt="Law Firm Excellence Crystal Trophy"
                    className="w-[88%] h-[88%] object-contain drop-shadow-[0_25px_40px_rgba(0,0,0,0.95)] group-hover:scale-105 transition-transform duration-700 ease-out"
                    style={{
                      filter: "contrast(1.08) brightness(1.05) saturate(1.08)",
                      maskImage:
                        "radial-gradient(ellipse at center, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 96%)",
                      WebkitMaskImage:
                        "radial-gradient(ellipse at center, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 96%)",
                    }}
                  />
                </div>

                {/* Vitrine Base Plaque with Quick-Jump Tier Pills */}
                <div className="relative z-10 pt-3.5 border-t border-white/[0.08] text-center">
                  <p className="font-[family-name:var(--font-editorial-serif)] italic text-sm text-[#E3CDA4]/85 mb-2.5">
                    &ldquo;Architectural Pillars of Institutional Law&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {orderedVisibleBandsMeta.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedTier(b.matchTier || b.id);
                          scrollToDirectory();
                        }}
                        className="px-2.5 py-1 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/18 border border-white/10 hover:border-[#C5A059]/50 text-[9px] uppercase tracking-[0.16em] text-white/65 hover:text-[#F3EADA] transition-all cursor-pointer"
                      >
                        {["I", "II", "III", "IV"][i] || `#${i + 1}`} · {b.shortLabel || b.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── STREAMLINED COMMAND SEARCH CONSOLE (Bottom Bridge) ── */}
          <div className="w-full mt-6 relative z-10">
            <div className="w-full bg-[#090806]/95 backdrop-blur-2xl border border-[#C5A059]/28 hover:border-[#C5A059]/50 transition-colors rounded-[2px] flex flex-col md:flex-row items-stretch shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden">
              <div className="hidden md:block w-[3px] self-stretch bg-gradient-to-b from-[#E3CDA4] via-[#C5A059] to-[#7a6030]" />

              <div className="flex-1 flex items-center gap-3.5 px-5 md:px-6 py-3.5">
                <Search className="w-4 h-4 text-[#C5A059] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && scrollToDirectory()}
                  placeholder="Search recognised law firms by name, city, practice area or Record ID..."
                  className="w-full bg-transparent border-none text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none tracking-wide font-light"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="p-1 text-white/40 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Active Jurisdiction Indicator */}
              <div className="hidden lg:flex items-center gap-2 px-5 border-l border-white/[0.07] text-[10.5px] uppercase tracking-[0.18em] text-white/50">
                <Globe className="w-3.5 h-3.5 text-[#C5A059]/80" />
                <span>Scope:</span>
                <strong className="text-[#E3CDA4] font-semibold">{selectedCountry}</strong>
              </div>

              <div className="border-t md:border-t-0 md:border-l border-white/[0.08] flex items-stretch">
                <button
                  type="button"
                  onClick={scrollToDirectory}
                  className="w-full md:w-auto px-7 py-3.5 bg-[#C5A059]/14 hover:bg-[#C5A059] text-[#E3CDA4] hover:text-[#050505] text-[10.5px] font-bold uppercase tracking-[0.22em] transition-all duration-300 whitespace-nowrap flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Search Index</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. INTERACTIVE DIRECTORY & TIER CONTROLS
      ════════════════════════════════════════════════════════════════ */}
      <section ref={directoryRef} id="directory" className="w-full bg-[#040404] relative z-10">
        {/* Sleek Filter & Tier Navigation Strip */}
        <div className="border-b border-white/[0.07] bg-[#070707]/90 backdrop-blur-md">
          <div className={`${containerClasses} py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
            {/* Tier Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: "All Records", count: orderedVisibleBandsMeta.reduce((acc, m) => acc + allFirms.filter((f) => f.tier === (m.matchTier || "01")).length, 0) },
                ...orderedVisibleBandsMeta.map((m) => ({
                  id: m.matchTier || m.id,
                  label: m.shortLabel || m.title,
                  count: allFirms.filter((f) => f.tier === (m.matchTier || "01")).length,
                })),
              ].map((tab) => {
                const active = selectedTier === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedTier(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-[11px] uppercase tracking-[0.16em] font-semibold transition-all cursor-pointer border ${
                      active
                        ? "bg-[#C5A059]/15 border-[#C5A059]/60 text-[#E3CDA4]"
                        : "bg-white/[0.02] border-white/[0.07] text-white/55 hover:text-white hover:border-white/20"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-[2px] ${
                        active ? "bg-[#C5A059]/25 text-[#F3EADA]" : "bg-white/[0.05] text-white/40"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: City quick pills + Active filter reset */}
            <div className="flex flex-wrap items-center gap-2">
              {availableLocations.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A059]/70 mr-1" />
                  {availableLocations.map((city) => {
                    const active = location.toLowerCase() === city.toLowerCase();
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setLocation(active ? "" : city)}
                        className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] rounded-[2px] border transition-all cursor-pointer ${
                          active
                            ? "border-[#C5A059]/60 bg-[#C5A059]/15 text-[#E3CDA4]"
                            : "border-white/[0.07] text-white/50 hover:text-white/85 hover:border-white/20"
                        }`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#F3EADA] border border-[#C5A059]/30 hover:border-[#C5A059]/60 rounded-[2px] transition-colors cursor-pointer ml-1"
                >
                  <X className="w-3 h-3" /> Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Active filter summary chips if practiceArea or firmSize selected */}
          {(practiceArea || firmSize || selectedCountry !== "Global") && (
            <div className={`${containerClasses} pb-3 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/60`}>
              <span className="text-white/35 mr-1">Active:</span>
              {selectedCountry !== "Global" && (
                <span className="px-2.5 py-1 bg-white/[0.04] border border-white/10 rounded-[2px] text-[#E3CDA4]">
                  Jurisdiction: {selectedCountry}
                </span>
              )}
              {practiceArea && (
                <button
                  type="button"
                  onClick={() => setPracticeArea("")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#C5A059]/10 border border-[#C5A059]/30 rounded-[2px] text-[#E3CDA4] hover:bg-[#C5A059]/20 cursor-pointer"
                >
                  Practice: {practiceArea} <X className="w-3 h-3" />
                </button>
              )}
              {firmSize && (
                <button
                  type="button"
                  onClick={() => setFirmSize("")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#C5A059]/10 border border-[#C5A059]/30 rounded-[2px] text-[#E3CDA4] hover:bg-[#C5A059]/20 cursor-pointer"
                >
                  Size: {firmSize} <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Recognised Firms Bands */}
        <div className="flex flex-col w-full">
          {visibleBands.map((band) => {
            const isExpanded = !!expandedBands[band.key];
            return (
              <div
                key={band.key}
                className="w-full border-b border-white/[0.06] last:border-b-0 relative"
              >
                <div className={`${containerClasses} py-10 md:py-12 flex flex-col gap-6`}>
                  {/* Band Header */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
                    <div className="flex items-start gap-4">
                      <div className="w-[3px] h-11 bg-gradient-to-b from-[#E3CDA4] via-[#C5A059] to-[#6E5528] rounded-full shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C5A059]/85">
                          {band.tag}
                        </span>
                        <div className="flex items-baseline gap-3">
                          <h2 className="font-serif text-2xl md:text-[1.85rem] text-white font-normal tracking-wide leading-tight">
                            {band.title}
                          </h2>
                          <span className="text-xs text-white/35 font-light">
                            ({band.firms.length})
                          </span>
                        </div>
                        <p className="text-xs text-white/45 font-light max-w-xl">
                          {band.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Right: Tier Standard pill + Carousel/Grid Toggle */}
                    <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
                      <div className="hidden xl:flex items-center gap-2 px-3.5 py-2 border border-[#C5A059]/20 bg-[#C5A059]/[0.03] rounded-[2px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059]/80 font-medium">
                          The Global Gold Standard
                        </span>
                      </div>
                      {band.firms.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleBandExpanded(band.key)}
                          className="inline-flex items-center gap-2 px-4 py-2 border border-[#C5A059]/30 hover:border-[#C5A059] bg-transparent hover:bg-[#C5A059]/10 text-[#E3CDA4] text-[10px] font-semibold uppercase tracking-[0.18em] rounded-[2px] transition-all cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              <Rows3 className="w-3.5 h-3.5" />
                              <span>Carousel View</span>
                            </>
                          ) : (
                            <>
                              <LayoutGrid className="w-3.5 h-3.5" />
                              <span>View All ({band.firms.length})</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Firm Cards: Carousel OR Expanded Responsive Grid */}
                  {band.firms.length === 0 ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-10 px-6 bg-[#080808] border border-white/[0.06] rounded-[3px]">
                      <p className="text-sm text-white/45 font-light">
                        No recognised firms in <span className="text-white/80">{band.title}</span> match your current filters.
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="px-4 py-2 border border-[#C5A059]/40 text-[#C5A059] text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-[#C5A059]/10 rounded-[2px] transition-colors cursor-pointer"
                        >
                          Reset All Filters
                        </button>
                      )}
                    </div>
                  ) : isExpanded ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {band.firms.map((firm) => (
                        <FirmDirectoryCard
                          key={firm.id}
                          firm={firm}
                          tierNum={band.tier}
                          fullWidth
                          onOpen={() => router.push(`/juris-index/law-firms/${firm.id}`)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="relative">
                      <ScrollRow trackClassName="flex items-stretch gap-4 min-w-max pr-10">
                        {band.firms.map((firm) => (
                          <FirmDirectoryCard
                            key={firm.id}
                            firm={firm}
                            tierNum={band.tier}
                            onOpen={() => router.push(`/juris-index/law-firms/${firm.id}`)}
                          />
                        ))}
                      </ScrollRow>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          3. INSTITUTIONAL INDEX EXPLORATION & CREDENTIALS PANEL
      ════════════════════════════════════════════════════════════════ */}
      <section className={`${containerClasses} py-16 md:py-20`}>
        <div className="w-full border border-[#C5A059]/25 rounded-[3px] relative bg-gradient-to-b from-[#0a0a0a] to-[#050505] flex flex-col shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Top hairline highlight */}
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#C5A059]/60 to-transparent" />

          {/* ROW 1: EXPLORE THE COMPLETE INDEX (Interactive Filters) */}
          <div className="p-8 md:p-10 lg:p-12 border-b border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-white/[0.06]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1">
                  Index Taxonomy
                </span>
                <h2 className="font-serif text-xl md:text-2xl tracking-wide text-white font-normal">
                  Explore the Complete Index
                </h2>
              </div>

              <Link
                href="/juris-index"
                className="jf-btn-outline inline-flex items-center gap-3 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] rounded-[2px] self-start sm:self-auto"
              >
                <span>All Divisions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0">
              {/* By Practice Area */}
              <div className="flex flex-col lg:pr-8 lg:border-r border-white/[0.07]">
                <div className="flex items-center gap-2.5 text-[#C5A059] text-[11px] font-bold uppercase tracking-[0.2em] mb-5">
                  <Briefcase className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                  <span>By Practice Area</span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                  {[
                    "Corporate & M&A",
                    "Banking & Finance",
                    "Dispute Resolution",
                    "Tax",
                    "Real Estate",
                    "Employment",
                    "IP & TMT",
                    "Restructuring",
                  ].map((item) => {
                    const active = practiceArea === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setPracticeArea(active ? "" : item);
                          scrollToDirectory();
                        }}
                        className={`text-left text-xs transition-colors cursor-pointer ${
                          active ? "text-[#E3CDA4] font-medium underline underline-offset-4 decoration-[#C5A059]" : "text-white/55 hover:text-[#C5A059]"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* By Location */}
              <div className="flex flex-col lg:px-8 lg:border-r border-white/[0.07]">
                <div className="flex items-center gap-2.5 text-[#C5A059] text-[11px] font-bold uppercase tracking-[0.2em] mb-5">
                  <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                  <span>By Location</span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                  {[
                    "Mumbai",
                    "New Delhi",
                    "Bengaluru",
                    "Hyderabad",
                    "Chennai",
                    "Kolkata",
                    "Pune",
                    "Other Cities",
                  ].map((city) => {
                    const active = location === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setLocation(active ? "" : city);
                          scrollToDirectory();
                        }}
                        className={`text-left text-xs transition-colors cursor-pointer ${
                          active ? "text-[#E3CDA4] font-medium underline underline-offset-4 decoration-[#C5A059]" : "text-white/55 hover:text-[#C5A059]"
                        }`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* By Firm Size */}
              <div className="flex flex-col lg:px-8 lg:border-r border-white/[0.07]">
                <div className="flex items-center gap-2.5 text-[#C5A059] text-[11px] font-bold uppercase tracking-[0.2em] mb-5">
                  <Building2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                  <span>By Firm Structure</span>
                </div>
                <div className="flex flex-col gap-3">
                  {["Full Service", "Specialist", "Boutique", "Mid Size"].map((size) => {
                    const active = firmSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setFirmSize(active ? "" : size);
                          scrollToDirectory();
                        }}
                        className={`text-left text-xs transition-colors cursor-pointer ${
                          active ? "text-[#E3CDA4] font-medium underline underline-offset-4 decoration-[#C5A059]" : "text-white/55 hover:text-[#C5A059]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* By Recognition Tier */}
              <div className="flex flex-col lg:pl-8">
                <div className="flex items-center gap-2.5 text-[#C5A059] text-[11px] font-bold uppercase tracking-[0.2em] mb-5">
                  <Award className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                  <span>By Recognition Tier</span>
                </div>
                <div className="flex flex-col gap-3">
                  {[
                    ...orderedVisibleBandsMeta.map((b) => ({
                      label: b.title,
                      tierVal: b.matchTier || b.id,
                    })),
                    { label: "All Recognised Firms", tierVal: "all" },
                  ].map((item) => {
                    const active = selectedTier === item.tierVal;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setSelectedTier(item.tierVal);
                          scrollToDirectory();
                        }}
                        className={`text-left text-xs transition-colors cursor-pointer ${
                          active ? "text-[#E3CDA4] font-medium underline underline-offset-4 decoration-[#C5A059]" : "text-white/55 hover:text-[#C5A059]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ROW 2: WHY RECOGNISED BY THE JURIS STANDARD */}
          <div className="p-8 md:p-10 lg:p-12 border-b border-white/[0.08] bg-[#060606]">
            <div className="flex items-center gap-3 mb-8">
              <Sparkles className="w-4 h-4 text-[#C5A059]" strokeWidth={1.6} />
              <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C5A059] uppercase">
                Why Recognised by The Juris Standard
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                {
                  num: "01",
                  icon: Award,
                  title: "Merit Assessment",
                  text: "Rigorous evaluation of legal capability, deal impact and sustained excellence.",
                },
                {
                  num: "02",
                  icon: Landmark,
                  title: "Council Review",
                  text: "Research-driven assessment overseen by our independent institutional council.",
                },
                {
                  num: "03",
                  icon: ShieldCheck,
                  title: "Editorial Independence",
                  text: "Objective, transparent and non-commercial recognition founded solely on merit.",
                },
                {
                  num: "04",
                  icon: Briefcase,
                  title: "Market Leadership",
                  text: "Honouring firms and partners shaping the future of the legal profession.",
                },
                {
                  num: "05",
                  icon: Globe,
                  title: "Permanent Record",
                  text: "Preserving a trusted global institutional benchmark for clients and peers.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="flex flex-col gap-3 p-5 rounded-[2px] bg-white/[0.02] border border-white/[0.06] hover:border-[#C5A059]/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <item.icon className="w-5 h-5 text-[#C5A059]" strokeWidth={1.4} />
                    <span className="text-[10px] font-mono text-[#C5A059]/50">{item.num}</span>
                  </div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/50 leading-relaxed font-light">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ROW 3: OFFICIAL DIGITAL RECOGNITION */}
          <div className="p-8 md:p-10 lg:px-12 lg:py-9 bg-[#040404]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold tracking-[0.26em] text-[#C5A059] uppercase">
                  Official Digital Recognition
                </span>
                <h2 className="text-lg md:text-xl font-serif tracking-wide text-white uppercase">
                  The Juris Standard Index™
                </h2>
                <p className="text-xs text-white/50 tracking-wide">
                  A mark of institutional trust. Select any recognised firm above to access its certificate, verification QR and share card.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 shrink-0">
                {[
                  {
                    icon: ShieldCheck,
                    label: "Verify",
                    action: () => {
                      const first = filteredFirms[0] || allFirms[0];
                      if (first) router.push(`/juris-index/law-firms/${first.id}`);
                      else showToast("Select any firm record to verify its official standing.");
                    },
                  },
                  {
                    icon: Share2,
                    label: "Share Card",
                    action: () => {
                      const first = filteredFirms[0] || allFirms[0];
                      if (first) router.push(`/juris-index/law-firms/${first.id}/share`);
                      else {
                        navigator.clipboard?.writeText(window.location.href);
                        showToast("Directory link copied to clipboard.");
                      }
                    },
                  },
                  {
                    icon: FileText,
                    label: "Certificate",
                    action: () => {
                      const first = filteredFirms[0] || allFirms[0];
                      if (first) router.push(`/juris-index/law-firms/${first.id}/certificate`);
                      else showToast("Open a firm profile to download its official certificate.");
                    },
                  },
                  {
                    icon: Code2,
                    label: "Copy Link",
                    action: () => {
                      navigator.clipboard?.writeText(window.location.href);
                      showToast("Index URL copied to clipboard.");
                    },
                  },
                  {
                    icon: QrCode,
                    label: "Submit Firm",
                    action: () => router.push("/enter-the-index"),
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="flex flex-col items-center justify-center gap-2.5 px-5 py-4 rounded-[2px] bg-white/[0.02] border border-white/[0.07] hover:border-[#C5A059]/45 hover:bg-[#C5A059]/[0.06] cursor-pointer group transition-all"
                  >
                    <item.icon
                      className="w-5 h-5 text-[#C5A059]/80 group-hover:text-[#E3CDA4] transition-colors"
                      strokeWidth={1.4}
                    />
                    <span className="text-[10px] text-white/60 tracking-[0.16em] uppercase group-hover:text-white transition-colors whitespace-nowrap">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

/* ── Dedicated Luxury Firm Card Component ── */
function FirmDirectoryCard({
  firm,
  tierNum,
  fullWidth = false,
  onOpen,
}: {
  firm: FirmRecord;
  tierNum: string;
  fullWidth?: boolean;
  onOpen: () => void;
}) {
  return (
    <div
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`${
        fullWidth ? "w-full" : "w-[250px] sm:w-[270px]"
      } h-[290px] flex flex-col cursor-pointer group/card border border-white/[0.08] hover:border-[#C5A059]/55 transition-all duration-300 bg-gradient-to-b from-[#0d0d0d] to-[#060606] hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_24px_rgba(197,160,89,0.12)] relative overflow-hidden rounded-[2px]`}
    >
      {/* Top bronze-gold accent bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#C5A059]/75 via-[#E3CDA4]/50 to-transparent group-hover/card:via-[#E3CDA4] transition-all shrink-0" />

      {/* Subtle corner ambient glow on hover */}
      <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.14)_0%,transparent_70%)] opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Top Meta Strip inside card */}
      <div className="flex items-center justify-between px-5 pt-4 text-[10px] tracking-[0.2em] uppercase text-white/35">
        <span className="font-mono text-[#C5A059]/75">TIER {tierNum}</span>
        {firm.loc && (
          <span className="truncate max-w-[130px] text-white/45 group-hover/card:text-white/70 transition-colors">
            {firm.loc}
          </span>
        )}
      </div>

      {/* Firm Logo & Name — Centered Showcase */}
      <div className="flex-1 flex flex-col justify-center items-center text-center px-5 py-4 relative z-10">
        {firm.logoUrl ? (
          <div className="w-32 h-14 px-3 py-2 mb-3 rounded-[2px] border border-[#C5A059]/25 group-hover/card:border-[#C5A059]/60 bg-[#050505]/90 flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-colors">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={firm.logoUrl}
              alt={firm.originalName}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        ) : firm.logoType === "icon_text" ? (
          <div className="w-7 h-7 border border-[#C5A059]/35 rounded-full flex items-center justify-center mb-3 shrink-0 group-hover/card:border-[#C5A059]/70 transition-colors">
            <Globe className="w-3.5 h-3.5 text-[#C5A059]/80 stroke-[1.3]" />
          </div>
        ) : null}
        <h3
          className={`font-serif text-[1.08rem] leading-[1.45] whitespace-pre-line tracking-[0.07em] uppercase transition-colors duration-200 ${
            firm.logoType === "colored_text"
              ? "text-[#E3CDA4]"
              : "text-white/90 group-hover/card:text-white"
          }`}
        >
          {firm.name.includes("INDUS") ? (
            <>
              <span className="text-[#E53935]">INDUS</span>LAW
            </>
          ) : firm.name.includes("THINK") ? (
            <>
              <span className="text-white">THINK</span>
              <br />
              <span className="text-[#1E88E5]">LEGAL</span>
            </>
          ) : (
            firm.name
          )}
        </h3>
      </div>

      {/* Card Footer */}
      <div className="border-t border-white/[0.06] bg-[#050505]/70 px-5 py-3.5 flex flex-col gap-2 relative z-10">
        {firm.type && (
          <p className="text-[11px] text-white/50 truncate tracking-wide font-light">
            {firm.type}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] shrink-0" />
            <span className="text-[10px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase truncate">
              {firm.badge}
            </span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]/50 group-hover/card:text-[#E3CDA4] group-hover/card:translate-x-0.5 transition-all shrink-0" />
        </div>
      </div>
    </div>
  );
}
