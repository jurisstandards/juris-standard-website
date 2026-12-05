import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublishedArticlesSorted } from "@/lib/editorialServer";
import { selectFeaturedArticle } from "@/lib/editorialTypes";
import { InsightsPublicationClient } from "@/components/insights/InsightsPublicationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insights & Editorial | Juris Standard",
  description:
    "A considered publication of Juris Standard presenting legal thought, professional perspectives and ideas shaping the evolving legal landscape.",
  openGraph: {
    title: "Insights & Editorial | Juris Standard",
    description:
      "Independent Perspectives. Informed Voices. Ideas That Matter.",
    type: "website",
  },
};

export default async function InsightsPage() {
  const articles = await getPublishedArticlesSorted();
  const featured = selectFeaturedArticle(articles);

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F2EB] selection:bg-[#CBAA69]/30 flex flex-col overflow-x-hidden">
      <Navbar />
      <InsightsPublicationClient featured={featured} articles={articles} />
      <Footer />
    </main>
  );
}
