"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
} from "lucide-react";
import {
  EDITORIAL_CATEGORIES,
  EditorialArticle,
  EditorialCategory,
  formatEditorialDate,
} from "@/lib/editorialTypes";

interface InsightsPublicationClientProps {
  featured: EditorialArticle | null;
  articles: EditorialArticle[];
}

const PAGE_SIZE = 6;

export function InsightsPublicationClient({
  featured,
  articles,
}: InsightsPublicationClientProps) {
  const libraryRef = useRef<HTMLElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<"All" | EditorialCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest");
  const [currentPage, setCurrentPage] = useState(1);

  const latestEditorial = useMemo(() => {
    // Show up to 3 most recent published articles (excluding featured if there are plenty, or including if <= 3)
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

    const sorted = [...list].sort((a, b) => {
      const da = new Date(a.publishedAt || a.createdAt).getTime();
      const db = new Date(b.publishedAt || b.createdAt).getTime();
      return sortOrder === "latest" ? db - da : da - db;
    });

    return sorted;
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

  const container =
    "w-full max-w-[1320px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  return (
    <div className="flex-grow">
      {/* ════════════════════════════════════════════════════════════════
          A. CONCISE EDITORIAL INTRODUCTION
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-32 pb-12 md:pt-36 md:pb-14 border-b border-white/[0.07]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(203,170,105,0.07)_0%,transparent_65%)] pointer-events-none" />
        <div className={`${container} relative z-10`}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-3.5">
                <span className="w-7 h-[1px] bg-[#CBAA69]" />
                <span className="text-[10.5px] uppercase tracking-[0.26em] text-[#CBAA69] font-semibold">
                  Independent Perspectives. Informed Voices. Ideas That Matter.
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-light tracking-wide text-white uppercase mb-4">
                INSIGHTS &amp; EDITORIAL
              </h1>

              <p className="text-[15px] md:text-[16px] leading-[1.72] text-white/72 font-light">
                A considered publication of Juris Standard presenting legal
                thought, professional perspectives and ideas shaping the
                evolving legal landscape.
              </p>
            </div>

            {/* Direct Category Quick-Jumps */}
            <div className="flex flex-wrap items-center gap-2">
              {EDITORIAL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => scrollToLibrary(cat)}
                  className="px-3.5 py-2 rounded-[2px] bg-[#0c0b09] border border-white/10 hover:border-[#CBAA69]/45 text-[10.5px] uppercase tracking-[0.18em] text-white/70 hover:text-[#E6C989] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          B. EDITOR'S SELECTION
      ════════════════════════════════════════════════════════════════ */}
      {featured && (
        <section className="py-14 md:py-16 border-b border-white/[0.06]">
          <div className={container}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#CBAA69]" />
                <span className="text-[11px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold">
                  Editor&apos;s Selection
                </span>
              </div>
              <span className="text-[10.5px] uppercase tracking-[0.2em] text-white/40 hidden sm:inline">
                Featured Publication
              </span>
            </div>

            <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-[3px] overflow-hidden bg-gradient-to-b from-[#11100c] to-[#090806] border border-[#CBAA69]/25 hover:border-[#CBAA69]/50 transition-colors">
              {/* Cover Image */}
              <Link
                href={`/insights/${featured.slug}`}
                className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[380px] overflow-hidden bg-[#0a0a0a] block"
              >
                <img
                  src={featured.coverImage || "/collections/firm_lobby_hero.jpg"}
                  alt={featured.title}
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-95 group-hover:scale-[1.015] transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0d0c09]/90" />
              </Link>

              {/* Editorial Summary */}
              <div className="lg:col-span-6 p-7 sm:p-9 lg:p-11 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-4 text-[10.5px] uppercase tracking-[0.2em]">
                    <span className="px-2.5 py-1 rounded-[2px] bg-[#CBAA69]/12 border border-[#CBAA69]/35 text-[#E6C989] font-semibold">
                      {featured.category}
                    </span>
                    <span className="text-white/45">
                      {formatEditorialDate(featured.publishedAt)}
                    </span>
                    <span className="text-white/25">&middot;</span>
                    <span className="inline-flex items-center gap-1 text-white/50">
                      <Clock className="w-3 h-3 text-[#CBAA69]/80" />
                      {featured.readingTimeMinutes} min read
                    </span>
                  </div>

                  <Link href={`/insights/${featured.slug}`}>
                    <h2 className="font-serif text-2xl sm:text-3xl lg:text-[2.05rem] font-light leading-[1.24] text-white group-hover:text-[#F3E3BE] transition-colors mb-4">
                      {featured.title}
                    </h2>
                  </Link>

                  <p className="text-[15px] leading-[1.75] text-white/70 font-light mb-6 line-clamp-4">
                    {featured.introduction}
                  </p>
                </div>

                <div className="pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-white/90 font-medium">
                      {featured.authorName}
                    </p>
                    {(featured.authorDesignation || featured.authorAffiliation) && (
                      <p className="text-xs text-white/45 font-light mt-0.5">
                        {[featured.authorDesignation, featured.authorAffiliation]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/insights/${featured.slug}`}
                    className="jf-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.22em] rounded-[2px] self-start sm:self-auto shrink-0"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          C. LATEST EDITORIAL
      ════════════════════════════════════════════════════════════════ */}
      {latestEditorial.length > 0 && (
        <section className="py-16 md:py-20 border-b border-white/[0.06] bg-[#070706]">
          <div className={container}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-2">
                  Recent Dispatches
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-wide uppercase">
                  Latest Editorial
                </h2>
              </div>

              <button
                type="button"
                onClick={() => scrollToLibrary("All")}
                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#CBAA69] hover:text-[#E6C989] font-medium transition-colors cursor-pointer self-start sm:self-auto"
              >
                <span>View All Publications</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestEditorial.map((article) => (
                <article
                  key={article.slug}
                  className="group flex flex-col justify-between rounded-[3px] overflow-hidden bg-[#0c0b09] border border-white/[0.08] hover:border-[#CBAA69]/40 transition-colors"
                >
                  <div>
                    <Link
                      href={`/insights/${article.slug}`}
                      className="relative block aspect-[16/10] overflow-hidden bg-[#090909]"
                    >
                      <img
                        src={article.coverImage || "/collections/hero_hall.jpg"}
                        alt={article.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-[1.02] transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b09] via-transparent to-transparent" />
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-[2px] bg-black/75 backdrop-blur-md border border-[#CBAA69]/35 text-[9.5px] uppercase tracking-[0.2em] text-[#E6C989] font-semibold">
                        {article.category}
                      </span>
                    </Link>

                    <div className="p-6">
                      <div className="flex items-center gap-2.5 text-[10.5px] uppercase tracking-[0.16em] text-white/45 mb-3">
                        <span>{formatEditorialDate(article.publishedAt)}</span>
                        <span>&middot;</span>
                        <span>{article.readingTimeMinutes} min read</span>
                      </div>

                      <Link href={`/insights/${article.slug}`}>
                        <h3 className="font-serif text-xl text-white font-light leading-[1.32] group-hover:text-[#F0DFB8] transition-colors mb-3 line-clamp-2">
                          {article.title}
                        </h3>
                      </Link>

                      <p className="text-[14px] leading-[1.7] text-white/65 font-light line-clamp-3">
                        {article.introduction}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-white/85 font-medium truncate">
                        {article.authorName}
                      </p>
                      {article.authorAffiliation && (
                        <p className="text-[11px] text-white/40 truncate">
                          {article.authorAffiliation}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/insights/${article.slug}`}
                      className="text-[10.5px] uppercase tracking-[0.18em] text-[#CBAA69] group-hover:text-[#E6C989] inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          D. EDITORIAL APPROACH STATEMENT
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-12 md:py-14 border-b border-white/[0.06]">
        <div className={container}>
          <div className="p-7 md:p-9 rounded-[3px] bg-gradient-to-r from-[#0f0d09] via-[#0b0a08] to-[#0f0d09] border border-[#CBAA69]/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-2">
                Editorial Approach
              </span>
              <p className="font-serif text-lg md:text-xl text-[#F2EEE4] font-light leading-[1.6]">
                Juris Standard presents original, informed and professionally
                relevant perspectives through a considered editorial process
                guided by accuracy, independence, merit and integrity.
              </p>
            </div>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-white/65 hover:text-[#CBAA69] transition-colors shrink-0"
            >
              <span>Institutional Principles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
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
          <div className="mb-8">
            <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-2">
              Archive
            </span>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-wide uppercase">
                Publication Library
              </h2>
              <p className="text-xs text-white/45">
                Showing {filteredArchive.length}{" "}
                {filteredArchive.length === 1 ? "publication" : "publications"}
              </p>
            </div>
          </div>

          {/* Filter, Search & Sort Bar */}
          <div className="p-4 md:p-5 rounded-[3px] bg-[#0b0a08] border border-white/10 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Category Tabs */}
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
                        ? "bg-[#CBAA69]/18 border border-[#CBAA69]/55 text-[#F0DFB8] font-semibold"
                        : "bg-transparent border border-white/[0.08] text-white/60 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {cat === "All" ? "All Publications" : cat}
                  </button>
                );
              })}
            </div>

            {/* Search + Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative min-w-[240px] sm:min-w-[280px]">
                <Search className="w-3.5 h-3.5 text-[#CBAA69] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search title, author or keyword..."
                  className="w-full bg-[#060605] border border-white/12 focus:border-[#CBAA69]/55 rounded-[2px] pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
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
                className="bg-[#060605] border border-white/12 focus:border-[#CBAA69]/55 rounded-[2px] px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] text-white/80 focus:outline-none cursor-pointer"
              >
                <option value="latest">Sort: Latest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>
          </div>

          {/* Archive Listing */}
          {paginatedArchive.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-[3px] bg-[#0a0a08] border border-white/[0.07]">
              <BookOpen
                className="w-7 h-7 text-[#CBAA69]/50 mx-auto mb-3"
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
                className="text-[11px] uppercase tracking-[0.2em] text-[#CBAA69] hover:text-[#E6C989] underline underline-offset-4 cursor-pointer"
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
                      className="w-full sm:w-44 aspect-[16/10] rounded-[2px] overflow-hidden bg-[#0c0c0c] border border-white/10 shrink-0 block"
                    >
                      <img
                        src={article.coverImage || "/collections/hero_hall.jpg"}
                        alt={article.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                    </Link>

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-[10px] uppercase tracking-[0.2em] mb-2">
                        <span className="text-[#CBAA69] font-semibold">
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
                        <h3 className="font-serif text-xl text-white font-light group-hover:text-[#F0DFB8] transition-colors mb-2">
                          {article.title}
                        </h3>
                      </Link>

                      <p className="text-[14px] text-white/65 font-light leading-[1.68] line-clamp-2 mb-2.5">
                        {article.introduction}
                      </p>

                      <p className="text-xs text-white/50">
                        <span className="text-white/80 font-medium">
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
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[2px] border border-white/12 group-hover:border-[#CBAA69]/50 text-[10.5px] uppercase tracking-[0.18em] text-white/75 group-hover:text-[#E6C989] transition-colors shrink-0"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          )}

          {/* Simple Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-white/12 disabled:opacity-35 hover:border-[#CBAA69]/45 text-[11px] uppercase tracking-[0.18em] text-white/75 cursor-pointer disabled:cursor-not-allowed"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-white/12 disabled:opacity-35 hover:border-[#CBAA69]/45 text-[11px] uppercase tracking-[0.18em] text-white/75 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
