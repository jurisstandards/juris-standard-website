import "server-only";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { getServiceRoleClient, supabase } from "@/lib/supabase";
import { SYS_DIVISION_MARKER } from "@/lib/siteConfig";
import { safeUpsertJurisRecord } from "@/lib/jurisRecordsSafe";

export const SYS_MAGAZINE_STORE_ID = "__sys_magazine_store__";
const LOCAL_MAGAZINE_PATH = path.join(process.cwd(), "data", "magazine-store.json");

export interface MagazinePageItem {
  id: string;
  page_number: number;
  category: string;
  heading: string;
  subheading?: string;
  author?: string;
  pullQuote?: string;
  imageUrl?: string;
  content: string;
  visible: boolean;
}

export interface MagazineEditionMeta {
  issueLabel: string;
  title: string;
  coverHeadline: string;
  subtitle: string;
  coverImage: string;
  editorNote: string;
  editorName: string;
  externalPdfUrl: string;
  showOnHomepage: boolean;
  updatedAt: string;
}

export interface MagazineStoreData {
  edition: MagazineEditionMeta;
  pages: MagazinePageItem[];
}

export const DEFAULT_MAGAZINE_STORE: MagazineStoreData = {
  edition: {
    issueLabel: "VOLUME I · ISSUE 01 · 2027 ANNUAL EDITION",
    title: "THE JURIS STANDARD MAGAZINE™",
    coverHeadline: "The New Era of Cross-Border Legal Leadership",
    subtitle:
      "Definitive institutional dossiers, sovereign dispute perspectives, and boardroom counsel insights shaping modern global jurisprudence.",
    coverImage: "/collections/firm_lobby_hero.jpg",
    editorNote:
      "Welcome to the inaugural annual edition of The Juris Standard Magazine™. Curated by our independent research council, this volume examines how premier law firms, general counsel, and dispute practitioners navigate regulatory complexity while upholding enduring institutional integrity.",
    editorName: "Editorial Board · The Juris Standard™",
    externalPdfUrl: "",
    showOnHomepage: true,
    updatedAt: new Date().toISOString(),
  },
  pages: [
    {
      id: "mag-page-1",
      page_number: 1,
      category: "Cover Feature",
      heading: "THE NEW ERA OF CROSS-BORDER LEGAL EXCELLENCE",
      subheading:
        "How institutional law firms and sovereign advisers are redefining multi-jurisdictional counsel.",
      author: "The Juris Standard Editorial Council",
      pullQuote:
        "True legal distinction rests not merely on scale, but on fiduciary courage, doctrinal precision, and enduring client trust.",
      imageUrl: "/collections/firm_lobby_hero.jpg",
      content:
        "As global capital and regulatory regimes grow increasingly intertwined, cross-border legal leadership demands far more than technical familiarity with local statutes. Premier institutions are building integrated advisory teams capable of harmonising governance, regulatory clearance, and dispute readiness from the earliest stages of a mandate.\n\n**Institutional Depth Over Short-Term Velocity**\nAcross Mumbai, London, Singapore, Dubai, and New York, managing partners and general counsel consistently underscore one decisive shift: boards seek advisers who weigh reputational durability alongside commercial execution.\n\nThis annual volume documents the methodologies, leadership standards, and pioneering practices defining the 2027 Juris Standard Index™.",
      visible: true,
    },
    {
      id: "mag-page-2",
      page_number: 2,
      category: "Institutional Charter",
      heading: "THE GLOBAL GOLD STANDARD OF MERIT",
      subheading:
        "Independent research, non-commercial governance, and multi-dimensional peer evaluation.",
      author: "Office of Research & Methodology",
      pullQuote:
        "No commercial sponsorship or fee can influence inclusion, tier placement, or editorial recognition within The Juris Standard™.",
      imageUrl: "/collections/firm_pillars_monument_new.jpg",
      content:
        "The Juris Standard™ evaluates law firms, chambers, general counsel, and legal innovators across six core dimensions: legal capability, mandate complexity, professional integrity, client stewardship, institutional resilience, and contribution to the wider profession.\n\n**Editorial Independence**\nEvery dossier submitted to the Index undergoes structured verification by our research analysts alongside confidential market and peer consultation. Recognition reflects demonstrated excellence within the current review cycle.",
      visible: true,
    },
    {
      id: "mag-page-3",
      page_number: 3,
      category: "Boardroom Dossier",
      heading: "COUNSEL IN THE AGE OF ALGORITHMIC GOVERNANCE",
      subheading:
        "Balancing computational legal technology with human judgement and fiduciary accountability.",
      author: "Comparative Governance Desk",
      pullQuote:
        "Technology accelerates synthesis, yet the boardroom relies on seasoned counsel wherever precedent meets unprecedented risk.",
      imageUrl: "/collections/corporate_elite_monument.jpg",
      content:
        "**Research & Practice Transformation**\nLeading corporate legal departments and LegalTech pioneers are deploying domain-tuned AI across diligence, contract lifecycle governance, and regulatory monitoring.\n\n**The Human Benchmark**\nDespite rapid automation, decisive courtroom advocacy, high-stakes negotiation, and ethical stewardship remain unmistakably human disciplines—forming the central focus of our Corporate Elite™, Litigation Masters™, and Legal Innovation Excellence™ divisions.",
      visible: true,
    },
    {
      id: "mag-page-4",
      page_number: 4,
      category: "Registry Protocol",
      heading: "VERIFICATION, CUSTODY & PERMANENT RECORD",
      subheading:
        "Safeguarding digital credentials, official certificates, and institutional citations.",
      author: "Registry Custody Office",
      pullQuote:
        "Every recognised institution and counsel receives a cryptographically indexed Record ID preserved in the permanent registry.",
      imageUrl: "/collections/hero_hall.jpg",
      content:
        "Each recognition conferred under The Juris Standard Index™ is assigned a permanent Registry Record ID and live verification QR linking directly to its official public dossier.\n\n**Protected Honouree Credentials**\nTo preserve authenticity across professional networks, downloadable Official Certificates and Recognition Share Cards are strictly safeguarded inside The Recognition Vault™ exclusively for verified record holders.",
      visible: true,
    },
  ],
};

function normalizeMagazineStore(raw: any): MagazineStoreData {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_MAGAZINE_STORE);
  }

  const edition: MagazineEditionMeta = {
    ...DEFAULT_MAGAZINE_STORE.edition,
    ...(raw.edition && typeof raw.edition === "object" ? raw.edition : {}),
  };

  const rawPages = Array.isArray(raw.pages)
    ? raw.pages
    : Array.isArray(raw)
    ? raw
    : DEFAULT_MAGAZINE_STORE.pages;

  const pages: MagazinePageItem[] = rawPages
    .map((p: any, idx: number) => ({
      id: String(p.id || `mag-${randomUUID()}`),
      page_number: Number(p.page_number ?? idx + 1),
      category: String(p.category || "Editorial Feature"),
      heading: String(p.heading || "Untitled Feature"),
      subheading: p.subheading ? String(p.subheading) : "",
      author: p.author ? String(p.author) : "",
      pullQuote: p.pullQuote ? String(p.pullQuote) : "",
      imageUrl: p.imageUrl ? String(p.imageUrl) : "",
      content: String(p.content || ""),
      visible: p.visible !== false,
    }))
    .sort((a: MagazinePageItem, b: MagazinePageItem) => a.page_number - b.page_number);

  return { edition, pages };
}

export async function readMagazineStore(): Promise<MagazineStoreData> {
  // 1. Primary Cloud Store: Supabase `juris_records` system row (`__sys_magazine_store__`)
  try {
    let client = supabase;
    try {
      client = getServiceRoleClient();
    } catch {
      // Fallback to anon client
    }

    const { data, error } = await client
      .from("juris_records")
      .select("firmInfo")
      .eq("id", SYS_MAGAZINE_STORE_ID)
      .maybeSingle();

    if (!error && data?.firmInfo && typeof data.firmInfo === "object") {
      return normalizeMagazineStore(data.firmInfo);
    }

    // Legacy check: if user ever had rows in `magazine_pages`, migrate them seamlessly
    const legacy = await client
      .from("magazine_pages")
      .select("*")
      .order("page_number", { ascending: true });
    if (!legacy.error && Array.isArray(legacy.data) && legacy.data.length > 0) {
      return normalizeMagazineStore({
        edition: DEFAULT_MAGAZINE_STORE.edition,
        pages: legacy.data,
      });
    }
  } catch {
    // Fallback to local file or default
  }

  // 2. Local JSON fallback
  try {
    const raw = await fs.readFile(LOCAL_MAGAZINE_PATH, "utf-8");
    return normalizeMagazineStore(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_MAGAZINE_STORE);
  }
}

export async function writeMagazineStore(store: MagazineStoreData): Promise<MagazineStoreData> {
  const normalized = normalizeMagazineStore({
    ...store,
    edition: {
      ...store.edition,
      updatedAt: new Date().toISOString(),
    },
  });

  // Re-number sequentially cleanly if needed while preserving explicit page_number order
  normalized.pages.sort((a, b) => a.page_number - b.page_number);

  try {
    await fs.mkdir(path.dirname(LOCAL_MAGAZINE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_MAGAZINE_PATH, JSON.stringify(normalized, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem on serverless platforms
  }

  const db = getServiceRoleClient();
  const { error } = await safeUpsertJurisRecord(db, {
    id: SYS_MAGAZINE_STORE_ID,
    recognitionId: "SYS-MAGAZINE",
    name: "System Digital Magazine Store",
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
    is_visible: false,
    firmInfo: normalized,
    recognitionHistory: [],
    relatedRecords: [],
  });

  if (error) throw error;
  return normalized;
}
