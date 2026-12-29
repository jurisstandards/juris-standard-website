"use client";

import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NumberedIndexCard } from "@/components/ui/NumberedIndexCard";
import { useCountryStore } from "@/lib/countryStore";
import {
  ArrowRight,
  ShieldCheck,
  Crown,
  Globe,
  Scale,
  Search,
  FileText,
  User,
  Building2,
  Award,
  Sparkles,
  CheckCircle2,
  BookOpen,
  MapPin,
  X,
} from "lucide-react";
import Link from "next/link";

interface DirectoryRecord {
  id: string;
  name: string;
  division: string;
  category: string;
  location: string;
  jurisdiction: string;
  year: string;
  type: string;
  href: string;
  thumbUrl?: string;
  isLogo?: boolean;
}

const FALLBACK_RECORDS: DirectoryRecord[] = [
  {
    id: "JS-LFE-2026-001",
    name: "Khaitan & Co.",
    division: "Law Firm Excellence™",
    category: "Principal Record",
    location: "Mumbai, India",
    jurisdiction: "India",
    year: "2026",
    type: "Full-Service Law Firm",
    href: "/juris-index/law-firms",
  },
  {
    id: "JS-LFE-2026-002",
    name: "AZB & Partners",
    division: "Law Firm Excellence™",
    category: "Principal Record",
    location: "Mumbai & Delhi, India",
    jurisdiction: "India",
    year: "2026",
    type: "Corporate & M&A Law Firm",
    href: "/juris-index/law-firms",
  },
  {
    id: "JS-LFE-2026-003",
    name: "Trilegal",
    division: "Law Firm Excellence™",
    category: "Distinguished Law Firms",
    location: "New Delhi, India",
    jurisdiction: "India",
    year: "2026",
    type: "Institutional Law Firm",
    href: "/juris-index/law-firms",
  },
  {
    id: "JS-COR-2026-014",
    name: "Aarav Mehta",
    division: "Corporate Elite™",
    category: "CORPORATE & M&A COUNSEL™",
    location: "Mumbai, India",
    jurisdiction: "India",
    year: "2026",
    type: "Senior Corporate Partner",
    href: "/juris-index/professionals/corporate-elite",
  },
  {
    id: "JS-LIT-2026-008",
    name: "Sanjay K. Nayar",
    division: "Litigation Masters™",
    category: "Litigation Masters 2027",
    location: "New Delhi, India",
    jurisdiction: "India",
    year: "2026",
    type: "Senior Litigation Counsel",
    href: "/juris-index/professionals/litigation-masters",
  },
  {
    id: "JS-WOM-2026-019",
    name: "Priya Khanna",
    division: "Women Leaders™",
    category: "Women Leaders 2027",
    location: "Mumbai, India",
    jurisdiction: "India",
    year: "2026",
    type: "Managing Practice Counsel",
    href: "/juris-index/professionals/women-leaders",
  },
];

function divisionToHref(division: string): string {
  const d = (division || "").toLowerCase();
  if (d.includes("law firm")) return "/juris-index/law-firms";
  if (d.includes("corporate")) return "/juris-index/professionals/corporate-elite";
  if (d.includes("litigation")) return "/juris-index/professionals/litigation-masters";
  if (d.includes("women")) return "/juris-index/professionals/women-leaders";
  if (d.includes("future")) return "/juris-index/professionals/future-leaders";
  if (d.includes("innovation")) return "/juris-index/legal-innovation";
  return "/juris-index/law-firms";
}

export default function ExploreIndexPage() {
  const { selectedCountry } = useCountryStore();
  const [records, setRecords] = useState<DirectoryRecord[]>(FALLBACK_RECORDS);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilterTag, setActiveFilterTag] = useState<string>("All");
  const [magShowcase, setMagShowcase] = useState({
    issueLabel: "ANNUAL EDITION",
    headline: "The New Era of Cross-Border Legal Leadership",
    subtitle:
      "Explore how premier law firms and general counsel are navigating complex regulatory landscapes and setting new global benchmarks.",
    pageCount: 4,
  });
  const registryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/magazine")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.edition) {
          setMagShowcase({
            issueLabel: d.edition.issueLabel || "ANNUAL EDITION",
            headline:
              d.edition.coverHeadline ||
              "The New Era of Cross-Border Legal Leadership",
            subtitle:
              d.edition.subtitle ||
              "Definitive institutional dossiers and boardroom counsel insights.",
            pageCount: Array.isArray(d.pages) ? d.pages.length : 4,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function loadRecords() {
      try {
        const res = await fetch("/api/admin/records");
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const active = data
            .filter(
              (r: any) =>
                (!r.status || r.status === "active") &&
                r.is_visible !== false &&
                r.firmInfo?.is_visible !== false
            )
            .map((r: any) => {
              const divBase = divisionToHref(r.division);
              const isFirmOrOrg =
                String(r.division || "").toLowerCase().startsWith("law firm") ||
                String(r.division || "").toLowerCase().includes("innovation");
              const photo = r.firmInfo?.photo_url || r.photo_url || "";
              const logo = r.firmInfo?.logo_url || "";
              return {
                id: r.recognitionId || r.id || "JS-2027-REC",
                name: r.name || "Recognised Entity",
                division: r.division || "Law Firm Excellence™",
                category: r.category || "Principal Record",
                location: r.location || r.jurisdiction || "India",
                jurisdiction: r.jurisdiction || "India",
                year: r.year || "2027",
                type:
                  r.firmInfo?.designation ||
                  r.firmInfo?.size ||
                  r.type ||
                  "Verified Recognition",
                href: r.id ? `${divBase}/${encodeURIComponent(r.id)}` : divBase,
                thumbUrl: isFirmOrOrg ? logo || photo : photo || logo,
                isLogo: isFirmOrOrg ? Boolean(logo) : Boolean(!photo && logo),
              };
            });
          if (active.length > 0) {
            setRecords(active);
          }
        }
      } catch {
        // Keep fallback records silently
      }
    }
    loadRecords();
  }, []);

  const filteredRecords = records.filter((rec) => {
    if (
      selectedCountry !== "Global" &&
      rec.jurisdiction.toLowerCase() !== selectedCountry.toLowerCase()
    ) {
      return false;
    }
    if (activeFilterTag !== "All") {
      const tagLower = activeFilterTag.toLowerCase();
      const matchTag =
        rec.division.toLowerCase().includes(tagLower) ||
        rec.type.toLowerCase().includes(tagLower) ||
        rec.location.toLowerCase().includes(tagLower) ||
        rec.category.toLowerCase().includes(tagLower);
      if (!matchTag) return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      rec.name.toLowerCase().includes(q) ||
      rec.id.toLowerCase().includes(q) ||
      rec.division.toLowerCase().includes(q) ||
      rec.location.toLowerCase().includes(q) ||
      rec.type.toLowerCase().includes(q)
    );
  });

  const handleSearchTrigger = () => {
    registryRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const governancePillars = [
    {
      code: "01",
      icon: ShieldCheck,
      title: "Editorially Independent",
      desc: "Assessed strictly on merit without commercial sponsorship.",
    },
    {
      code: "02",
      icon: Crown,
      title: "Authoritative Research",
      desc: "Multi-stage evaluation by senior legal analysts.",
    },
    {
      code: "03",
      icon: Scale,
      title: "Peer & Market Verified",
      desc: "Validated through institutional & counsel benchmarks.",
    },
    {
      code: "04",
      icon: Globe,
      title: "Global Vault Registry",
      desc: "Permanent verifiable Record IDs across jurisdictions.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#050505] selection:bg-gold-500/30 overflow-x-hidden flex flex-col font-sans text-neutral-300">
      <Navbar />

      {/* ══════════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL HERO SECTION
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[84vh] flex flex-col justify-center pt-28 pb-14 overflow-hidden border-b border-white/[0.08]">
        {/* Layered Architectural Hallway Backdrop with Rich Gold Lighting */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 opacity-[0.38]"
            style={{ backgroundImage: "url('/collections/hero_hall.jpg')" }}
          />
          {/* Left-to-right readability gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#040404] via-[#050505]/88 to-[#050505]/65" />
          {/* Top and bottom cinematic vignettes */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#040404]/90" />
          {/* Warm golden ambient spotlights */}
          <div className="absolute top-1/4 left-1/4 w-[700px] h-[700px] bg-[radial-gradient(ellipse_at_center,_rgba(212,175,55,0.14)_0%,_transparent_65%)] -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[radial-gradient(ellipse_at_center,_rgba(212,175,55,0.10)_0%,_transparent_65%)]" />
        </div>

        <div className="w-full px-6 md:px-12 lg:px-20 xl:px-28 max-w-[1800px] mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center">
            {/* ── LEFT 7 COLUMNS: Flagship Editorial Identity & CTAs ── */}
            <div className="lg:col-span-7 flex flex-col">
              {/* Eyebrow + Live Status Pill */}
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-[1px] bg-gold-400 shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
                  <span className="text-[0.62rem] uppercase tracking-[0.28em] text-gold-400 font-semibold">
                    THE INSTITUTIONAL RECORD OF EXCELLENCE
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-[0.55rem] uppercase tracking-[0.2em] text-gold-300 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                  {selectedCountry === "Global"
                    ? "Global Edition · 2027"
                    : `${selectedCountry} Jurisdiction · 2027`}
                </span>
              </div>

              {/* Grand Serif Title */}
              <div className="relative mb-6">
                <div className="absolute -inset-x-6 -inset-y-4 bg-black/45 blur-2xl rounded-full z-0 pointer-events-none" />
                <h1 className="relative z-10 font-serif text-5xl sm:text-6xl lg:text-[4.2rem] xl:text-[4.8rem] font-light leading-[1.04] tracking-tight drop-shadow-2xl">
                  <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-neutral-100 to-neutral-400 block">
                    The Juris Standard
                  </span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-100 to-gold-500 drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] inline-block mt-1 pb-2 pr-3">
                    Index<sup className="text-[0.38em] ml-1.5 text-gold-400">™</sup>
                  </span>
                </h1>
              </div>

              {/* Editorial Description */}
              <p className="text-neutral-300 text-sm md:text-base max-w-2xl mb-8 leading-[1.7] font-light tracking-wide border-l-[2px] border-gold-500/80 pl-5">
                The world&apos;s definitive institutional record of legal excellence—documenting distinguished law firms, elite corporate counsel, litigation masters, and legal innovators across global jurisdictions.
              </p>

              {/* Primary & Secondary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-9">
                <Link
                  href="/enter-the-index"
                  className="group relative inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-[#DFBD69] via-[#C5A059] to-[#DFBD69] text-[#050505] text-[0.68rem] font-bold uppercase tracking-[0.25em] rounded-[2px] shadow-[0_8px_30px_rgba(212,175,55,0.28)] hover:shadow-[0_12px_40px_rgba(212,175,55,0.45)] hover:brightness-110 transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out pointer-events-none" />
                  <span className="relative z-10">Enter the Index</span>
                  <ArrowRight className="ml-2.5 w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform stroke-[2.2]" />
                </Link>

                <a
                  href="#collections"
                  className="group inline-flex items-center justify-center px-7 py-4 bg-white/[0.03] hover:bg-gold-500/[0.08] border border-white/15 hover:border-gold-500/40 text-neutral-200 hover:text-gold-200 text-[0.68rem] font-semibold uppercase tracking-[0.22em] rounded-[2px] backdrop-blur-md transition-all duration-300"
                >
                  <span>Explore 6 Divisions</span>
                  <ArrowRight className="ml-2 w-3.5 h-3.5 text-gold-400 group-hover:translate-x-1 transition-transform" />
                </a>

                <Link
                  href="/methodology"
                  className="inline-flex items-center justify-center px-3 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-neutral-400 hover:text-gold-300 transition-colors"
                >
                  View Methodology &rarr;
                </Link>
              </div>

              {/* Instant Record & Directory Search Strip inside Hero */}
              <div className="w-full max-w-2xl p-2 rounded-lg bg-[#0b0b0b]/90 backdrop-blur-2xl border border-gold-500/25 shadow-[0_15px_40px_rgba(0,0,0,0.75)]">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-4 h-4 text-gold-400/80 ml-3.5 mr-3 flex-shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSearchTrigger()}
                      placeholder="Verify by Name, Law Firm, Jurisdiction, or Record ID (e.g. JS-LFE-2026)..."
                      className="w-full bg-transparent py-2.5 pr-8 text-xs md:text-sm text-white placeholder:text-neutral-500 focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2 text-neutral-500 hover:text-white p-1"
                        title="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={handleSearchTrigger}
                    className="px-6 py-2.5 bg-gold-500/15 hover:bg-gold-500/25 border border-gold-500/35 hover:border-gold-400 text-gold-300 text-[0.62rem] font-bold uppercase tracking-[0.22em] rounded transition-all cursor-pointer whitespace-nowrap"
                  >
                    Search Vault
                  </button>
                </div>
              </div>
            </div>

            {/* ── RIGHT 5 COLUMNS: Official Institutional Seal & Governance Console ── */}
            <div className="lg:col-span-5">
              <div className="relative rounded-xl bg-[#0b0b0b]/85 backdrop-blur-2xl border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden">
                {/* Top Metallic Gold Line */}
                <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" />

                {/* Top Seal Header inside Card */}
                <div className="p-6 pb-5 border-b border-white/[0.08] flex items-center gap-4 bg-gradient-to-r from-gold-500/[0.06] via-transparent to-transparent">
                  <div className="w-16 h-16 rounded-full border border-gold-500/35 bg-[#050505] p-1 flex items-center justify-center shadow-[0_0_25px_rgba(212,175,55,0.2)] flex-shrink-0 overflow-hidden">
                    <img
                      src="/images/premium_juris_seal.png"
                      alt="The Juris Standard Seal"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-3 h-3 text-gold-400" />
                      <span className="text-[0.55rem] uppercase tracking-[0.25em] text-gold-400 font-semibold">
                        Institutional Charter
                      </span>
                    </div>
                    <h2 className="font-serif text-lg text-white tracking-wide leading-snug">
                      The Standard of Verification
                    </h2>
                    <p className="text-neutral-400 text-[0.7rem] font-light mt-0.5">
                      Four foundational pillars governing every recognition in the Index.
                    </p>
                  </div>
                </div>

                {/* 2x2 Connected Governance Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07]">
                  {governancePillars.slice(0, 2).map((pillar) => (
                    <div
                      key={pillar.code}
                      className="p-5 border-b border-white/[0.07] group hover:bg-gold-500/[0.03] transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-b from-[#1a1710] to-[#0d0d0d] border border-gold-500/25 group-hover:border-gold-400/50 flex items-center justify-center transition-colors">
                          <pillar.icon className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                        </div>
                        <span className="text-[0.52rem] font-serif tracking-[0.22em] text-gold-500/70 uppercase">
                          Pillar {pillar.code}
                        </span>
                      </div>
                      <h3 className="text-xs uppercase tracking-[0.18em] text-white font-semibold mb-1 group-hover:text-gold-200 transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-[0.68rem] text-neutral-400 font-light leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07]">
                  {governancePillars.slice(2, 4).map((pillar) => (
                    <div
                      key={pillar.code}
                      className="p-5 group hover:bg-gold-500/[0.03] transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-b from-[#1a1710] to-[#0d0d0d] border border-gold-500/25 group-hover:border-gold-400/50 flex items-center justify-center transition-colors">
                          <pillar.icon className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                        </div>
                        <span className="text-[0.52rem] font-serif tracking-[0.22em] text-gold-500/70 uppercase">
                          Pillar {pillar.code}
                        </span>
                      </div>
                      <h3 className="text-xs uppercase tracking-[0.18em] text-white font-semibold mb-1 group-hover:text-gold-200 transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-[0.68rem] text-neutral-400 font-light leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Card Footer Bar */}
                <div className="px-6 py-3.5 bg-[#070707]/90 border-t border-white/[0.08] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                    <span className="text-[0.55rem] uppercase tracking-[0.2em] text-neutral-400 font-medium">
                      Independent Governance · Verified Registry
                    </span>
                  </div>
                  <Link
                    href="/methodology"
                    className="text-[0.55rem] uppercase tracking-[0.2em] text-gold-400 hover:text-gold-300 font-semibold flex items-center gap-1 transition-colors"
                  >
                    Methodology <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          2. THE 6 OFFICIAL RECOGNITION DIVISIONS (SINGLE-ROW GRID)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="w-full px-6 md:px-12 lg:px-20 xl:px-28 max-w-[1800px] mx-auto pb-24">
        <section id="collections" className="pt-14 pb-12 relative z-20">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-5 border-b border-white/10 gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                <span className="text-[0.6rem] uppercase tracking-[0.3em] text-gold-400 font-semibold">
                  01 — OFFICIAL RECOGNITION DIVISIONS
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif text-white uppercase tracking-wide font-light">
                Six Pillars of Legal Excellence
              </h2>
            </div>
            <p className="text-neutral-400 text-xs md:text-sm font-light max-w-md">
              Select a division below to explore recognised law firms, practitioners, and legal innovators.
            </p>
          </div>

          {/* 6 Cards in a Single Row on Desktop */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 xl:gap-4">
            <NumberedIndexCard
              number="01"
              topLabel="LAW FIRM"
              mainLabel="EXCELLENCE™"
              href="/juris-index/law-firms"
              imageSrc="/collections/icon_law_firm.jpg?v=2"
            />
            <NumberedIndexCard
              number="02"
              topLabel="CORPORATE"
              mainLabel="ELITE™"
              href="/juris-index/professionals/corporate-elite"
              imageSrc="/collections/icon_corporate.jpg?v=2"
            />
            <NumberedIndexCard
              number="03"
              topLabel="LITIGATION"
              mainLabel="MASTERS™"
              href="/juris-index/professionals/litigation-masters"
              imageSrc="/collections/icon_litigation.jpg?v=2"
            />
            <NumberedIndexCard
              number="04"
              topLabel="WOMEN"
              mainLabel="LEADERS™"
              href="/juris-index/professionals/women-leaders"
              imageSrc="/collections/icon_women.jpg?v=2"
            />
            <NumberedIndexCard
              number="05"
              topLabel="FUTURE"
              mainLabel="LEADERS™"
              href="/juris-index/professionals/future-leaders"
              imageSrc="/collections/icon_future.jpg?v=2"
            />
            <NumberedIndexCard
              number="06"
              topLabel="LEGAL"
              mainLabel="INNOVATION EXCELLENCE™"
              href="/juris-index/legal-innovation"
              imageSrc="/collections/icon_innovators.jpg?v=2"
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════════
            3. LIVE VERIFIED REGISTRY & INTERACTIVE DIRECTORY EXPLORER
        ══════════════════════════════════════════════════════════════════════ */}
        <section
          id="live"
          ref={registryRef}
          className="py-12 border-t border-white/10 mt-2"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-gold-400">
                  02 — VERIFIED INSTITUTIONAL REGISTRY
                </h3>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[0.52rem] uppercase tracking-widest text-emerald-300 font-semibold">
                    LIVE VAULT
                  </span>
                </div>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif text-white uppercase tracking-wide font-light">
                Distinguished Recognitions
              </h2>
            </div>

            {/* Quick Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                "All",
                "Law Firm",
                "Corporate",
                "Litigation",
                "Women",
                "Future",
                "Innovation",
              ].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveFilterTag(tag)}
                  className={`px-3.5 py-1.5 rounded-full text-[0.58rem] uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer border ${
                    activeFilterTag === tag
                      ? "bg-gold-500/20 border-gold-400 text-gold-200 shadow-[0_0_15px_rgba(212,175,55,0.18)]"
                      : "bg-white/[0.02] border-white/10 text-neutral-400 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Registry Cards Grid */}
          {filteredRecords.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRecords.slice(0, 9).map((rec, idx) => (
                <Link
                  key={rec.id + idx}
                  href={rec.href.startsWith("/juris-index/record/") ? divisionToHref(rec.division) : rec.href}
                  className="group relative rounded-xl bg-gradient-to-b from-[#12110e] to-[#080808] border border-white/10 hover:border-gold-500/45 p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 shadow-[0_12px_30px_rgba(0,0,0,0.6)]"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-gold-500/30 group-hover:via-gold-400/70 to-transparent transition-opacity" />

                  <div>
                    {/* Top Row: Record ID & Division Tag */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-[0.55rem] font-mono uppercase tracking-[0.2em] text-gold-400/90 px-2.5 py-1 rounded bg-gold-500/10 border border-gold-500/25">
                        {rec.id}
                      </span>
                      <span className="text-[0.55rem] uppercase tracking-[0.18em] text-neutral-400 font-medium truncate">
                        {rec.division}
                      </span>
                    </div>

                    {/* Entity Name & Subtitle */}
                    <div className="flex items-start gap-3.5 mb-4">
                      <div className="w-11 h-12 rounded-lg bg-white/[0.03] border border-white/10 group-hover:border-gold-500/35 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors overflow-hidden">
                        {rec.thumbUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={rec.thumbUrl}
                            alt={rec.name}
                            className={rec.isLogo ? "w-full h-full object-contain p-1.5" : "w-full h-full object-cover object-top"}
                          />
                        ) : rec.division.toLowerCase().includes("firm") ? (
                          <Building2 className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                        ) : (
                          <User className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-serif text-base lg:text-lg text-white group-hover:text-gold-200 transition-colors leading-snug truncate">
                          {rec.name}
                        </h4>
                        <p className="text-xs text-neutral-400 font-light truncate mt-0.5">
                          {rec.type}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Location & Action */}
                  <div className="pt-3.5 border-t border-white/[0.07] flex items-center justify-between text-[0.58rem] uppercase tracking-[0.18em] text-neutral-400">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="w-3 h-3 text-gold-400/80 flex-shrink-0" />
                      {rec.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-gold-400 group-hover:translate-x-0.5 transition-transform font-semibold">
                      Inspect <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-10 rounded-xl bg-[#0b0b0b] border border-white/10 text-center">
              <p className="font-serif text-lg text-white mb-2">
                No matching records found in the vault
              </p>
              <p className="text-xs text-neutral-400 mb-5">
                Try clearing your search filter or switching the jurisdiction selector in the top navigation bar.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilterTag("All");
                }}
                className="px-5 py-2.5 rounded bg-gold-500/15 border border-gold-500/35 text-gold-300 text-[0.6rem] uppercase tracking-[0.22em] font-semibold hover:bg-gold-500/25 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* ══════════════════════════════════════════════════════════════════════
            4. MAGAZINE SHOWCASE & INSTITUTIONAL SUBMISSION INVITATION
        ══════════════════════════════════════════════════════════════════════ */}
        <section className="pt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-white/10 mt-6">
          {/* Left Card: Juris Standard Magazine™ */}
          <div className="group relative rounded-xl border border-white/10 hover:border-gold-500/35 bg-gradient-to-br from-[#13110c] via-[#090909] to-[#050505] p-8 lg:p-10 flex flex-col justify-between overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-all duration-300">
            <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
            <div className="absolute top-0 right-0 w-72 h-72 bg-[radial-gradient(ellipse_at_top_right,_rgba(212,175,55,0.12)_0%,_transparent_70%)] pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="inline-flex items-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.26em] text-gold-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  FROM JURIS STANDARD MAGAZINE™
                </span>
                <span className="text-[0.55rem] text-neutral-400 uppercase tracking-[0.22em] px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 truncate max-w-[200px]">
                  {magShowcase.issueLabel}
                </span>
              </div>

              <h3 className="font-serif text-2xl md:text-3xl text-white mb-3 leading-tight">
                {magShowcase.headline}
              </h3>
              <p className="text-xs md:text-sm text-neutral-400 font-light leading-relaxed max-w-lg mb-8">
                {magShowcase.subtitle}
              </p>
            </div>

            <div className="relative z-10 pt-5 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-[0.55rem] uppercase tracking-[0.22em] text-neutral-500">
                {magShowcase.pageCount} Feature Dossiers · PDF &amp; Interactive Spread
              </span>
              <Link
                href="/magazine"
                className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-gold-300 hover:text-gold-200 font-semibold border border-gold-500/35 bg-gold-500/10 hover:bg-gold-500/20 px-5 py-2.5 rounded-sm transition-all"
              >
                Read Magazine <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Card: Enter the Index Invitation */}
          <div className="group relative rounded-xl border border-gold-500/25 hover:border-gold-400/50 bg-gradient-to-br from-[#17130a] via-[#0b0a08] to-[#050505] p-8 lg:p-10 flex flex-col justify-between overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-all duration-300">
            <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-400/70 to-transparent" />
            <div className="absolute bottom-0 right-0 w-72 h-72 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(212,175,55,0.14)_0%,_transparent_70%)] pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="inline-flex items-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.26em] text-gold-400">
                  <FileText className="w-3.5 h-3.5" />
                  EDITORIAL SUBMISSIONS · 2026 CYCLE
                </span>
                <span className="inline-flex items-center gap-1.5 text-[0.55rem] text-gold-300 uppercase tracking-[0.2em] px-2.5 py-1 rounded bg-gold-500/10 border border-gold-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                  OPEN
                </span>
              </div>

              <h3 className="font-serif text-2xl md:text-3xl text-white mb-3 leading-tight">
                Submit Your Dossier for Institutional Recognition
              </h3>
              <p className="text-xs md:text-sm text-neutral-300 font-light leading-relaxed max-w-lg mb-8">
                Law firms, legal practitioners, and legal technology pioneers are invited to submit their credentials for independent evaluation by our Research Board.
              </p>
            </div>

            <div className="relative z-10 pt-5 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-[0.55rem] uppercase tracking-[0.22em] text-neutral-400">
                Est. Time: 5–7 Mins · Confidential Review
              </span>
              <Link
                href="/enter-the-index"
                className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#050505] bg-gradient-to-r from-[#DFBD69] via-[#C5A059] to-[#DFBD69] hover:brightness-110 font-bold px-5 py-2.5 rounded-sm shadow-[0_6px_20px_rgba(212,175,55,0.25)] transition-all"
              >
                Begin Submission <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
