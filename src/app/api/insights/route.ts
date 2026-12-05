import { NextRequest, NextResponse } from "next/server";
import { getPublishedArticlesSorted } from "@/lib/editorialServer";
import { selectFeaturedArticle } from "@/lib/editorialTypes";

export const dynamic = "force-dynamic";

function toPublicArticle(a: any) {
  return {
    slug: a.slug,
    title: a.title,
    introduction: a.introduction,
    body: a.body,
    category: a.category,
    coverImage: a.coverImage,
    authorName: a.authorName,
    authorDesignation: a.authorDesignation,
    authorAffiliation: a.authorAffiliation,
    authorBio: a.authorBio || "",
    conflictDisclosure: a.conflictDisclosure || "",
    references: a.references || [],
    isFeatured: Boolean(a.isFeatured),
    publishedAt: a.publishedAt,
    readingTimeMinutes: a.readingTimeMinutes,
    seoTitle: a.seoTitle || "",
    seoDescription: a.seoDescription || "",
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const published = await getPublishedArticlesSorted();

    if (slug) {
      const match = published.find(
        (a) => a.slug.toLowerCase() === slug.trim().toLowerCase()
      );
      if (!match) {
        return NextResponse.json({ error: "Article not found" }, { status: 404 });
      }
      return NextResponse.json({ article: toPublicArticle(match) });
    }

    const featured = selectFeaturedArticle(published);
    return NextResponse.json({
      featured: featured ? toPublicArticle(featured) : null,
      articles: published.map(toPublicArticle),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load publications" },
      { status: 500 }
    );
  }
}
