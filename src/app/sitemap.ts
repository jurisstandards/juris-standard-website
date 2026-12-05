import type { MetadataRoute } from "next";
import { getPublishedArticlesSorted } from "@/lib/editorialServer";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jurisstandard.com"
).replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const corePages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/insights`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${SITE_URL}/juris-index`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/intelligence`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/network`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/methodology`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/enter-the-index`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  let articleEntries: MetadataRoute.Sitemap = [];
  try {
    const published = await getPublishedArticlesSorted();
    articleEntries = published.map((article) => ({
      url: `${SITE_URL}/insights/${article.slug}`,
      lastModified: new Date(article.updatedAt || article.publishedAt || now),
      changeFrequency: "monthly" as const,
      priority: article.isFeatured ? 0.9 : 0.8,
    }));
  } catch {
    // Return core pages even if DB temporarily unreachable
  }

  return [...corePages, ...articleEntries];
}
