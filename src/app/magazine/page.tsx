"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  Link2,
  Loader2,
  Printer,
  Rows3,
  Share2,
  Sparkles,
} from "lucide-react";

interface MagazinePageItem {
  id: string;
  page_number: number;
  category: string;
  heading: string;
  subheading?: string;
  author?: string;
  pullQuote?: string;
  imageUrl?: string;
  content: string;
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
}

function renderEditorialBlocks(text: string, variant: "parchment" | "dark") {
  if (!text) return null;
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim());

  return paragraphs.map((para, idx) => {
    const trimmed = para.trim();
    // Bold standalone heading line `**Heading**`
    const headingMatch = trimmed.match(/^\*\*(.+?)\*\*\n([\s\S]+)$/);
    if (headingMatch) {
      return (
        <div key={idx} className="space-y-1.5">
          <h4
            className={`text-xs uppercase tracking-[0.2em] font-bold ${
              variant === "parchment" ? "text-[#6d521b]" : "text-[#E3CDA4]"
            }`}
          >
            {headingMatch[1]}
          </h4>
          <p>{renderInlineBold(headingMatch[2], variant)}</p>
        </div>
      );
    }

    return <p key={idx}>{renderInlineBold(trimmed, variant)}</p>;
  });
}

function renderInlineBold(text: string, variant: "parchment" | "dark") {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong
          key={i}
          className={
            variant === "parchment"
              ? "font-bold text-[#111111]"
              : "font-semibold text-white"
          }
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function DigitalMagazinePage() {
  const [edition, setEdition] = useState<MagazineEditionMeta>({
    issueLabel: "VOLUME I · ISSUE 01 · 2027 ANNUAL EDITION",
    title: "THE JURIS STANDARD MAGAZINE™",
    coverHeadline: "The New Era of Cross-Border Legal Leadership",
    subtitle:
      "Definitive institutional dossiers, sovereign dispute perspectives, and boardroom counsel insights shaping modern global jurisprudence.",
    coverImage: "/collections/firm_lobby_hero.jpg",
    editorNote: "",
    editorName: "Editorial Board · The Juris Standard™",
    externalPdfUrl: "",
    showOnHomepage: true,
  });
  const [pages, setPages] = useState<MagazinePageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [readerMode, setReaderMode] = useState<"spread" | "scroll">("spread");
  const [currentSpreadIdx, setCurrentSpreadIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const readerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/magazine", { cache: "no-store" });
        const data = await res.json();
        if (active && data) {
          if (data.edition) setEdition(data.edition);
          if (Array.isArray(data.pages)) {
            setPages(data.pages);
          } else if (Array.isArray(data)) {
            setPages(data);
          }
        }
      } catch (e) {
        console.error("Failed to load magazine:", e);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const sortedPages = useMemo(
    () => [...pages].sort((a, b) => a.page_number - b.page_number),
    [pages]
  );

  const spreads = useMemo(() => {
    const groups: MagazinePageItem[][] = [];
    for (let i = 0; i < sortedPages.length; i += 2) {
      groups.push(sortedPages.slice(i, i + 2));
    }
    return groups;
  }, [sortedPages]);

  // Keyboard navigation for Book Spread mode
  useEffect(() => {
    if (readerMode !== "spread") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setCurrentSpreadIdx((p) => Math.min(spreads.length - 1, p + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentSpreadIdx((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [readerMode, spreads.length]);

  const jumpToPage = (pageIndex: number) => {
    if (readerMode === "spread") {
      setCurrentSpreadIdx(Math.floor(pageIndex / 2));
      readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      const target = document.getElementById(`mag-chapter-${pageIndex}`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePrintOrDownload = () => {
    if (edition.externalPdfUrl && edition.externalPdfUrl.trim()) {
      window.open(edition.externalPdfUrl.trim(), "_blank", "noopener,noreferrer");
      return;
    }
    // Switch momentarily or print full editorial print view cleanly
    window.print();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // Ignore
    }
  };

  const handleNativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${edition.coverHeadline} | ${edition.title}`,
          url: window.location.href,
        });
      } else {
        await handleCopyLink();
      }
    } catch {
      // Dismissed
    }
  };

  const container = "w-full max-w-[1480px] mx-auto px-6 md:px-12 lg:px-20";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040404] flex flex-col items-center justify-center gap-3 text-[#FFFFF0]">
        <Loader2 className="w-8 h-8 text-[#C5A059] animate-spin" />
        <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#C5A059]/80">
          Opening Digital Edition...
        </span>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 flex flex-col font-sans overflow-x-hidden print:bg-white print:text-black">
      <div className="print:hidden">
        <Navbar />
      </div>

      {/* ════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL LUXURY MAGAZINE COVER HERO
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#030303] pt-28 md:pt-32 pb-14 lg:pb-16 border-b border-[#C5A059]/20 overflow-hidden print:hidden">
        {/* Classical Fluted Colonnade Backdrop */}
        <div className="absolute inset-0 z-0 pointer-events-none">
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
          <div className="absolute top-1/2 right-[5%] -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.16)_0%,rgba(197,160,89,0.04)_44%,transparent_72%)]" />
        </div>

        <div className={`${container} relative z-10`}>
          {/* Top Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-white/[0.07]">
            <Link
              href="/juris-index"
              className="inline-flex items-center gap-2.5 text-[10.5px] uppercase tracking-[0.22em] text-white/60 hover:text-[#E3CDA4] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>The Juris Standard Index™</span>
            </Link>
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold">
              {edition.issueLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center">
            {/* Left 7 Cols: Editorial Masthead & Controls */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="inline-flex items-center gap-2.5 mb-5 w-fit px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35">
                <BookOpen className="w-3.5 h-3.5 text-[#E3CDA4]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                  {edition.title}
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display-serif)] text-3xl sm:text-4xl md:text-5xl xl:text-[3.45rem] font-medium leading-[1.1] tracking-[0.04em] uppercase mb-4">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFF0] via-[#F6E9CE] to-[#C5A059]">
                  {edition.coverHeadline}
                </span>
              </h1>

              {edition.subtitle && (
                <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/88 leading-relaxed mb-6 max-w-2xl">
                  {edition.subtitle}
                </p>
              )}

              {edition.editorNote && (
                <div className="p-5 bg-[#090806]/90 border-l-2 border-[#C5A059] border-y border-r border-y-white/[0.06] border-r-white/[0.06] rounded-[2px] mb-7 max-w-2xl">
                  <span className="text-[9.5px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold block mb-1.5">
                    From the Editor&apos;s Desk
                  </span>
                  <p className="text-xs sm:text-[13.5px] text-white/70 leading-[1.75] font-light">
                    {edition.editorNote}
                  </p>
                  {edition.editorName && (
                    <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#E3CDA4]/85 mt-2.5 font-medium">
                      — {edition.editorName}
                    </p>
                  )}
                </div>
              )}

              {/* Working Action Bar */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReaderMode("spread");
                    readerRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="jf-btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Read Book Spread</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReaderMode("scroll");
                    readerRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                >
                  <Rows3 className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Editorial Scroll View</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintOrDownload}
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/12 hover:border-[#C5A059]/50 bg-white/[0.02] text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/80 hover:text-[#E3CDA4] rounded-[2px] transition-all cursor-pointer"
                >
                  {edition.externalPdfUrl ? (
                    <Download className="w-3.5 h-3.5 text-[#C5A059]" />
                  ) : (
                    <Printer className="w-3.5 h-3.5 text-[#C5A059]" />
                  )}
                  <span>{edition.externalPdfUrl ? "Download PDF" : "Print / Save PDF"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`inline-flex items-center gap-2 px-4 py-3.5 border text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] transition-all cursor-pointer ${
                    copied
                      ? "bg-emerald-500/10 border-emerald-400/50 text-emerald-300"
                      : "border-white/12 bg-white/[0.02] text-white/75 hover:text-white hover:border-[#C5A059]/45"
                  }`}
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5 text-[#C5A059]" />
                  )}
                  <span>{copied ? "Copied" : "Copy Link"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="p-3.5 border border-white/12 hover:border-[#C5A059]/45 bg-white/[0.02] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-all cursor-pointer"
                  title="Share Edition"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right 5 Cols: 3D Framed Magazine Cover Folio */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div
                onClick={() => readerRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="group relative w-full max-w-[390px] aspect-[3/4.05] rounded-[3px] border border-[#C5A059]/50 bg-[#080705] shadow-[0_35px_95px_rgba(0,0,0,0.95),0_0_50px_rgba(197,160,89,0.12)] overflow-hidden flex flex-col justify-between p-7 sm:p-8 cursor-pointer hover:-translate-y-1 transition-transform duration-500"
              >
                {edition.coverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={edition.coverImage}
                    alt={edition.coverHeadline}
                    className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/35 to-black/95" />
                {/* Spine highlight on left */}
                <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white/15 via-black/40 to-transparent pointer-events-none" />
                {/* Inner gold border */}
                <div className="absolute inset-3.5 border border-[#C5A059]/45 pointer-events-none" />

                <div className="relative z-10 text-center pt-2 pb-3.5 border-b border-[#C5A059]/35">
                  <span className="block text-[8.5px] uppercase tracking-[0.28em] text-[#E3CDA4]/85 mb-1">
                    {edition.issueLabel}
                  </span>
                  <h2 className="font-[family-name:var(--font-display-serif)] text-xl tracking-[0.22em] text-white uppercase">
                    The Juris Standard™
                  </h2>
                  <span className="block text-[7.5px] uppercase tracking-[0.34em] text-[#C5A059] mt-1">
                    People · Firms · Ideas · Impact
                  </span>
                </div>

                <div className="relative z-10 mt-auto pt-8">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#C5A059]/20 border border-[#C5A059]/50 text-[8.5px] uppercase tracking-[0.22em] text-[#F3EADA] font-semibold mb-3">
                    <Sparkles className="w-2.5 h-2.5" />
                    {sortedPages.length} Feature Dossiers
                  </span>
                  <h3 className="font-serif text-2xl sm:text-[1.65rem] text-white leading-snug mb-2.5">
                    {edition.coverHeadline}
                  </h3>
                  <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[9.5px] uppercase tracking-[0.22em] text-[#E3CDA4]">
                    <span>Open Digital Folio</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. TABLE OF CONTENTS & READER WORKSPACE
      ════════════════════════════════════════════════════════════════ */}
      <section ref={readerRef} className="w-full py-12 lg:py-16 bg-[#050505] flex-1 print:hidden">
        <div className={container}>
          {/* Reader Toolbar & Chapter Jump Pills */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold mr-2">
                Contents:
              </span>
              {sortedPages.map((p, idx) => {
                const isCurrentInSpread =
                  readerMode === "spread" && Math.floor(idx / 2) === currentSpreadIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => jumpToPage(idx)}
                    className={`px-3 py-1.5 rounded-[2px] text-[10px] uppercase tracking-[0.16em] border transition-all cursor-pointer ${
                      isCurrentInSpread
                        ? "bg-[#C5A059]/20 border-[#C5A059]/70 text-[#F3EADA] font-semibold"
                        : "bg-white/[0.02] border-white/10 text-white/55 hover:text-white hover:border-[#C5A059]/40"
                    }`}
                  >
                    {String(p.page_number).padStart(2, "0")} · {p.category || "Feature"}
                  </button>
                );
              })}
            </div>

            {/* View Switcher */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setReaderMode("spread")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-[10px] uppercase tracking-[0.18em] font-semibold border cursor-pointer ${
                  readerMode === "spread"
                    ? "bg-[#C5A059]/20 border-[#C5A059]/70 text-[#F3EADA]"
                    : "bg-transparent border-white/10 text-white/50 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>2-Page Folio</span>
              </button>
              <button
                type="button"
                onClick={() => setReaderMode("scroll")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-[10px] uppercase tracking-[0.18em] font-semibold border cursor-pointer ${
                  readerMode === "scroll"
                    ? "bg-[#C5A059]/20 border-[#C5A059]/70 text-[#F3EADA]"
                    : "bg-transparent border-white/10 text-white/50 hover:text-white"
                }`}
              >
                <Rows3 className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Longform Scroll</span>
              </button>
            </div>
          </div>

          {sortedPages.length === 0 ? (
            <div className="py-20 text-center border border-white/10 rounded-[3px] bg-[#090909]">
              <FileText className="w-8 h-8 text-[#C5A059]/45 mx-auto mb-3" />
              <p className="text-sm text-white/60">
                This edition is currently being prepared by the Editorial Board.
              </p>
            </div>
          ) : readerMode === "spread" ? (
            /* ── MODE A: INTERACTIVE 2-PAGE PARCHMENT BOOK SPREAD ── */
            <div className="flex flex-col items-center gap-6">
              {/* Spread Pagination Controls */}
              <div className="w-full max-w-[1240px] flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentSpreadIdx === 0}
                  onClick={() => setCurrentSpreadIdx((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/15 hover:border-[#C5A059]/55 disabled:opacity-30 text-[10.5px] uppercase tracking-[0.2em] text-white rounded-[2px] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4 text-[#C5A059]" />
                  <span>Previous Spread</span>
                </button>

                <span className="text-[11px] uppercase tracking-[0.24em] text-[#E3CDA4]/85 font-medium">
                  Spread {currentSpreadIdx + 1} of {spreads.length}
                </span>

                <button
                  type="button"
                  disabled={currentSpreadIdx >= spreads.length - 1}
                  onClick={() =>
                    setCurrentSpreadIdx((p) => Math.min(spreads.length - 1, p + 1))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/15 hover:border-[#C5A059]/55 disabled:opacity-30 text-[10.5px] uppercase tracking-[0.2em] text-white rounded-[2px] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Next Spread</span>
                  <ChevronRight className="w-4 h-4 text-[#C5A059]" />
                </button>
              </div>

              {/* Responsive 2-Page Spread Folio (Stacks cleanly on mobile/tablet, side-by-side on lg+) */}
              <div className="w-full max-w-[1240px] grid grid-cols-1 lg:grid-cols-2 border-2 border-[#9c7b2e]/55 rounded-[3px] shadow-[0_35px_90px_rgba(0,0,0,0.95)] overflow-hidden bg-[#f4eee1]">
                {spreads[currentSpreadIdx]?.map((page, idx) => (
                  <article
                    key={page.id}
                    className={`bg-[#f5efe2] text-[#181512] p-7 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[620px] relative ${
                      idx === 0
                        ? "border-b lg:border-b-0 lg:border-r border-black/15"
                        : ""
                    }`}
                    style={{
                      boxShadow:
                        idx === 0
                          ? "inset -18px 0 32px -18px rgba(0,0,0,0.16)"
                          : "inset 18px 0 32px -18px rgba(0,0,0,0.16)",
                    }}
                  >
                    <div>
                      {/* Running Folio Header */}
                      <div className="flex items-center justify-between border-b border-black/12 pb-3.5 mb-7">
                        <div>
                          <p className="font-[family-name:var(--font-display-serif)] text-[10.5px] tracking-[0.22em] text-[#1a1a1a] font-semibold uppercase">
                            The Juris Standard™
                          </p>
                          <span className="text-[8.5px] tracking-[0.26em] text-[#7a5d22] uppercase font-bold">
                            {page.category || "Editorial Feature"}
                          </span>
                        </div>
                        <span className="text-[9.5px] font-mono tracking-[0.2em] text-[#555] uppercase">
                          FOLIO {String(page.page_number).padStart(2, "0")}
                        </span>
                      </div>

                      {/* Headline & Subheading */}
                      <h2 className="font-serif text-xl sm:text-2xl text-[#0f0d0a] leading-snug tracking-wide mb-2.5">
                        {page.heading}
                      </h2>

                      {page.subheading && (
                        <p className="font-[family-name:var(--font-editorial-serif)] italic text-base text-[#494136] leading-relaxed mb-4">
                          {page.subheading}
                        </p>
                      )}

                      {page.author && (
                        <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#7a5d22] font-bold mb-5">
                          By {page.author}
                        </p>
                      )}

                      {page.imageUrl && (
                        <div className="w-full h-44 sm:h-48 mb-5 rounded-[2px] overflow-hidden border border-black/15 shadow-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={page.imageUrl}
                            alt={page.heading}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {page.pullQuote && (
                        <blockquote className="my-5 pl-4 py-1 border-l-2 border-[#8c6b26] font-[family-name:var(--font-editorial-serif)] italic text-[16px] text-[#574014] leading-relaxed">
                          &ldquo;{page.pullQuote}&rdquo;
                        </blockquote>
                      )}

                      <div className="text-[13.5px] text-[#24201b] leading-[1.82] font-serif space-y-3.5">
                        {renderEditorialBlocks(page.content, "parchment")}
                      </div>
                    </div>

                    {/* Folio Footer */}
                    <div className="mt-10 pt-4 border-t border-black/12 flex items-center justify-between text-[9px] tracking-[0.24em] text-[#5a5347] uppercase font-semibold">
                      <span>A Stronger Legal World. Always.</span>
                      <span>Page {page.page_number}</span>
                    </div>
                  </article>
                ))}

                {/* Complementary colophon endleaf when total pages is odd */}
                {spreads[currentSpreadIdx]?.length === 1 && (
                  <div
                    className="hidden lg:flex bg-[#efe7d6] text-[#3a3226] p-12 flex-col items-center justify-center text-center"
                    style={{
                      boxShadow: "inset 18px 0 32px -18px rgba(0,0,0,0.16)",
                    }}
                  >
                    <div className="w-12 h-[1px] bg-[#8c6b26]/50 mb-4" />
                    <p className="font-[family-name:var(--font-display-serif)] text-sm tracking-[0.26em] uppercase text-[#5c4619] mb-2">
                      The Juris Standard™
                    </p>
                    <p className="font-[family-name:var(--font-editorial-serif)] italic text-base text-[#5a5041] max-w-xs">
                      Independent Rankings, Sovereign Legal Intelligence &amp; Institutional Recognition.
                    </p>
                    <div className="w-12 h-[1px] bg-[#8c6b26]/50 mt-4" />
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ── MODE B: LUXURY LONGFORM EDITORIAL SCROLL READER ── */
            <div className="max-w-4xl mx-auto space-y-12">
              {sortedPages.map((page, idx) => (
                <article
                  key={page.id}
                  id={`mag-chapter-${idx}`}
                  className="scroll-mt-24 bg-gradient-to-b from-[#0b0a08] to-[#060606] border border-[#C5A059]/25 rounded-[3px] p-7 sm:p-10 lg:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-white/[0.08]">
                    <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold">
                      {page.category || "Editorial Feature"}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
                      Chapter {String(page.page_number).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl text-white leading-snug mb-3">
                    {page.heading}
                  </h2>

                  {page.subheading && (
                    <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/85 leading-relaxed mb-4">
                      {page.subheading}
                    </p>
                  )}

                  {page.author && (
                    <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/45 mb-6">
                      By <span className="text-[#E3CDA4]">{page.author}</span>
                    </p>
                  )}

                  {page.imageUrl && (
                    <div className="w-full aspect-[16/8.5] mb-7 rounded-[2px] overflow-hidden border border-[#C5A059]/25">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={page.imageUrl}
                        alt={page.heading}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {page.pullQuote && (
                    <blockquote className="my-7 pl-5 py-1 border-l-2 border-[#C5A059] font-[family-name:var(--font-editorial-serif)] italic text-xl text-[#F3EADA] leading-relaxed">
                      &ldquo;{page.pullQuote}&rdquo;
                    </blockquote>
                  )}

                  <div className="text-sm sm:text-[15.5px] text-white/78 leading-[1.88] font-light space-y-4">
                    {renderEditorialBlocks(page.content, "dark")}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          PRINT-ONLY FULL EDITION FOLIO (Clean A4 Export via Print/Save PDF)
      ════════════════════════════════════════════════════════════════ */}
      <div className="hidden print:block p-10 bg-white text-black space-y-10">
        <div className="border-b-2 border-black pb-6 mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-600 mb-1">
            {edition.issueLabel}
          </p>
          <h1 className="font-serif text-3xl uppercase tracking-wide mb-2">
            {edition.title} — {edition.coverHeadline}
          </h1>
          <p className="font-serif italic text-base text-neutral-700">
            {edition.subtitle}
          </p>
        </div>

        {sortedPages.map((page) => (
          <div key={page.id} className="pb-8 border-b border-neutral-300 break-inside-avoid">
            <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-500 mb-1">
              Page {page.page_number} · {page.category}
            </p>
            <h2 className="font-serif text-xl font-bold mb-1.5">{page.heading}</h2>
            {page.subheading && (
              <p className="font-serif italic text-sm text-neutral-700 mb-3">
                {page.subheading}
              </p>
            )}
            <div className="text-xs leading-[1.8] font-serif space-y-3 whitespace-pre-line">
              {page.content.replace(/\*\*(.*?)\*\*/g, "$1")}
            </div>
          </div>
        ))}
      </div>

      <div className="print:hidden">
        <Footer />
      </div>
    </main>
  );
}
