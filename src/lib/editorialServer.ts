import "server-only";
import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { getServiceRoleClient, supabase } from "@/lib/supabase";
import { SYS_DIVISION_MARKER } from "@/lib/siteConfig";
import {
  EditorialActivityItem,
  EditorialArticle,
  EditorialBackupSnapshot,
  EditorialCategory,
  EditorialNotificationSettings,
  EditorialRole,
  EditorialStoreData,
  EDITORIAL_CATEGORIES,
  calculateReadingTime,
  slugifyTitle,
} from "@/lib/editorialTypes";

export const SYS_EDITORIAL_STORE_ID = "__sys_editorial_store__";
export const SYS_EDITORIAL_BACKUPS_ID = "__sys_editorial_backups__";
const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "editorial-store.json");
const LOCAL_BACKUPS_PATH = path.join(process.cwd(), "data", "editorial-backups.json");
const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

export const DEFAULT_NOTIFICATIONS: EditorialNotificationSettings = {
  recipientEmail: "jurisstandard@gmail.com",
  onNewSubmission: true,
  onPendingApproval: true,
  onEditorialDecision: true,
  onScheduledPublish: true,
  onFailedSchedule: true,
};

const SEED_ARTICLES: EditorialArticle[] = [
  {
    id: "ed-9f41b2c0-7a1d-4e89-9c12-01a2b3c4d5e1",
    slug: "independent-counsel-judgement-in-an-era-of-algorithmic-certainty",
    title: "Independent Counsel Judgement in an Era of Algorithmic Certainty",
    introduction:
      "As automated drafting and predictive analytics enter mainstream legal workflows, the enduring value of counsel increasingly rests not on information retrieval, but on fiduciary courage, contextual wisdom and institutional accountability.",
    category: "Thought Leadership",
    coverImage: "/collections/firm_lobby_hero.jpg",
    authorName: "Eleanor Vance, KC",
    authorDesignation: "Senior Fellow in Legal Ethics & Governance",
    authorAffiliation: "Comparative Jurisprudence Forum, London",
    authorBio:
      "Eleanor Vance, KC advises boards and international arbitral tribunals on cross-border governance, fiduciary duties and professional responsibility.",
    conflictDisclosure:
      "The author declares no commercial affiliation with legal technology vendors or external sponsors.",
    body: `## Beyond Efficiency as a Measure of Counsel

Across major commercial jurisdictions, legal practice is undergoing a quiet structural shift. Tasks once regarded as the proving ground of junior practitioners—document synthesis, precedent mapping and preliminary regulatory comparison—are increasingly accelerated by computational systems. Yet the central premise of legal representation remains unchanged: clients do not retain counsel merely to learn what rules exist, but to exercise considered judgement where rules collide with human and institutional complexity.

Speed of output has never been synonymous with soundness of advice. When a board confronts a contested cross-border restructuring or an unprecedented regulatory inquiry, the decisive question is seldom technical alone. It involves weighing institutional reputation, long-term stakeholder trust and the spirit—not merely the letter—of governing law.

> The defining responsibility of distinguished counsel is the willingness to advise restraint when short-term advantage conflicts with enduring institutional integrity.

## The Architecture of Sound Legal Judgement

Sound professional judgement combines doctrinal rigour with contextual discernment. Unlike statistical models trained on historical patterns, an experienced adviser must account for shifting judicial sensibilities, unstated institutional norms and ethical obligations owed to the court and the public administration of justice.

### Doctrinal Precision and Contextual Proportion

Every complex advisory mandate requires distinguishing between arguments that are merely arguable and positions that are institutionally defensible. Maintaining that boundary protects both client legitimacy and the credibility of the legal system itself.

### Fiduciary Independence in the Boardroom

General counsel and external advisers alike face heightened commercial pressure to validate predetermined strategies. True professional distinction lies in preserving intellectual independence—offering candid, unvarnished counsel before decisions harden into liabilities.

## Preserving Institutional Formation

If routine analytical drafting requires fewer hours of manual labour, legal institutions bear a renewed duty to cultivate judgement deliberately. Mentorship, appellate observation, ethical deliberation and structured peer critique must remain central to how the next generation of practitioners is formed.`,
    references: [
      "International Bar Association, Guidelines on Professional Responsibility and Technological Competence (2025).",
      "Lord Bingham of Cornhill, The Rule of Law (Allen Lane, Penguin Press).",
      "American Law Institute, Principles of Corporate Governance: Independent Legal Advisory Functions.",
    ],
    status: "published",
    isFeatured: true,
    publishedAt: "2026-10-14T09:00:00.000Z",
    scheduledAt: null,
    failedScheduleError: null,
    readingTimeMinutes: 4,
    seoTitle:
      "Independent Counsel Judgement in an Era of Algorithmic Certainty | Juris Standard",
    seoDescription:
      "Why fiduciary independence, ethical discernment and contextual wisdom remain the defining measures of legal excellence.",
    createdByEmail: "jurisstandard@gmail.com",
    createdByRole: "admin",
    approvedByEmail: "jurisstandard@gmail.com",
    createdAt: "2026-10-12T10:00:00.000Z",
    updatedAt: "2026-10-14T09:00:00.000Z",
  },
  {
    id: "ed-7c82d4a1-3b2f-4c91-8a45-02b3c4d5e6f2",
    slug: "sovereign-considerations-in-multi-jurisdictional-arbitration-enforcement",
    title: "Sovereign Considerations in Multi-Jurisdictional Arbitration Enforcement",
    introduction:
      "A considered examination of procedural comity, public policy exceptions and sovereign immunity doctrines shaping the enforcement of international arbitral awards across leading commercial seats.",
    category: "Articles",
    coverImage: "/collections/firm_pillars_monument_new.jpg",
    authorName: "Dr. Arvind Subramanian",
    authorDesignation: "Visiting Professor of International Dispute Resolution",
    authorAffiliation: "Singapore & New Delhi",
    authorBio:
      "Dr. Subramanian writes and lectures on private international law, treaty arbitration and cross-border enforcement.",
    conflictDisclosure: "No conflicts of interest declared.",
    body: `## The Divergence Between Seat and Enforcement Forum

Obtaining a favourable arbitral award is frequently only the midpoint of a cross-border dispute. As commercial relationships span multiple continents, enforcement proceedings bring international awards into direct contact with domestic constitutional norms, sovereign immunity legislation and varying judicial interpretations of public policy under Article V of the New York Convention.

Courts in established arbitral hubs continue to affirm a strong pro-enforcement ethos. Nevertheless, nuances around state-owned enterprises, sanctions regimes and mandatory statutory protections require dispute counsel to design enforcement architecture before—not after—commencing proceedings.

## Public Policy Through a Comparative Lens

While the international consensus favours a narrow reading of public policy exceptions, national courts remain guardians of fundamental procedural fairness. Where due process objections or allegations of regulatory illegality arise, the quality of the arbitral tribunal's reasoning often proves decisive before the reviewing court.

> Effective cross-border advocacy treats the eventual enforcement court as an unseen reader of every procedural order and written submission from day one.

## Practical Considerations for Dispute Counsel

- Assess sovereign immunity waivers separately as to jurisdiction and execution against commercial assets.
- Harmonise interim relief strategies across concurrent judicial and arbitral forums to avoid inconsistent orders.
- Maintain scrupulous evidentiary records demonstrating procedural equality at each phase of the reference.`,
    references: [
      "United Nations Convention on the Recognition and Enforcement of Foreign Arbitral Awards (New York, 1958), Art. V.",
      "UNCITRAL Model Law on International Commercial Arbitration (1985, with 2006 amendments).",
      "International Law Commission, Jurisdictional Immunities of States and Their Property.",
    ],
    status: "published",
    isFeatured: false,
    publishedAt: "2026-10-08T11:30:00.000Z",
    scheduledAt: null,
    failedScheduleError: null,
    readingTimeMinutes: 3,
    createdByEmail: "jurisstandard@gmail.com",
    createdByRole: "admin",
    approvedByEmail: "jurisstandard@gmail.com",
    createdAt: "2026-10-07T14:00:00.000Z",
    updatedAt: "2026-10-08T11:30:00.000Z",
  },
  {
    id: "ed-5e19a8f3-9d04-4b77-b123-03c4d5e6f7a3",
    slug: "the-evolving-constitutional-role-of-the-general-counsel",
    title: "The Evolving Stewardship of the Modern General Counsel",
    introduction:
      "Moving beyond transactional gatekeeping, chief legal officers increasingly serve as institutional stewards balancing regulatory foresight, cross-border risk and corporate conscience.",
    category: "Commentary",
    coverImage: "/collections/corporate_elite_monument.jpg",
    authorName: "Claire Beaumont",
    authorDesignation: "Former Group General Counsel & Governance Adviser",
    authorAffiliation: "Paris & Geneva",
    conflictDisclosure: "No external commercial conflicts declared.",
    body: `## From Technical Specialist to Institutional Steward

Over the past two decades, the mandate of the General Counsel has expanded markedly in scope and gravity. Where corporate legal departments once intervened primarily when contracts were drafted or litigation threatened, today's chief legal officer sits at the intersection of geopolitical transition, regulatory scrutiny and boardroom governance.

In multinational enterprises, regulatory obligations rarely arrive neatly aligned. Data sovereignty rules, competition enforcement, environmental disclosures and supply-chain accountability standards frequently pull in competing directions across jurisdictions.

## Clarity Under Ambiguity

When statutory frameworks are nascent or unsettled, boards look to senior legal leadership not for defensive hesitation, but for principled clarity. Anchoring corporate conduct in durable ethical principles allows organisations to navigate regulatory change without constant strategic whiplash.

> Institutional trust is seldom lost in a single crisis; it is either reinforced or eroded through hundreds of quiet governance decisions made away from public view.`,
    references: [
      "OECD Principles of Corporate Governance (Revised Edition).",
      "NYC Bar Association Report on the Role of General Counsel in Corporate Governance.",
    ],
    status: "published",
    isFeatured: false,
    publishedAt: "2026-09-29T08:45:00.000Z",
    scheduledAt: null,
    failedScheduleError: null,
    readingTimeMinutes: 3,
    createdByEmail: "jurisstandard@gmail.com",
    createdByRole: "admin",
    approvedByEmail: "jurisstandard@gmail.com",
    createdAt: "2026-09-28T09:00:00.000Z",
    updatedAt: "2026-09-29T08:45:00.000Z",
  },
  {
    id: "ed-3a67c9d2-1e55-4f20-9d88-04d5e6f7a8b4",
    slug: "craft-and-restraint-in-appellate-written-advocacy",
    title: "Craft, Candour and Restraint in Appellate Written Advocacy",
    introduction:
      "Why precision of issue selection, intellectual candour with adverse authority and structural economy remain the hallmarks of persuasive appellate advocacy.",
    category: "Articles",
    coverImage: "/collections/hero_hall.jpg",
    authorName: "Justice (Ret.) R. K. Deshmukh",
    authorDesignation: "Distinguished Jurist in Residence",
    authorAffiliation: "Mumbai",
    conflictDisclosure: "Independent academic contribution; no pending representational engagements.",
    body: `## The Discipline of Issue Selection

Appellate courts do not re-try factual controversies wholesale; they resolve questions of legal principle and correct consequential errors of law. Yet too many written submissions dilute their strongest ground beneath a cascade of secondary grievances.

Experienced appellate advocates recognise that surrendering weak points is not concession—it is the foundation of credibility. When counsel frames two or three determinative questions with crystalline clarity, the bench is invited into a focused, constructive judicial inquiry.

## Candour as Persuasive Authority

Nothing strengthens an advocate's standing faster than confronting adverse precedent squarely and explaining, without distortion, why principle or context requires distinction. Conversely, overstatement of authority forfeits the court's confidence at the threshold.

## Economy of Expression

Clarity in legal writing reflects clarity of legal thought. Uncluttered structure, accurate citation and measured prose honour both the tribunal's time and the seriousness of the legal question at stake.`,
    references: [
      "Antonin Scalia & Bryan A. Garner, Making Your Case: The Art of Persuading Judges.",
      "Supreme Court Practice Directions on Written Submissions and Concise Statements.",
    ],
    status: "published",
    isFeatured: false,
    publishedAt: "2026-09-18T10:15:00.000Z",
    scheduledAt: null,
    failedScheduleError: null,
    readingTimeMinutes: 3,
    createdByEmail: "jurisstandard@gmail.com",
    createdByRole: "admin",
    approvedByEmail: "jurisstandard@gmail.com",
    createdAt: "2026-09-17T10:15:00.000Z",
    updatedAt: "2026-09-18T10:15:00.000Z",
  },
];

function defaultStore(): EditorialStoreData {
  return {
    articles: structuredClone(SEED_ARTICLES),
    activity: [
      {
        id: "act-seed-1",
        articleId: SEED_ARTICLES[0].id,
        articleTitle: SEED_ARTICLES[0].title,
        action: "Featured as Editor's Selection",
        actorEmail: "Editorial Office",
        timestamp: SEED_ARTICLES[0].publishedAt || new Date().toISOString(),
      },
      {
        id: "act-seed-2",
        articleId: SEED_ARTICLES[1].id,
        articleTitle: SEED_ARTICLES[1].title,
        action: "Published",
        actorEmail: "Editorial Office",
        timestamp: SEED_ARTICLES[1].publishedAt || new Date().toISOString(),
      },
    ],
    notifications: { ...DEFAULT_NOTIFICATIONS },
    updatedAt: new Date().toISOString(),
  };
}

function normalizeStore(raw: any): EditorialStoreData {
  if (!raw || typeof raw !== "object") return defaultStore();
  const articles = Array.isArray(raw.articles)
    ? (raw.articles as EditorialArticle[]).map((a) => ({
        ...a,
        id: a.id || `ed-${randomUUID()}`,
        slug: a.slug || slugifyTitle(a.title || "publication"),
        category: EDITORIAL_CATEGORIES.includes(a.category as EditorialCategory)
          ? a.category
          : "Articles",
        references: Array.isArray(a.references) ? a.references : [],
        readingTimeMinutes:
          a.readingTimeMinutes || calculateReadingTime(a.body || "", a.introduction || ""),
        isFeatured: Boolean(a.isFeatured),
        publishedAt: a.publishedAt ?? null,
        scheduledAt: a.scheduledAt ?? null,
        failedScheduleError: a.failedScheduleError ?? null,
      }))
    : structuredClone(SEED_ARTICLES);

  return {
    articles,
    activity: Array.isArray(raw.activity) ? raw.activity.slice(0, 40) : [],
    notifications: {
      ...DEFAULT_NOTIFICATIONS,
      ...(raw.notifications && typeof raw.notifications === "object"
        ? raw.notifications
        : {}),
    },
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

async function readRawStore(): Promise<EditorialStoreData> {
  // 1. Primary: Supabase system row (works across serverless instances)
  try {
    let client = supabase;
    try {
      client = getServiceRoleClient();
    } catch {
      // Use anon client if service role key not present
    }
    const { data, error } = await client
      .from("juris_records")
      .select("firmInfo")
      .eq("id", SYS_EDITORIAL_STORE_ID)
      .maybeSingle();

    if (!error && data?.firmInfo && typeof data.firmInfo === "object") {
      return normalizeStore(data.firmInfo);
    }
  } catch {
    // Fallback below
  }

  // 2. Local file fallback
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    return normalizeStore(JSON.parse(raw));
  } catch {
    return defaultStore();
  }
}

export async function writeEditorialStore(
  store: EditorialStoreData,
  backupReason?: string
): Promise<boolean> {
  const payload: EditorialStoreData = {
    ...store,
    activity: store.activity.slice(0, 40),
    updatedAt: new Date().toISOString(),
  };

  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(payload, null, 2), "utf-8");
  } catch {
    // Ignore read-only fs in serverless
  }

  let savedToCloud = false;
  try {
    const db = getServiceRoleClient();
    const { error } = await db.from("juris_records").upsert({
      id: SYS_EDITORIAL_STORE_ID,
      recognitionId: "SYS-EDITORIAL",
      name: "System Editorial Publications",
      type: "system",
      division: SYS_DIVISION_MARKER,
      category: "System",
      tier: "99",
      year: "2027",
      location: "Global",
      jurisdiction: "Global",
      practiceAreas: [],
      status: "system",
      badge: "SYSTEM",
      logoType: "text",
      whyThisRecord: "",
      sort_order: null,
      is_visible: false,
      firmInfo: payload,
      recognitionHistory: [],
      relatedRecords: [],
    });
    if (!error) savedToCloud = true;
  } catch {
    // Local fallback already persisted
  }

  if (backupReason) {
    await recordAutomaticBackup(payload.articles, backupReason).catch(() => {});
  }

  return savedToCloud;
}

export async function readEditorialBackups(): Promise<EditorialBackupSnapshot[]> {
  try {
    const db = getServiceRoleClient();
    const { data, error } = await db
      .from("juris_records")
      .select("firmInfo")
      .eq("id", SYS_EDITORIAL_BACKUPS_ID)
      .maybeSingle();
    if (!error && data?.firmInfo && Array.isArray((data.firmInfo as any).snapshots)) {
      return (data.firmInfo as any).snapshots as EditorialBackupSnapshot[];
    }
  } catch {
    // Fallback
  }

  try {
    const raw = await fs.readFile(LOCAL_BACKUPS_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function recordAutomaticBackup(
  articles: EditorialArticle[],
  reason: string
): Promise<void> {
  const existing = await readEditorialBackups();
  const snapshot: EditorialBackupSnapshot = {
    id: `bkp-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    reason,
    articleCount: articles.length,
    articles: structuredClone(articles),
  };
  const updated = [snapshot, ...existing].slice(0, 8);

  try {
    await fs.mkdir(path.dirname(LOCAL_BACKUPS_PATH), { recursive: true });
    await fs.writeFile(LOCAL_BACKUPS_PATH, JSON.stringify(updated, null, 2), "utf-8");
  } catch {
    // Ignore read-only fs
  }

  try {
    const db = getServiceRoleClient();
    await db.from("juris_records").upsert({
      id: SYS_EDITORIAL_BACKUPS_ID,
      recognitionId: "SYS-EDITORIAL-BKP",
      name: "System Editorial Backups",
      type: "system",
      division: SYS_DIVISION_MARKER,
      category: "System",
      tier: "99",
      year: "2027",
      location: "Global",
      jurisdiction: "Global",
      practiceAreas: [],
      status: "system",
      badge: "SYSTEM",
      logoType: "text",
      whyThisRecord: "",
      sort_order: null,
      is_visible: false,
      firmInfo: { snapshots: updated },
      recognitionHistory: [],
      relatedRecords: [],
    });
  } catch {
    // Ignore
  }
}

export async function dispatchEditorialNotification(
  settings: EditorialNotificationSettings,
  event: keyof Omit<EditorialNotificationSettings, "recipientEmail">,
  subject: string,
  summary: string
): Promise<void> {
  if (!settings[event] || !settings.recipientEmail) return;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  try {
    const from =
      process.env.EMAIL_FROM || "Juris Standard <onboarding@resend.dev>";
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [settings.recipientEmail],
        subject: `[Editorial Desk] ${subject}`,
        text: `${summary}\n\n— Juris Standard Editorial Management System`,
      }),
    });
  } catch {
    // Never fail core editorial action on notification error
  }
}

/**
 * Reads the store and automatically promotes any due `scheduled` articles to `published`.
 * Enforces editorial safety: contributor submissions without approval cannot auto-publish.
 */
export async function getEditorialStore(): Promise<EditorialStoreData> {
  const store = await readRawStore();
  const now = Date.now();
  let mutated = false;

  for (const article of store.articles) {
    if (article.status === "scheduled" && article.scheduledAt) {
      const dueTime = new Date(article.scheduledAt).getTime();
      if (!Number.isNaN(dueTime) && dueTime <= now) {
        // Validate completeness & authorisation before auto-publishing
        const missingCore =
          !article.title.trim() ||
          !article.body.trim() ||
          !article.authorName.trim();
        const unapprovedExternal =
          article.createdByRole === "contributor" && !article.approvedByEmail;

        if (missingCore || unapprovedExternal) {
          article.status = "approved";
          article.failedScheduleError = unapprovedExternal
            ? "Scheduled publication halted: awaiting authorised editorial approval."
            : "Scheduled publication failed: missing title, author or article body.";
          article.updatedAt = new Date().toISOString();
          store.activity.unshift({
            id: `act-${randomUUID().slice(0, 8)}`,
            articleId: article.id,
            articleTitle: article.title || "Untitled Draft",
            action: "Scheduled Publication Failed",
            actorEmail: "Automated Scheduler",
            timestamp: new Date().toISOString(),
          });
          mutated = true;
          await dispatchEditorialNotification(
            store.notifications,
            "onFailedSchedule",
            `Failed Scheduled Publication: ${article.title}`,
            article.failedScheduleError
          );
        } else {
          article.status = "published";
          article.publishedAt = article.scheduledAt;
          article.scheduledAt = null;
          article.failedScheduleError = null;
          article.updatedAt = new Date().toISOString();
          store.activity.unshift({
            id: `act-${randomUUID().slice(0, 8)}`,
            articleId: article.id,
            articleTitle: article.title,
            action: "Published (Scheduled)",
            actorEmail: "Automated Scheduler",
            timestamp: new Date().toISOString(),
          });
          mutated = true;
          await dispatchEditorialNotification(
            store.notifications,
            "onScheduledPublish",
            `Published on Schedule: ${article.title}`,
            `"${article.title}" by ${article.authorName} is now live on Insights & Editorial.`
          );
        }
      }
    }
  }

  if (mutated) {
    await writeEditorialStore(store, "Automated scheduled publication");
  }

  return store;
}

export async function getPublishedArticlesSorted(): Promise<EditorialArticle[]> {
  const store = await getEditorialStore();
  return store.articles
    .filter((a) => a.status === "published")
    .sort((a, b) => {
      const da = new Date(a.publishedAt || a.createdAt).getTime();
      const db = new Date(b.publishedAt || b.createdAt).getTime();
      return db - da;
    });
}

export async function getPublishedArticleBySlug(
  slug: string
): Promise<{ article: EditorialArticle | null; allPublished: EditorialArticle[] }> {
  const allPublished = await getPublishedArticlesSorted();
  const decoded = decodeURIComponent(slug || "").trim().toLowerCase();
  const article =
    allPublished.find((a) => a.slug.toLowerCase() === decoded) || null;
  return { article, allPublished };
}

export interface EditorialActor {
  id: string;
  email: string;
  role: EditorialRole;
}

export async function verifyEditorialActor(
  req: NextRequest
): Promise<EditorialActor | null> {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return null;

    const authClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const {
      data: { user },
    } = await authClient.auth.getUser();
    if (!user) return null;

    const email = (user.email ?? "").toLowerCase();
    if (ADMIN_EMAILS.includes(email)) {
      return { id: user.id, email, role: "admin" };
    }

    const db = getServiceRoleClient();
    const { data: profile } = await db
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const rawRole = (profile?.role ?? "user").toLowerCase();
    if (rawRole === "admin") return { id: user.id, email, role: "admin" };
    if (rawRole === "editor") return { id: user.id, email, role: "editor" };
    if (rawRole === "contributor") return { id: user.id, email, role: "contributor" };
    return { id: user.id, email, role: "user" };
  } catch {
    return null;
  }
}

export function ensureUniqueSlug(
  desiredSlug: string,
  articles: EditorialArticle[],
  currentArticleId?: string
): string {
  const base = slugifyTitle(desiredSlug) || `publication-${Date.now().toString(36)}`;
  let candidate = base;
  let counter = 2;
  while (
    articles.some(
      (a) => a.slug.toLowerCase() === candidate.toLowerCase() && a.id !== currentArticleId
    )
  ) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}
