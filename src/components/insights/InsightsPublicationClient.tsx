"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Feather,
  FileText,
  Loader2,
  Quote,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import {
  calculateReadingTime,
  EDITORIAL_CATEGORIES,
  EditorialArticle,
  EditorialCategory,
  formatEditorialDate,
} from "@/lib/editorialTypes";
import { ArticleBodyRenderer } from "@/components/insights/ArticleBodyRenderer";
import { supabase } from "@/lib/supabase";

interface InsightsPublicationClientProps {
  featured: EditorialArticle | null;
  articles: EditorialArticle[];
}

const PAGE_SIZE = 6;

const COVER_PRESETS = [
  { label: "Grand Counsel Hall", url: "/collections/firm_lobby_hero.jpg" },
  { label: "Classical Pillars", url: "/collections/firm_pillars_monument_new.jpg" },
  { label: "Corporate Monument", url: "/collections/corporate_elite_monument.jpg" },
  { label: "Chamber Rotunda", url: "/collections/hero_hall.jpg" },
];

const INITIAL_SUBMISSION = {
  category: "Articles" as EditorialCategory,
  title: "",
  introduction: "",
  body: "",
  authorName: "",
  authorEmail: "",
  authorDesignation: "",
  authorAffiliation: "",
  authorBio: "",
  coverImage: "/collections/firm_lobby_hero.jpg",
  referencesText: "",
  conflictDisclosure: "",
};

export function InsightsPublicationClient({
  featured,
  articles,
}: InsightsPublicationClientProps) {
  const libraryRef = useRef<HTMLElement>(null);
  const submitSectionRef = useRef<HTMLElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<"All" | EditorialCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest");
  const [currentPage, setCurrentPage] = useState(1);

  // Public Contribution Studio State
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<"compose" | "preview">("compose");
  const [subForm, setSubForm] = useState(INITIAL_SUBMISSION);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    title: string;
    category: string;
  } | null>(null);
  const [signedInToken, setSignedInToken] = useState<string | null>(null);

  // Auto-prefill contributor email if signed in & open studio if `#submit-insight` hash is present
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.access_token) {
        setSignedInToken(session.access_token);
      }
      if (session?.user?.email) {
        setSubForm((prev) => ({
          ...prev,
          authorEmail: prev.authorEmail || session.user.email || "",
        }));
      }
    });

    if (typeof window !== "undefined" && window.location.hash === "#submit-insight") {
      setStudioOpen(true);
      setTimeout(() => {
        submitSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, []);

  const latestEditorial = useMemo(() => {
    const nonFeatured = featured
      ? articles.filter((a) => a.slug !== featured.slug)
      : articles;
    return (nonFeatured.length >= 3 ? nonFeatured : articles).slice(0, 3);
  }, [articles, featured]);

  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = articles.filter((a) => {
      if (selectedCategory !== "All" && a.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        a.title,
        a.introduction,
        a.authorName,
        a.authorDesignation,
        a.authorAffiliation,
        a.category,
        a.body,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      const da = new Date(a.publishedAt || a.createdAt).getTime();
      const db = new Date(b.publishedAt || b.createdAt).getTime();
      return sortOrder === "latest" ? db - da : da - db;
    });
  }, [articles, selectedCategory, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredArchive.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedArchive = filteredArchive.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const scrollToLibrary = (category?: "All" | EditorialCategory) => {
    if (category) {
      setSelectedCategory(category);
      setCurrentPage(1);
    }
    libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openContributionStudio = (defaultCat?: EditorialCategory) => {
    setStudioOpen(true);
    setReceipt(null);
    setSubmitError(null);
    if (defaultCat) {
      setSubForm((prev) => ({ ...prev, category: defaultCat }));
    }
    setTimeout(() => {
      submitSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const wordCount = useMemo(() => {
    return `${subForm.introduction} ${subForm.body}`
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }, [subForm.introduction, subForm.body]);

  const estReadMinutes = useMemo(
    () => calculateReadingTime(subForm.body, subForm.introduction),
    [subForm.body, subForm.introduction]
  );

  const insertBodySnippet = (snippet: string) => {
    setSubForm((prev) => ({
      ...prev,
      body: prev.body ? `${prev.body}\n\n${snippet}` : snippet,
    }));
  };

  const handleUploadCover = async (file: File | undefined) => {
    if (!file) return;
    setSubmitError(null);
    if (!signedInToken) {
      setSubmitError(
        "Sign in to upload a custom image, or select one of our curated architectural cover presets below."
      );
      return;
    }
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/insights/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${signedInToken}` },
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Cover upload failed.");
      setSubForm((prev) => ({ ...prev, coverImage: json.url }));
    } catch (e: any) {
      setSubmitError(e?.message || "Cover upload failed.");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleSubmitContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (signedInToken) {
        headers.Authorization = `Bearer ${signedInToken}`;
      }

      const res = await fetch("/api/insights/submit", {
        method: "POST",
        headers,
        body: JSON.stringify(subForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Submission failed. Please verify all required fields.");
      }

      setReceipt({
        referenceCode: json.referenceCode || "JS-INS-RECEIVED",
        title: subForm.title,
        category: subForm.category,
      });
      setSubForm((prev) => ({
        ...INITIAL_SUBMISSION,
        authorName: prev.authorName,
        authorEmail: prev.authorEmail,
        authorDesignation: prev.authorDesignation,
        authorAffiliation: prev.authorAffiliation,
      }));
    } catch (err: any) {
      setSubmitError(err?.message || "Unable to submit insight right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const container =
    "w-full max-w-[1480px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  const fieldClass =
    "w-full bg-[#050505] border border-white/15 focus:border-[#C5A059] text-white text-xs sm:text-sm px-4 py-3 rounded-[2px] placeholder:text-white/30 focus:outline-none transition-colors";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold mb-1.5";

  return (
    <div className="flex-grow bg-[#040404]">
      {/* ════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL LUXURY MASTHEAD HERO
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#030303] pt-28 md:pt-32 pb-14 lg:pb-16 border-b border-[#C5A059]/20 overflow-hidden">
        {/* Classical Fluted Sanctuary Backdrop */}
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
          <div className="absolute top-1/2 right-[3%] -translate-y-1/2 w-[580px] h-[580px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.16)_0%,rgba(197,160,89,0.04)_44%,transparent_72%)]" />
          <div className="absolute top-[25%] left-[-6%] w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.07)_0%,transparent_70%)]" />
        </div>

        <div className={`${container} relative z-10`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center">
            {/* LEFT 7 COLUMNS: Classical Masthead & Submission CTA */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                  <Feather className="w-3.5 h-3.5" />
                  Official Journal &amp; Dispatches
                </span>
                <span className="hidden sm:inline-block w-5 h-[1px] bg-[#C5A059]/45" />
                <span className="text-[10.5px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold">
                  Independent Perspectives · Informed Voices
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl xl:text-[4.15rem] font-medium leading-[1.06] tracking-[0.06em] uppercase mb-3">
                <span className="text-[#FFFFF0] block mb-1">Insights &amp;</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049] inline-block">
                  Editorial
                  <sup className="text-[0.32em] align-super ml-1.5 text-[#C5A059] font-sans font-semibold tracking-normal">
                    ™
                  </sup>
                </span>
              </h1>

              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/88 tracking-wide mb-5">
                Doctrinal analysis, sovereign legal commentary, and boardroom perspectives shaping modern jurisprudence.
              </p>

              <p className="text-xs sm:text-sm text-white/70 leading-relaxed pl-4 border-l-2 border-[#C5A059]/55 max-w-2xl mb-7 font-light">
                A peer-reviewed publication of The Juris Standard™ presenting original articles, executive summaries, and legal commentary authored by leading practitioners, general counsel, and scholars worldwide.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <button
                  type="button"
                  onClick={() => openContributionStudio()}
                  className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px] cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5" />
                  <span>Submit an Insight / Article</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToLibrary("All")}
                  className="jf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                >
                  <span>Browse Library</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <Link
                  href="/magazine"
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/12 hover:border-[#C5A059]/45 bg-white/[0.02] text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Digital Magazine</span>
                </Link>
              </div>

              {/* 3-Pillar Editorial Console */}
              <div className="grid grid-cols-3 border border-white/[0.09] bg-[#080808]/90 backdrop-blur-md rounded-[2px] divide-x divide-white/[0.08] max-w-2xl">
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    01 · Archive
                  </span>
                  <span className="text-sm sm:text-base font-serif text-white">
                    {articles.length} Dispatches
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    02 · Governance
                  </span>
                  <span className="text-xs sm:text-sm font-serif text-[#E3CDA4]">
                    Editorial Review
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    03 · Contributions
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-serif text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Open
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: Framed Editor's Selection Vitrine */}
            <div className="lg:col-span-5">
              {featured && (
                <article className="group relative border border-[#C5A059]/35 hover:border-[#C5A059]/65 bg-gradient-to-b from-[#0d0b08]/95 via-[#070707]/95 to-[#040404]/95 rounded-[2px] p-5 sm:p-6 shadow-[0_30px_90px_rgba(0,0,0,0.92)] transition-all">
                  {/* 4 Corner Brackets */}
                  <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C5A059]/75 pointer-events-none" />
                  <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C5A059]/75 pointer-events-none" />
                  <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C5A059]/75 pointer-events-none" />
                  <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C5A059]/75 pointer-events-none" />

                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
                    <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
                      <Sparkles className="w-3 h-3" />
                      Editor&apos;s Selection
                    </span>
                    <span className="px-2 py-0.5 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/35 text-[9px] uppercase tracking-[0.18em] text-[#E3CDA4] font-semibold">
                      {featured.category}
                    </span>
                  </div>

                  <Link
                    href={`/insights/${featured.slug}`}
                    className="block relative aspect-[16/9.5] rounded-[2px] overflow-hidden mb-4 border border-white/10 bg-black"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featured.coverImage || "/collections/firm_lobby_hero.jpg"}
                      alt={featured.title}
                      className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  </Link>

                  <div className="flex items-center gap-2.5 text-[10px] uppercase tracking-[0.18em] text-white/45 mb-2">
                    <span>{formatEditorialDate(featured.publishedAt)}</span>
                    <span>&middot;</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#C5A059]" />
                      {featured.readingTimeMinutes} min read
                    </span>
                  </div>

                  <Link href={`/insights/${featured.slug}`}>
                    <h2 className="font-serif text-xl sm:text-2xl text-white group-hover:text-[#F3EADA] leading-snug mb-2.5 transition-colors">
                      {featured.title}
                    </h2>
                  </Link>

                  <p className="text-xs sm:text-[13.5px] text-white/65 leading-[1.7] font-light line-clamp-3 mb-5">
                    {featured.introduction}
                  </p>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-white/90 font-medium truncate">
                        {featured.authorName}
                      </p>
                      {(featured.authorDesignation || featured.authorAffiliation) && (
                        <p className="text-[10.5px] text-white/45 truncate">
                          {[featured.authorDesignation, featured.authorAffiliation]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/insights/${featured.slug}`}
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#E3CDA4] font-semibold group-hover:translate-x-0.5 transition-transform shrink-0"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
                    </Link>
                  </div>
                </article>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. RECENT EDITORIAL DISPATCHES
      ════════════════════════════════════════════════════════════════ */}
      {latestEditorial.length > 0 && (
        <section className="py-16 md:py-20 border-b border-white/[0.07] bg-[#060605]">
          <div className={container}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
                  Recent Dispatches
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal tracking-wide uppercase">
                  Latest Editorial Perspectives
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {EDITORIAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => scrollToLibrary(cat)}
                    className="px-3.5 py-2 rounded-[2px] bg-white/[0.02] border border-white/10 hover:border-[#C5A059]/50 text-[10px] uppercase tracking-[0.18em] text-white/65 hover:text-[#E3CDA4] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestEditorial.map((article) => (
                <article
                  key={article.slug}
                  className="group flex flex-col justify-between rounded-[2px] overflow-hidden bg-gradient-to-b from-[#0d0c09] to-[#060606] border border-white/[0.08] hover:border-[#C5A059]/50 hover:-translate-y-0.5 transition-all duration-300 shadow-[0_18px_45px_rgba(0,0,0,0.75)]"
                >
                  <div>
                    <div className="h-[2px] w-full bg-gradient-to-r from-[#C5A059]/80 via-[#E3CDA4]/50 to-transparent" />
                    <Link
                      href={`/insights/${article.slug}`}
                      className="relative block aspect-[16/10] overflow-hidden bg-[#090909]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.coverImage || "/collections/hero_hall.jpg"}
                        alt={article.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-[1.02] transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c09] via-transparent to-transparent" />
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-[2px] bg-black/80 backdrop-blur-md border border-[#C5A059]/40 text-[9.5px] uppercase tracking-[0.2em] text-[#E3CDA4] font-semibold">
                        {article.category}
                      </span>
                    </Link>

                    <div className="p-6">
                      <div className="flex items-center gap-2.5 text-[10px] uppercase tracking-[0.18em] text-white/45 mb-3">
                        <span>{formatEditorialDate(article.publishedAt)}</span>
                        <span>&middot;</span>
                        <span>{article.readingTimeMinutes} min read</span>
                      </div>

                      <Link href={`/insights/${article.slug}`}>
                        <h3 className="font-serif text-xl text-white leading-[1.32] group-hover:text-[#F3EADA] transition-colors mb-3 line-clamp-2">
                          {article.title}
                        </h3>
                      </Link>

                      <p className="text-[13.5px] leading-[1.72] text-white/65 font-light line-clamp-3">
                        {article.introduction}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-white/[0.06] bg-[#050505]/60 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-white/90 font-medium truncate">
                        {article.authorName}
                      </p>
                      {article.authorAffiliation && (
                        <p className="text-[10.5px] text-[#C5A059]/80 truncate">
                          {article.authorAffiliation}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/insights/${article.slug}`}
                      className="text-[10px] uppercase tracking-[0.2em] text-[#E3CDA4] inline-flex items-center gap-1 shrink-0 font-semibold"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          3. PUBLIC CONTRIBUTION BANNER & INTERACTIVE SUBMISSION STUDIO
      ════════════════════════════════════════════════════════════════ */}
      <section
        ref={submitSectionRef}
        id="submit-insight"
        className="py-14 md:py-16 border-b border-white/[0.07] bg-[#040404] scroll-mt-24"
      >
        <div className={container}>
          <div className="rounded-[3px] border border-[#C5A059]/35 bg-gradient-to-br from-[#0e0c08] via-[#080807] to-[#040404] shadow-[0_28px_80px_rgba(0,0,0,0.88)] overflow-hidden">
            <div className="h-[2px] w-full bg-gradient-to-r from-[#8D6E35] via-[#E3CDA4] to-[#8D6E35]" />

            {/* Invitation Header Strip */}
            <div className="p-7 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2.5 text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold mb-2">
                  <Feather className="w-3.5 h-3.5" />
                  <span>Call for Legal Perspectives &amp; Executive Summaries</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white tracking-wide mb-2.5">
                  Contribute an Insight, Executive Summary or Article
                </h2>
                <p className="text-xs sm:text-sm text-white/65 leading-relaxed font-light">
                  Law firm partners, general counsel, litigators, scholars, and legal technology leaders are invited to submit original{" "}
                  <strong className="text-[#E3CDA4] font-medium">Articles</strong>,{" "}
                  <strong className="text-[#E3CDA4] font-medium">Thought Leadership Essays</strong>, or concise{" "}
                  <strong className="text-[#E3CDA4] font-medium">Case Summaries &amp; Commentary</strong>. Every submission is reviewed by The Juris Standard™ Editorial Desk prior to publication.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStudioOpen((prev) => !prev);
                    setReceipt(null);
                  }}
                  className="jf-btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5" />
                  <span>{studioOpen ? "Close Submission Studio" : "Write & Submit Insight"}</span>
                </button>
              </div>
            </div>

            {/* Expandable Contribution Studio */}
            {studioOpen && (
              <div className="border-t border-white/[0.08] bg-[#060606] p-6 sm:p-8 lg:p-10">
                {receipt ? (
                  /* ── SUBMISSION CONFIRMATION RECEIPT ── */
                  <div className="max-w-2xl mx-auto py-8 text-center flex flex-col items-center">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/12 border border-emerald-400/40 flex items-center justify-center mb-5">
                      <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold mb-2">
                      Editorial Desk Receipt · {receipt.referenceCode}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl text-white mb-3">
                      Submission Received for Editorial Review
                    </h3>
                    <p className="text-xs sm:text-sm text-white/65 leading-relaxed max-w-lg mb-6 font-light">
                      Thank you for contributing{" "}
                      <strong className="text-white font-medium">&ldquo;{receipt.title}&rdquo;</strong> under{" "}
                      <strong className="text-[#E3CDA4] font-medium">{receipt.category}</strong>. Our Editorial Desk reviews all manuscripts for doctrinal accuracy, independence, and institutional relevance before publishing to the live library.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setReceipt(null);
                          setStudioTab("compose");
                        }}
                        className="jf-btn-primary inline-flex items-center gap-2 px-6 py-3 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                      >
                        <span>Submit Another Dispatch</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudioOpen(false)}
                        className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                      >
                        <span>Return to Library</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ── INTERACTIVE COMPOSE & LIVE PREVIEW FORM ── */
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-7 border-b border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setStudioTab("compose")}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.18em] font-semibold border cursor-pointer ${
                            studioTab === "compose"
                              ? "bg-[#C5A059]/20 border-[#C5A059] text-[#F3EADA]"
                              : "border-white/10 text-white/55 hover:text-white"
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>1. Compose Manuscript</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudioTab("preview")}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.18em] font-semibold border cursor-pointer ${
                            studioTab === "preview"
                              ? "bg-[#C5A059]/20 border-[#C5A059] text-[#F3EADA]"
                              : "border-white/10 text-white/55 hover:text-white"
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>2. Live Publication Preview</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-[10.5px] uppercase tracking-[0.18em] text-white/45">
                        <span>{wordCount} Words</span>
                        <span>&middot;</span>
                        <span className="text-[#E3CDA4]">~{estReadMinutes} Min Read</span>
                      </div>
                    </div>

                    {studioTab === "compose" ? (
                      <form onSubmit={handleSubmitContribution} className="space-y-6">
                        {/* Rubric Selector */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {(
                            [
                              {
                                cat: "Articles" as EditorialCategory,
                                sub: "In-depth legal analysis, doctrinal developments & cross-border practice.",
                              },
                              {
                                cat: "Thought Leadership" as EditorialCategory,
                                sub: "Strategic boardroom essays, governance & future of the legal profession.",
                              },
                              {
                                cat: "Commentary" as EditorialCategory,
                                sub: "Concise executive summaries, case notes & timely regulatory dispatches.",
                              },
                            ] as const
                          ).map(({ cat, sub }) => {
                            const active = subForm.category === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setSubForm({ ...subForm, category: cat })}
                                className={`p-4 text-left rounded-[2px] border transition-all cursor-pointer ${
                                  active
                                    ? "bg-[#C5A059]/14 border-[#C5A059] shadow-[0_0_25px_rgba(197,160,89,0.12)]"
                                    : "bg-[#040404] border-white/10 hover:border-white/25"
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs uppercase tracking-[0.18em] font-semibold text-white">
                                    {cat}
                                  </span>
                                  {active && (
                                    <Check className="w-3.5 h-3.5 text-[#E3CDA4]" />
                                  )}
                                </div>
                                <p className="text-[11px] text-white/50 font-light leading-relaxed">
                                  {sub}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        {/* Title & Summary */}
                        <div className="grid grid-cols-1 gap-5">
                          <div>
                            <label className={labelClass}>
                              Insight / Article Headline *
                            </label>
                            <input
                              type="text"
                              required
                              value={subForm.title}
                              onChange={(e) =>
                                setSubForm({ ...subForm, title: e.target.value })
                              }
                              placeholder="e.g. Sovereign Immunity and Award Enforcement in Multi-Seat Arbitrations"
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
                                Executive Summary / Abstract *
                              </label>
                              <span className="text-[10px] text-white/40">
                                {subForm.introduction.length} chars
                              </span>
                            </div>
                            <textarea
                              rows={3}
                              required
                              value={subForm.introduction}
                              onChange={(e) =>
                                setSubForm({ ...subForm, introduction: e.target.value })
                              }
                              placeholder="Provide a clear 2–4 sentence executive summary outlining the central thesis or legal takeaway..."
                              className={fieldClass}
                            />
                          </div>

                          {/* Full Body with Quick Formatting Bar */}
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <label className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
                                Full Article / Analysis Body *
                              </label>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => insertBodySnippet("## Section Heading")}
                                  className="px-2.5 py-1 bg-white/[0.04] hover:bg-[#C5A059]/15 border border-white/10 text-[10px] text-white/75 rounded-[2px] cursor-pointer"
                                >
                                  + Heading
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    insertBodySnippet(
                                      "> Key legal principle or highlighted pull quote."
                                    )
                                  }
                                  className="px-2.5 py-1 bg-white/[0.04] hover:bg-[#C5A059]/15 border border-white/10 text-[10px] text-white/75 rounded-[2px] cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Quote className="w-2.5 h-2.5 text-[#C5A059]" />
                                  Pull Quote
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    insertBodySnippet("- Key takeaway or doctrinal point")
                                  }
                                  className="px-2.5 py-1 bg-white/[0.04] hover:bg-[#C5A059]/15 border border-white/10 text-[10px] text-white/75 rounded-[2px] cursor-pointer"
                                >
                                  + Bullet List
                                </button>
                              </div>
                            </div>
                            <textarea
                              rows={11}
                              required
                              value={subForm.body}
                              onChange={(e) =>
                                setSubForm({ ...subForm, body: e.target.value })
                              }
                              placeholder={`## I. Context & Legal Question\nWrite your full analysis, summary or article here. Use '## ' for section headings, '> ' for highlighted pull quotes, and '- ' for bullet points...`}
                              className={`${fieldClass} leading-relaxed`}
                            />
                          </div>
                        </div>

                        {/* Author Credentials */}
                        <div className="p-5 bg-[#040404] border border-white/[0.08] rounded-[2px] space-y-4">
                          <span className="text-[10px] uppercase tracking-[0.24em] text-[#E3CDA4] font-semibold block pb-2 border-b border-white/[0.07]">
                            Author &amp; Attribution Details
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={labelClass}>Author Full Name *</label>
                              <input
                                type="text"
                                required
                                value={subForm.authorName}
                                onChange={(e) =>
                                  setSubForm({ ...subForm, authorName: e.target.value })
                                }
                                placeholder="e.g. Rohan Mehta, Senior Partner"
                                className={fieldClass}
                              />
                            </div>

                            <div>
                              <label className={labelClass}>
                                Professional Email (For Editorial Correspondence) *
                              </label>
                              <input
                                type="email"
                                required
                                value={subForm.authorEmail}
                                onChange={(e) =>
                                  setSubForm({ ...subForm, authorEmail: e.target.value })
                                }
                                placeholder="name@lawfirm.com"
                                className={fieldClass}
                              />
                            </div>

                            <div>
                              <label className={labelClass}>Designation / Title</label>
                              <input
                                type="text"
                                value={subForm.authorDesignation}
                                onChange={(e) =>
                                  setSubForm({
                                    ...subForm,
                                    authorDesignation: e.target.value,
                                  })
                                }
                                placeholder="e.g. Partner, International Disputes"
                                className={fieldClass}
                              />
                            </div>

                            <div>
                              <label className={labelClass}>
                                Firm / Chambers / Institution
                              </label>
                              <input
                                type="text"
                                value={subForm.authorAffiliation}
                                onChange={(e) =>
                                  setSubForm({
                                    ...subForm,
                                    authorAffiliation: e.target.value,
                                  })
                                }
                                placeholder="e.g. Khaitan & Co, Mumbai"
                                className={fieldClass}
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className={labelClass}>
                                Brief Author Biography (Optional)
                              </label>
                              <input
                                type="text"
                                value={subForm.authorBio}
                                onChange={(e) =>
                                  setSubForm({ ...subForm, authorBio: e.target.value })
                                }
                                placeholder="One-line note on practice focus or academic affiliation..."
                                className={fieldClass}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Cover Visual & Citations */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                          <div className="p-5 bg-[#040404] border border-white/[0.08] rounded-[2px]">
                            <label className={labelClass}>Cover Visual</label>
                            <input
                              ref={coverInputRef}
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => handleUploadCover(e.target.files?.[0])}
                            />
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              {COVER_PRESETS.map((p) => (
                                <button
                                  key={p.url}
                                  type="button"
                                  onClick={() =>
                                    setSubForm({ ...subForm, coverImage: p.url })
                                  }
                                  className={`px-3 py-1.5 text-[10px] uppercase tracking-wider rounded-[2px] border cursor-pointer ${
                                    subForm.coverImage === p.url
                                      ? "border-[#C5A059] bg-[#C5A059]/15 text-[#F3EADA]"
                                      : "border-white/10 bg-black text-white/55 hover:text-white"
                                  }`}
                                >
                                  {p.label}
                                </button>
                              ))}

                              {signedInToken && (
                                <button
                                  type="button"
                                  disabled={uploadingCover}
                                  onClick={() => coverInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C5A059]/15 border border-[#C5A059]/45 text-[10px] uppercase tracking-wider text-[#E3CDA4] rounded-[2px] cursor-pointer"
                                >
                                  {uploadingCover ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <UploadCloud className="w-3 h-3" />
                                  )}
                                  <span>Upload Custom</span>
                                </button>
                              )}
                            </div>
                            <div className="w-full h-28 rounded-[2px] overflow-hidden border border-white/10 bg-black">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={subForm.coverImage}
                                alt="Selected Cover"
                                className="w-full h-full object-cover opacity-85"
                              />
                            </div>
                          </div>

                          <div className="p-5 bg-[#040404] border border-white/[0.08] rounded-[2px] space-y-3">
                            <div>
                              <label className={labelClass}>
                                Citations / Authorities (Optional, one per line)
                              </label>
                              <textarea
                                rows={3}
                                value={subForm.referencesText}
                                onChange={(e) =>
                                  setSubForm({
                                    ...subForm,
                                    referencesText: e.target.value,
                                  })
                                }
                                placeholder="e.g. UNCITRAL Model Law on International Commercial Arbitration..."
                                className={fieldClass}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>
                                Conflict-of-Interest Disclosure (Optional)
                              </label>
                              <input
                                type="text"
                                value={subForm.conflictDisclosure}
                                onChange={(e) =>
                                  setSubForm({
                                    ...subForm,
                                    conflictDisclosure: e.target.value,
                                  })
                                }
                                placeholder="Defaults to: No external commercial conflicts declared."
                                className={fieldClass}
                              />
                            </div>
                          </div>
                        </div>

                        {submitError && (
                          <div className="p-3.5 bg-red-500/10 border border-red-500/35 rounded-[2px] flex items-center gap-2.5 text-xs text-red-300">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{submitError}</span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/[0.08]">
                          <p className="text-[11px] text-white/45 font-light flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
                            <span>
                              Submissions enter the Juris Standard™ Editorial Review queue prior to public release.
                            </span>
                          </p>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setStudioTab("preview")}
                              className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>

                            <button
                              type="submit"
                              disabled={submitting}
                              className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                            >
                              {submitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Send className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {submitting
                                  ? "Submitting Manuscript..."
                                  : "Submit for Editorial Review"}
                              </span>
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : (
                      /* ── LIVE PUBLICATION PREVIEW TAB ── */
                      <div className="max-w-3xl mx-auto py-4">
                        <div className="p-7 sm:p-10 bg-[#080807] border border-[#C5A059]/25 rounded-[3px]">
                          <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] mb-4">
                            <span className="px-2.5 py-1 bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#E3CDA4] font-semibold rounded-[2px]">
                              {subForm.category}
                            </span>
                            <span className="text-white/45">
                              ~{estReadMinutes} min read
                            </span>
                          </div>

                          <h2 className="font-serif text-2xl sm:text-3xl text-white leading-snug mb-4">
                            {subForm.title || "Your Insight Headline Will Appear Here"}
                          </h2>

                          <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg text-[#E3CDA4]/88 leading-relaxed mb-6 pb-6 border-b border-white/[0.08]">
                            {subForm.introduction ||
                              "Your executive summary / abstract will appear here as the editorial standfirst."}
                          </p>

                          <div className="mb-6 text-xs text-white/60">
                            By{" "}
                            <strong className="text-white">
                              {subForm.authorName || "Author Name"}
                            </strong>
                            {subForm.authorDesignation || subForm.authorAffiliation
                              ? ` · ${[
                                  subForm.authorDesignation,
                                  subForm.authorAffiliation,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}`
                              : ""}
                          </div>

                          {subForm.body ? (
                            <ArticleBodyRenderer body={subForm.body} />
                          ) : (
                            <p className="text-xs text-white/40 italic">
                              Begin writing in the Compose tab to preview your formatted article body.
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => setStudioTab("compose")}
                            className="jf-btn-outline inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                          >
                            <span>Back to Compose &amp; Submit</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          4. PUBLICATION LIBRARY (ARCHIVE, SEARCH, FILTER, SORT, PAGINATION)
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="publication-library"
        ref={libraryRef}
        className="py-16 md:py-24 scroll-mt-20"
      >
        <div className={container}>
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
                Complete Index of Dispatches
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal tracking-wide uppercase">
                Publication Library
              </h2>
            </div>
            <p className="text-xs text-white/45 uppercase tracking-[0.16em]">
              Showing {filteredArchive.length}{" "}
              {filteredArchive.length === 1 ? "publication" : "publications"}
            </p>
          </div>

          {/* Filter, Search & Sort Bar */}
          <div className="p-4 md:p-5 rounded-[2px] bg-[#090806] border border-[#C5A059]/22 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", ...EDITORIAL_CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCurrentPage(1);
                    }}
                    className={`px-3.5 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      active
                        ? "bg-[#C5A059]/18 border border-[#C5A059]/60 text-[#F3EADA] font-semibold"
                        : "bg-transparent border border-white/[0.08] text-white/60 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {cat === "All" ? "All Publications" : cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative min-w-[240px] sm:min-w-[280px]">
                <Search className="w-3.5 h-3.5 text-[#C5A059] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search title, author or keyword..."
                  className="w-full bg-[#050505] border border-white/12 focus:border-[#C5A059]/55 rounded-[2px] pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label="Sort publications"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value as "latest" | "oldest");
                  setCurrentPage(1);
                }}
                className="bg-[#050505] border border-white/12 focus:border-[#C5A059]/55 rounded-[2px] px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] text-white/80 focus:outline-none cursor-pointer"
              >
                <option value="latest">Sort: Latest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>
          </div>

          {/* Archive Listing */}
          {paginatedArchive.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-[2px] bg-[#090908] border border-white/[0.07]">
              <BookOpen
                className="w-7 h-7 text-[#C5A059]/50 mx-auto mb-3"
                strokeWidth={1.3}
              />
              <p className="text-sm text-white/70 mb-2">
                No publications match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="text-[11px] uppercase tracking-[0.2em] text-[#C5A059] hover:text-[#E3CDA4] underline underline-offset-4 cursor-pointer"
              >
                Reset Search &amp; Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {paginatedArchive.map((article) => (
                <article
                  key={article.slug}
                  className="group py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-5 max-w-4xl">
                    <Link
                      href={`/insights/${article.slug}`}
                      className="w-full sm:w-48 aspect-[16/10] rounded-[2px] overflow-hidden bg-[#0c0c0c] border border-white/10 group-hover:border-[#C5A059]/45 shrink-0 block transition-colors"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.coverImage || "/collections/hero_hall.jpg"}
                        alt={article.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                    </Link>

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-[10px] uppercase tracking-[0.2em] mb-2">
                        <span className="text-[#C5A059] font-semibold">
                          {article.category}
                        </span>
                        <span className="text-white/25">&middot;</span>
                        <span className="text-white/45">
                          {formatEditorialDate(article.publishedAt)}
                        </span>
                        <span className="text-white/25">&middot;</span>
                        <span className="text-white/45">
                          {article.readingTimeMinutes} min read
                        </span>
                      </div>

                      <Link href={`/insights/${article.slug}`}>
                        <h3 className="font-serif text-xl text-white group-hover:text-[#F3EADA] transition-colors mb-2">
                          {article.title}
                        </h3>
                      </Link>

                      <p className="text-[13.5px] text-white/65 font-light leading-[1.68] line-clamp-2 mb-2.5">
                        {article.introduction}
                      </p>

                      <p className="text-xs text-white/50">
                        <span className="text-white/85 font-medium">
                          {article.authorName}
                        </span>
                        {article.authorAffiliation
                          ? ` · ${article.authorAffiliation}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/insights/${article.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border border-white/12 group-hover:border-[#C5A059]/55 text-[10.5px] uppercase tracking-[0.18em] text-white/75 group-hover:text-[#E3CDA4] transition-colors shrink-0"
                  >
                    <span>Read Dispatch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-white/12 disabled:opacity-35 hover:border-[#C5A059]/45 text-[11px] uppercase tracking-[0.18em] text-white/75 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <span className="text-xs text-white/55 tracking-widest uppercase">
                Page {safePage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-white/12 disabled:opacity-35 hover:border-[#C5A059]/45 text-[11px] uppercase tracking-[0.18em] text-white/75 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Editorial Principles Footer Card */}
          <div className="mt-16 p-7 md:p-9 rounded-[2px] bg-gradient-to-r from-[#0c0a07] via-[#080807] to-[#0c0a07] border border-[#C5A059]/22 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2 flex items-center gap-2">
                <Scale className="w-3.5 h-3.5" />
                Editorial Standards &amp; Independence
              </span>
              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg md:text-xl text-[#F2EEE4] leading-[1.6]">
                Every contribution published in Insights &amp; Editorial™ is selected solely on doctrinal merit, analytical clarity, and relevance to legal practitioners—never commercial sponsorship.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openContributionStudio()}
              className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] shrink-0 cursor-pointer"
            >
              <Feather className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Submit Manuscript</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
