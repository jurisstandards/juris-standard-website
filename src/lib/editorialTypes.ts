/**
 * Shared types and pure formatting/SEO helpers for Insights & Editorial.
 * Safe to import in both Server and Client Components.
 */

export const EDITORIAL_CATEGORIES = [
  "Articles",
  "Thought Leadership",
  "Commentary",
] as const;

export type EditorialCategory = (typeof EDITORIAL_CATEGORIES)[number];

export type EditorialStatus =
  | "draft"
  | "review"
  | "approved"
  | "scheduled"
  | "published"
  | "archived";

export type EditorialRole = "admin" | "editor" | "contributor" | "user";

export interface EditorialArticle {
  /** Internal UUID — never exposed publicly as a visible serial number */
  id: string;
  /** Permanent clean URL segment (/insights/[slug]) */
  slug: string;
  title: string;
  introduction: string;
  body: string;
  category: EditorialCategory;
  coverImage: string;
  authorName: string;
  authorDesignation: string;
  authorAffiliation: string;
  authorBio?: string;
  conflictDisclosure?: string;
  references: string[];
  status: EditorialStatus;
  /** Editor's Selection flag (at most one active published selection) */
  isFeatured: boolean;
  publishedAt: string | null;
  scheduledAt: string | null;
  failedScheduleError?: string | null;
  readingTimeMinutes: number;
  seoTitle?: string;
  seoDescription?: string;
  createdByEmail?: string;
  createdByRole?: EditorialRole;
  approvedByEmail?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EditorialActivityItem {
  id: string;
  articleId: string;
  articleTitle: string;
  action: string;
  actorEmail: string;
  timestamp: string;
}

export interface EditorialNotificationSettings {
  recipientEmail: string;
  onNewSubmission: boolean;
  onPendingApproval: boolean;
  onEditorialDecision: boolean;
  onScheduledPublish: boolean;
  onFailedSchedule: boolean;
}

export interface EditorialBackupSnapshot {
  id: string;
  createdAt: string;
  reason: string;
  articleCount: number;
  articles: EditorialArticle[];
}

export interface EditorialStoreData {
  articles: EditorialArticle[];
  activity: EditorialActivityItem[];
  notifications: EditorialNotificationSettings;
  updatedAt: string;
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export const STATUS_LABELS: Record<EditorialStatus, string> = {
  draft: "Draft",
  review: "Editorial Review",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  archived: "Archived",
};

export function slugifyTitle(input: string): string {
  return (input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function calculateReadingTime(body: string, introduction = ""): number {
  const words = `${introduction} ${body}`
    .replace(/[#>*_`~\-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

export function headingAnchorId(text: string, index: number): string {
  const base = slugifyTitle(text);
  return base ? `section-${base}` : `section-${index + 1}`;
}

export function extractTableOfContents(body: string): TocHeading[] {
  if (!body) return [];
  const lines = body.split(/\r?\n/);
  const headings: TocHeading[] = [];
  lines.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      if (text) headings.push({ id: headingAnchorId(text, idx), text, level: 3 });
    } else if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      if (text) headings.push({ id: headingAnchorId(text, idx), text, level: 2 });
    }
  });
  return headings;
}

export function computeSeoMetadata(article: {
  title: string;
  introduction: string;
  seoTitle?: string;
  seoDescription?: string;
}) {
  const title =
    article.seoTitle?.trim() ||
    `${article.title.trim()} | Insights & Editorial — Juris Standard`;
  const description =
    article.seoDescription?.trim() ||
    article.introduction.trim().slice(0, 160);
  return { title, description };
}

export function selectFeaturedArticle(
  published: EditorialArticle[]
): EditorialArticle | null {
  if (published.length === 0) return null;
  const explicit = published.find((a) => a.isFeatured);
  if (explicit) return explicit;
  // Automatic fallback: latest suitable published article
  return published[0];
}

export function getRelatedArticles(
  current: EditorialArticle,
  published: EditorialArticle[],
  limit = 3
): EditorialArticle[] {
  const others = published.filter((a) => a.id !== current.id && a.slug !== current.slug);
  if (others.length === 0) return [];

  const titleWords = new Set(
    current.title
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 4)
  );

  const scored = others.map((candidate) => {
    let score = 0;
    if (candidate.category === current.category) score += 10;
    const candWords = candidate.title.toLowerCase().split(/\W+/);
    for (const w of candWords) {
      if (titleWords.has(w)) score += 3;
    }
    return { candidate, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const da = new Date(a.candidate.publishedAt || a.candidate.createdAt).getTime();
    const db = new Date(b.candidate.publishedAt || b.candidate.createdAt).getTime();
    return db - da;
  });

  return scored.slice(0, limit).map((s) => s.candidate);
}

export function formatEditorialDate(iso: string | null | undefined): string {
  if (!iso) return "Unpublished";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unpublished";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
