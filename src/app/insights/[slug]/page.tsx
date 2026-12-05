import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, BookOpen } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublishedArticleBySlug } from "@/lib/editorialServer";
import {
  computeSeoMetadata,
  extractTableOfContents,
  formatEditorialDate,
  getRelatedArticles,
} from "@/lib/editorialTypes";
import { ArticleBodyRenderer } from "@/components/insights/ArticleBodyRenderer";
import { ShareArticleBar } from "@/components/insights/ShareArticleBar";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jurisstandard.com"
).replace(/\/+$/, "");

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getPublishedArticleBySlug(slug);
  if (!article) {
    return {
      title: "Publication Not Found | Juris Standard",
    };
  }

  const seo = computeSeoMetadata(article);
  const canonicalUrl = `${SITE_URL}/insights/${article.slug}`;
  const ogImage = article.coverImage?.startsWith("http")
    ? article.coverImage
    : `${SITE_URL}${article.coverImage || "/collections/firm_lobby_hero.jpg"}`;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: canonicalUrl,
    },
    authors: [{ name: article.authorName }],
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: seo.title,
      description: seo.description,
      publishedTime: article.publishedAt || article.createdAt,
      modifiedTime: article.updatedAt,
      authors: [article.authorName],
      section: article.category,
      images: [{ url: ogImage, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [ogImage],
    },
  };
}

export default async function IndividualArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { article, allPublished } = await getPublishedArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const toc = extractTableOfContents(article.body);
  const showToc = toc.length >= 2;
  const related = getRelatedArticles(article, allPublished, 3);
  const canonicalUrl = `${SITE_URL}/insights/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.introduction,
    articleSection: article.category,
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: canonicalUrl,
    author: {
      "@type": "Person",
      name: article.authorName,
      jobTitle: article.authorDesignation || undefined,
    },
    publisher: {
      "@type": "Organization",
      name: "Juris Standard",
      url: SITE_URL,
    },
  };

  const container =
    "w-full max-w-[1220px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F2EB] selection:bg-[#CBAA69]/30 flex flex-col overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <article className="flex-grow pt-32 pb-20 md:pt-36 md:pb-24">
        {/* Top Return Navigation */}
        <div className={`${container} mb-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <Link
              href="/insights"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/65 hover:text-[#CBAA69] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Insights &amp; Editorial</span>
            </Link>

            <Link
              href="/insights#publication-library"
              className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.2em] text-white/45 hover:text-white transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#CBAA69]/75" />
              <span>Publication Library</span>
            </Link>
          </div>
        </div>

        {/* Article Header */}
        <header className={`${container} mb-10`}>
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 mb-5 text-[10.5px] uppercase tracking-[0.22em]">
              <span className="px-2.5 py-1 rounded-[2px] bg-[#CBAA69]/12 border border-[#CBAA69]/35 text-[#E6C989] font-semibold">
                {article.category}
              </span>
              <span className="text-white/50">
                {formatEditorialDate(article.publishedAt)}
              </span>
              <span className="text-white/25">&middot;</span>
              <span className="inline-flex items-center gap-1.5 text-white/55">
                <Clock className="w-3.5 h-3.5 text-[#CBAA69]" />
                {article.readingTimeMinutes} min read
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] font-light leading-[1.18] text-white mb-6">
              {article.title}
            </h1>

            <p className="font-serif text-lg sm:text-xl leading-[1.65] text-[#E4DEC9] font-light mb-8">
              {article.introduction}
            </p>

            {/* Author & Share Strip */}
            <div className="py-5 border-y border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <p className="text-sm text-white font-medium">
                  {article.authorName}
                </p>
                {(article.authorDesignation || article.authorAffiliation) && (
                  <p className="text-xs text-white/55 font-light mt-0.5">
                    {[article.authorDesignation, article.authorAffiliation]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>

              <ShareArticleBar title={article.title} slug={article.slug} />
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {article.coverImage && (
          <div className={`${container} mb-12`}>
            <div className="max-w-4xl rounded-[3px] overflow-hidden border border-white/10 bg-[#0b0b0b] aspect-[21/9]">
              <img
                src={article.coverImage}
                alt={article.title}
                className="w-full h-full object-cover opacity-90"
              />
            </div>
          </div>
        )}

        {/* Reading Layout + Optional Automatic Table of Contents */}
        <div className={container}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Sticky Table of Contents for Longer Articles */}
            {showToc && (
              <aside className="lg:col-span-3 lg:sticky lg:top-28 p-5 rounded-[3px] bg-[#0b0a08] border border-white/[0.08]">
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#CBAA69] font-semibold block mb-3.5">
                  Contents
                </span>
                <nav className="space-y-2.5">
                  {toc.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={`block text-xs leading-snug text-white/60 hover:text-[#E6C989] transition-colors ${
                        heading.level === 3 ? "pl-3 text-[11.5px]" : ""
                      }`}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </aside>
            )}

            {/* Main Article Column */}
            <div className={showToc ? "lg:col-span-8" : "lg:col-span-8 max-w-3xl"}>
              <ArticleBodyRenderer body={article.body} />

              {/* References Section (where applicable) */}
              {article.references && article.references.length > 0 && (
                <section className="mt-14 pt-8 border-t border-white/[0.08]">
                  <h2 className="text-[11px] uppercase tracking-[0.26em] text-[#CBAA69] font-semibold mb-4">
                    References &amp; Authorities
                  </h2>
                  <ol className="space-y-2.5 list-decimal pl-5 text-xs sm:text-[13px] leading-[1.7] text-white/60 font-light">
                    {article.references.map((ref, idx) => (
                      <li key={idx}>{ref}</li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Author Note, Disclosure & Institutional Independence Statement */}
              <section className="mt-12 p-6 sm:p-7 rounded-[3px] bg-[#0b0a08] border border-white/[0.08] space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#CBAA69] font-semibold block mb-1.5">
                    About the Author
                  </span>
                  <p className="text-sm text-white font-medium">
                    {article.authorName}
                  </p>
                  {(article.authorDesignation || article.authorAffiliation) && (
                    <p className="text-xs text-white/55 mt-0.5">
                      {[article.authorDesignation, article.authorAffiliation]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  {article.authorBio && (
                    <p className="text-[13.5px] leading-[1.7] text-white/70 font-light mt-2.5">
                      {article.authorBio}
                    </p>
                  )}
                </div>

                {article.conflictDisclosure && (
                  <div className="pt-3 border-t border-white/[0.06] text-xs text-white/50 font-light">
                    <strong className="text-white/70 font-medium">
                      Disclosure:{" "}
                    </strong>
                    {article.conflictDisclosure}
                  </div>
                )}

                <div className="pt-3 border-t border-white/[0.06] text-xs leading-[1.65] text-white/45 font-light">
                  <strong className="text-[#CBAA69]/85 font-medium">
                    Editorial Independence:{" "}
                  </strong>
                  The views and perspectives expressed in this publication are
                  those of the author and do not necessarily represent the
                  institutional position of Juris Standard. Editorial selection
                  is governed strictly by merit, independence and integrity.
                </div>
              </section>

              {/* Bottom Share & Return Bar */}
              <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <Link
                  href="/insights#publication-library"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#CBAA69] hover:text-[#E6C989] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Publication Archive</span>
                </Link>
                <ShareArticleBar title={article.title} slug={article.slug} />
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="py-16 md:py-20 border-t border-white/[0.07] bg-[#070706]">
          <div className={container}>
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-2">
                  Further Reading
                </span>
                <h2 className="font-serif text-2xl text-white font-light uppercase tracking-wide">
                  Related Publications
                </h2>
              </div>
              <Link
                href="/insights"
                className="text-[11px] uppercase tracking-[0.2em] text-[#CBAA69] hover:text-[#E6C989] inline-flex items-center gap-1.5"
              >
                <span>All Publications</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/insights/${item.slug}`}
                  className="group p-6 rounded-[3px] bg-[#0c0b09] border border-white/[0.08] hover:border-[#CBAA69]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#CBAA69] mb-3">
                      <span>{item.category}</span>
                      <span className="text-white/25">&middot;</span>
                      <span className="text-white/45">
                        {item.readingTimeMinutes} min read
                      </span>
                    </div>
                    <h3 className="font-serif text-lg text-white font-light leading-[1.35] group-hover:text-[#F0DFB8] transition-colors mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-[13.5px] text-white/60 font-light line-clamp-2 mb-4">
                      {item.introduction}
                    </p>
                  </div>
                  <p className="text-xs text-white/50 pt-3 border-t border-white/[0.06]">
                    {item.authorName}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
