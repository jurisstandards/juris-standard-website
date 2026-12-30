/**
 * Central Site & Division Layout Configuration Engine.
 *
 * Powers real-time Admin control over:
 *  1. Division Category / Band visibility, display order (1st, 2nd, 3rd...),
 *     titles, tags, subtitles, and default view mode (carousel vs grid) across all 6 divisions.
 *  2. Global Website controls: Top Announcement Ribbon, Navigation Menu visibility,
 *     Submission Portal open/pause switch, Index Edition year, and Network Charter status.
 */

export type DivisionSlug =
  | "law-firms"
  | "corporate-elite"
  | "litigation-masters"
  | "women-leaders"
  | "future-leaders"
  | "legal-innovation";

export interface BandConfig {
  /** Stable internal identifier (used to match DB records by tier or category) */
  id: string;
  /** Original canonical category/tier matcher so reordering/renaming never orphans DB records */
  matchTier?: string;
  matchCategory?: string;
  /** Short label shown in filter tabs */
  shortLabel: string;
  /** Small uppercase eyebrow tag above band title */
  tag: string;
  /** Public band heading */
  title: string;
  /** Editorial subtitle under band heading */
  subtitle: string;
  /** Show or hide this category band on the public division page */
  visible: boolean;
  /** 1-based display order (1 = first band on page, 2 = second, etc.) */
  order: number;
  /** Default presentation on page load */
  defaultView: "carousel" | "grid";
}

export interface DivisionLayoutConfig {
  slug: DivisionSlug;
  divisionDbValue: string;
  name: string;
  publicPath: string;
  heroEyebrow: string;
  heroSubtitle: string;
  visibleOnHomepage: boolean;
  homepageOrder: number;
  homepageSubtitle: string;
  /** When false, holds/hides the entire division directory while collecting initial registrations */
  directoryPublished?: boolean;
  /** When true (default), automatically hides any category band that currently has 0 records */
  hideEmptyBands?: boolean;
  bands: BandConfig[];
}

export interface NavItemConfig {
  href: string;
  name: string;
  visible: boolean;
}

export interface SiteConfig {
  updatedAt: string;
  general: {
    editionYear: string;
    supportEmail: string;
    submissionsOpen: boolean;
    submissionsClosedMessage: string;
    requestAccessLabel: string;
    showRequestAccessCta: boolean;
    /** Controls whether the 6-card "THE JURIS STANDARD INDEX™" section is displayed on the Homepage */
    showHomepageIndexSection: boolean;
  };
  announcement: {
    enabled: boolean;
    badge: string;
    text: string;
    linkLabel: string;
    linkHref: string;
  };
  navigation: NavItemConfig[];
  networkPage: {
    eyebrow: string;
    headlineTop: string;
    headlineAccent: string;
    description: string;
    charterStatusBadge: string;
    acceptingInquiries: boolean;
  };
  divisions: Record<DivisionSlug, DivisionLayoutConfig>;
}

export interface NetworkInquiry {
  id: string;
  fullName: string;
  email: string;
  organisation: string;
  designation: string;
  jurisdiction: string;
  interestType: string;
  note: string;
  status: "new" | "reviewed" | "invited" | "archived";
  submittedAt: string;
}

export const SYS_CONFIG_RECORD_ID = "__sys_site_config__";
export const SYS_INQUIRIES_RECORD_ID = "__sys_network_inquiries__";
export const SYS_DIVISION_MARKER = "__SYSTEM_CONFIG__";

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  updatedAt: new Date().toISOString(),
  general: {
    editionYear: "2027",
    supportEmail: "submissions@jurisstandard.com",
    submissionsOpen: true,
    submissionsClosedMessage:
      "Submissions for the current cycle have concluded. Please register interest for the upcoming edition.",
    requestAccessLabel: "Request Access",
    showRequestAccessCta: true,
    showHomepageIndexSection: false,
  },
  announcement: {
    enabled: false,
    badge: "2027 EDITION",
    text: "Editorial submissions for The Juris Standard 2027 Global Index are now open.",
    linkLabel: "Enter the Index",
    linkHref: "/enter-the-index",
  },
  navigation: [
    { name: "Home", href: "/", visible: true },
    { name: "The Index", href: "/enter-the-index", visible: true },
    { name: "Intelligence", href: "/intelligence", visible: true },
    { name: "Magazine", href: "/magazine", visible: true },
    { name: "Network", href: "/network", visible: true },
    { name: "Awards", href: "/awards", visible: true },
    { name: "Membership", href: "/membership", visible: true },
    { name: "Insights", href: "/insights", visible: true },
    { name: "About", href: "/about", visible: true },
  ],
  networkPage: {
    eyebrow: "INSTITUTIONAL FELLOWSHIP & COUNCIL CIRCLE",
    headlineTop: "THE GLOBAL",
    headlineAccent: "LEGAL NETWORK",
    description:
      "An invitation-governed institutional circle uniting managing partners, general counsel and sovereign legal leaders across premier jurisdictions for peer dialogue and cross-border collaboration.",
    charterStatusBadge: "2027 FOUNDING CHARTER · BY INVITATION",
    acceptingInquiries: true,
  },
  divisions: {
    "law-firms": {
      slug: "law-firms",
      divisionDbValue: "Law Firm Excellence™",
      name: "Law Firm Excellence™",
      publicPath: "/juris-index/law-firms",
      heroEyebrow: "The Institutional Record of Excellence",
      heroSubtitle:
        "Recognising law firms that demonstrate exceptional legal capability, institutional integrity, client impact and enduring leadership in the practice of law.",
      visibleOnHomepage: true,
      homepageOrder: 1,
      homepageSubtitle: "Institutional Practice",
      directoryPublished: true,
      hideEmptyBands: true,
      bands: [
        {
          id: "principal",
          matchTier: "01",
          matchCategory: "Principal Record",
          shortLabel: "Principal Record",
          tag: "TIER I · LAW FIRM EXCELLENCE™",
          title: "Principal Record",
          subtitle: "Preeminent institutions defining national and cross-border legal standards.",
          visible: true,
          order: 1,
          defaultView: "carousel",
        },
        {
          id: "distinguished",
          matchTier: "02",
          matchCategory: "Distinguished Law Firms",
          shortLabel: "Distinguished Law Firms",
          tag: "TIER II · DISTINGUISHED RECORD™",
          title: "Distinguished Law Firms",
          subtitle: "Leading practices recognised for sustained capability and client impact.",
          visible: true,
          order: 2,
          defaultView: "carousel",
        },
        {
          id: "rising",
          matchTier: "03",
          matchCategory: "Rising Law Firms",
          shortLabel: "Rising Law Firms",
          tag: "TIER III · NEXT GENERATION™",
          title: "Rising Law Firms",
          subtitle: "High-momentum specialist and emerging firms shaping modern legal counsel.",
          visible: true,
          order: 3,
          defaultView: "carousel",
        },
      ],
    },
    "corporate-elite": {
      slug: "corporate-elite",
      divisionDbValue: "Corporate Elite™",
      name: "Corporate Elite™",
      publicPath: "/juris-index/professionals/corporate-elite",
      heroEyebrow: "The Institutional Record of Corporate Legal Excellence",
      heroSubtitle:
        "Recognising counsel and general counsel who set the benchmark in corporate legal practice through commercial acumen, strategic judgement and leadership.",
      visibleOnHomepage: true,
      homepageOrder: 2,
      homepageSubtitle: "M&A & Transactional",
      directoryPublished: true,
      hideEmptyBands: true,
      bands: [
        {
          id: "ma",
          matchCategory: "CORPORATE & M&A COUNSEL™",
          shortLabel: "Corporate & M&A",
          tag: "THE PRINCIPAL RECORD",
          title: "CORPORATE & M&A COUNSEL™",
          subtitle: "M&A · Corporate Advisory · Joint Ventures · Strategic Transactions",
          visible: true,
          order: 1,
          defaultView: "carousel",
        },
        {
          id: "private-capital",
          matchCategory: "PRIVATE CAPITAL COUNSEL™",
          shortLabel: "Private Capital",
          tag: "FINANCIAL SPONSORS RECORD",
          title: "PRIVATE CAPITAL COUNSEL™",
          subtitle: "Private Equity · Venture Capital · Investments · Funds · Acquisitions",
          visible: true,
          order: 2,
          defaultView: "carousel",
        },
        {
          id: "finance",
          matchCategory: "FINANCE & MARKETS COUNSEL™",
          shortLabel: "Finance & Markets",
          tag: "THE FINANCIAL TRANSACTIONS RECORD",
          title: "FINANCE & MARKETS COUNSEL™",
          subtitle: "Banking · Finance · Capital Markets · Securities · Structured Finance",
          visible: true,
          order: 3,
          defaultView: "carousel",
        },
        {
          id: "in-house",
          matchCategory: "IN-HOUSE CORPORATE COUNSEL™",
          shortLabel: "In-House Counsel",
          tag: "DRIVING BUSINESS STRATEGY & GOVERNANCE",
          title: "IN-HOUSE CORPORATE COUNSEL™",
          subtitle: "General Counsel · Chief Legal Officers · Head of Legal",
          visible: true,
          order: 4,
          defaultView: "carousel",
        },
      ],
    },
    "litigation-masters": {
      slug: "litigation-masters",
      divisionDbValue: "Litigation Masters™",
      name: "Litigation Masters™",
      publicPath: "/juris-index/professionals/litigation-masters",
      heroEyebrow: "The Institutional Record of Litigation Masters Excellence",
      heroSubtitle:
        "Recognising litigators and arbitration counsel who set the benchmark in dispute resolution through exceptional advocacy, courtroom authority and strategic judgement.",
      visibleOnHomepage: true,
      homepageOrder: 3,
      homepageSubtitle: "Disputes & Arbitration",
      directoryPublished: true,
      hideEmptyBands: true,
      bands: [
        {
          id: "principal",
          matchCategory: "Litigation Masters 2027",
          shortLabel: "Litigation Masters",
          tag: "TIER I · THE PRINCIPAL RECORD",
          title: "Litigation Masters 2027",
          subtitle: "Senior Advocates · Lead Trial Counsel · International Arbitration Chairs",
          visible: true,
          order: 1,
          defaultView: "carousel",
        },
        {
          id: "distinguished",
          matchCategory: "Distinguished Litigators",
          shortLabel: "Distinguished",
          tag: "TIER II · DISTINGUISHED RECORD",
          title: "Distinguished Litigators",
          subtitle: "Dispute Resolution Partners · Appellate Specialists · Regulatory Counsel",
          visible: true,
          order: 2,
          defaultView: "carousel",
        },
        {
          id: "next-gen",
          matchCategory: "Next Generation",
          shortLabel: "Next Generation",
          tag: "TIER III · NEXT GENERATION",
          title: "Next Generation",
          subtitle: "Emerging Trial Advocates · Arbitration Rising Counsel · Specialist Litigators",
          visible: true,
          order: 3,
          defaultView: "carousel",
        },
      ],
    },
    "women-leaders": {
      slug: "women-leaders",
      divisionDbValue: "Women Leaders™",
      name: "Women Leaders™",
      publicPath: "/juris-index/professionals/women-leaders",
      heroEyebrow: "The Institutional Record of Women Leaders Excellence",
      heroSubtitle:
        "Recognising exceptional women lawyers and general counsel who set the benchmark in legal practice through outstanding expertise, influence and leadership.",
      visibleOnHomepage: true,
      homepageOrder: 4,
      homepageSubtitle: "Executive Influence",
      directoryPublished: true,
      hideEmptyBands: true,
      bands: [
        {
          id: "principal",
          matchCategory: "Women Leaders 2027",
          shortLabel: "Women Leaders",
          tag: "TIER I · THE PRINCIPAL RECORD",
          title: "Women Leaders 2027",
          subtitle: "Managing Partners · Senior Counsel · Institutional Practice Chairs",
          visible: true,
          order: 1,
          defaultView: "carousel",
        },
        {
          id: "distinguished",
          matchCategory: "Distinguished Women",
          shortLabel: "Distinguished",
          tag: "TIER II · DISTINGUISHED RECORD",
          title: "Distinguished Women",
          subtitle: "Practice Group Heads · General Counsel · Cross-Border Legal Strategists",
          visible: true,
          order: 2,
          defaultView: "carousel",
        },
        {
          id: "next-gen",
          matchCategory: "Next Generation",
          shortLabel: "Next Generation",
          tag: "TIER III · NEXT GENERATION",
          title: "Next Generation",
          subtitle: "Rising Partners · Emerging General Counsel · Specialist Leaders",
          visible: true,
          order: 3,
          defaultView: "carousel",
        },
      ],
    },
    "future-leaders": {
      slug: "future-leaders",
      divisionDbValue: "Future Leaders™",
      name: "Future Leaders™",
      publicPath: "/juris-index/professionals/future-leaders",
      heroEyebrow: "The Institutional Record of Future Leaders Excellence",
      heroSubtitle:
        "Recognising rising legal stars and next-generation partners shaping the future of the legal profession through commercial insight, innovation and excellence.",
      visibleOnHomepage: true,
      homepageOrder: 5,
      homepageSubtitle: "Next-Gen Partners",
      directoryPublished: true,
      hideEmptyBands: true,
      bands: [
        {
          id: "principal",
          matchCategory: "Future Leaders 2027",
          shortLabel: "Future Leaders",
          tag: "TIER I · THE PRINCIPAL RECORD",
          title: "Future Leaders 2027",
          subtitle: "Next-Generation Partners · Emerging Practice Leads · Rising In-House Counsel",
          visible: true,
          order: 1,
          defaultView: "carousel",
        },
        {
          id: "distinguished",
          matchCategory: "Distinguished Future Leaders",
          shortLabel: "Distinguished",
          tag: "TIER II · DISTINGUISHED RECORD",
          title: "Distinguished Future Leaders",
          subtitle: "Counsel · Managing Associates · Cross-Border Rising Specialists",
          visible: true,
          order: 2,
          defaultView: "carousel",
        },
        {
          id: "next-gen",
          matchCategory: "Next Generation",
          shortLabel: "Next Generation",
          tag: "TIER III · NEXT GENERATION",
          title: "Next Generation",
          subtitle: "Senior Associates · Emerging Advocates · High-Impact Legal Talent",
          visible: true,
          order: 3,
          defaultView: "carousel",
        },
      ],
    },
    "legal-innovation": {
      slug: "legal-innovation",
      divisionDbValue: "Legal Innovation Excellence™",
      name: "Legal Innovation Excellence™",
      publicPath: "/juris-index/legal-innovation",
      heroEyebrow: "The Institutional Record of Legal Innovation Excellence",
      heroSubtitle:
        "Recognising pioneers, legal technology platforms and progressive institutions transforming the legal landscape through AI, automation and modern practice models.",
      visibleOnHomepage: true,
      homepageOrder: 6,
      homepageSubtitle: "Technology & AI",
      directoryPublished: true,
      hideEmptyBands: true,
      bands: [
        {
          id: "principal",
          matchCategory: "Legal Innovation 2027",
          shortLabel: "Legal Innovation",
          tag: "TIER I · THE PRINCIPAL RECORD",
          title: "Legal Innovation 2027",
          subtitle: "Legal AI Platforms · Enterprise LegalTech · Practice Innovation Leaders",
          visible: true,
          order: 1,
          defaultView: "carousel",
        },
        {
          id: "distinguished",
          matchCategory: "Distinguished Innovators",
          shortLabel: "Distinguished",
          tag: "TIER II · DISTINGUISHED RECORD",
          title: "Distinguished Innovators",
          subtitle: "Contract Lifecycle & RegTech · Legal Operations · Knowledge Systems",
          visible: true,
          order: 2,
          defaultView: "carousel",
        },
        {
          id: "pioneers",
          matchCategory: "Pioneers",
          shortLabel: "Pioneers",
          tag: "TIER III · PIONEERS",
          title: "Pioneers",
          subtitle: "Emerging LegalTech Founders · Access-to-Justice Platforms · Next-Gen Tools",
          visible: true,
          order: 3,
          defaultView: "carousel",
        },
      ],
    },
  },
};

/**
 * Safely merges partial/older saved SiteConfig objects with DEFAULT_SITE_CONFIG
 * so missing keys or newly added fields never cause undefined crashes.
 */
export function mergeSiteConfig(saved: Partial<SiteConfig> | null | undefined): SiteConfig {
  if (!saved || typeof saved !== "object") return structuredClone(DEFAULT_SITE_CONFIG);

  const mergedDivisions = { ...structuredClone(DEFAULT_SITE_CONFIG.divisions) };
  if (saved.divisions && typeof saved.divisions === "object") {
    (Object.keys(mergedDivisions) as DivisionSlug[]).forEach((slug) => {
      const incoming = saved.divisions?.[slug];
      if (!incoming) return;
      const defaultDiv = mergedDivisions[slug];
      const mergedBands = defaultDiv.bands.map((defBand) => {
        const found = Array.isArray(incoming.bands)
          ? incoming.bands.find((b) => b.id === defBand.id)
          : undefined;
        return found ? { ...defBand, ...found } : defBand;
      });
      mergedBands.sort((a, b) => a.order - b.order);
      mergedDivisions[slug] = {
        directoryPublished: true,
        hideEmptyBands: true,
        ...defaultDiv,
        ...incoming,
        bands: mergedBands,
      };
    });
  }

  return {
    updatedAt: saved.updatedAt || DEFAULT_SITE_CONFIG.updatedAt,
    general: { ...DEFAULT_SITE_CONFIG.general, ...(saved.general || {}) },
    announcement: { ...DEFAULT_SITE_CONFIG.announcement, ...(saved.announcement || {}) },
    navigation:
      Array.isArray(saved.navigation) && saved.navigation.length > 0
        ? saved.navigation
        : structuredClone(DEFAULT_SITE_CONFIG.navigation),
    networkPage: { ...DEFAULT_SITE_CONFIG.networkPage, ...(saved.networkPage || {}) },
    divisions: mergedDivisions,
  };
}

/** Client-side helper to fetch the active SiteConfig (falls back cleanly to defaults) */
export async function fetchSiteConfigClient(): Promise<SiteConfig> {
  try {
    const res = await fetch("/api/site-config", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      return mergeSiteConfig(data);
    }
  } catch {
    // fall back to default config
  }
  return structuredClone(DEFAULT_SITE_CONFIG);
}
