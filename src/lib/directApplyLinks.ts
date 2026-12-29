import type { Track } from "@/lib/submissionStore";

export interface DirectDivisionApplyMeta {
  slug:
    | "law-firms"
    | "corporate-elite"
    | "litigation-masters"
    | "women-leaders"
    | "future-leaders"
    | "legal-innovation";
  num: string;
  track: Exclude<Track, null>;
  title: string;
  shortTitle: string;
  applicantKind: string;
  tagline: string;
  applyPath: string;
  registryPath: string;
  aliases: string[];
}

export const DIRECT_DIVISION_APPLY_LINKS: DirectDivisionApplyMeta[] = [
  {
    slug: "law-firms",
    num: "01",
    track: "law_firm_excellence",
    title: "Law Firm Excellence™",
    shortTitle: "Law Firm Excellence",
    applicantKind: "Institutional Law Firm Dossier",
    tagline:
      "Direct institutional recognition submission for law firms and specialist chambers.",
    applyPath: "/apply/law-firms",
    registryPath: "/juris-index/law-firms",
    aliases: ["law-firms", "law_firm_excellence", "law-firm-excellence", "firms"],
  },
  {
    slug: "corporate-elite",
    num: "02",
    track: "corporate_elite",
    title: "Corporate Elite™",
    shortTitle: "Corporate Elite",
    applicantKind: "Individual Corporate & GC Dossier",
    tagline:
      "Direct practitioner submission for corporate, M&A, finance, private capital, and general counsel.",
    applyPath: "/apply/corporate-elite",
    registryPath: "/juris-index/professionals/corporate-elite",
    aliases: ["corporate-elite", "corporate_elite", "corporate"],
  },
  {
    slug: "litigation-masters",
    num: "03",
    track: "litigation_masters",
    title: "Litigation Masters™",
    shortTitle: "Litigation Masters",
    applicantKind: "Individual Disputes & Advocacy Dossier",
    tagline:
      "Direct practitioner submission for trial counsel, senior advocates, and arbitration specialists.",
    applyPath: "/apply/litigation-masters",
    registryPath: "/juris-index/professionals/litigation-masters",
    aliases: ["litigation-masters", "litigation_masters", "litigation"],
  },
  {
    slug: "women-leaders",
    num: "04",
    track: "women_leaders",
    title: "Women Leaders™",
    shortTitle: "Women Leaders",
    applicantKind: "Individual Leadership Dossier",
    tagline:
      "Direct practitioner submission for distinguished women partners, advocates, and general counsel.",
    applyPath: "/apply/women-leaders",
    registryPath: "/juris-index/professionals/women-leaders",
    aliases: ["women-leaders", "women_leaders", "women"],
  },
  {
    slug: "future-leaders",
    num: "05",
    track: "future_leaders",
    title: "Future Leaders™",
    shortTitle: "Future Leaders",
    applicantKind: "Emerging Partner & Counsel Dossier",
    tagline:
      "Direct practitioner submission for rising partners and next-generation specialist counsel.",
    applyPath: "/apply/future-leaders",
    registryPath: "/juris-index/professionals/future-leaders",
    aliases: ["future-leaders", "future_leaders", "future"],
  },
  {
    slug: "legal-innovation",
    num: "06",
    track: "legal_innovation",
    title: "Legal Innovation Excellence™",
    shortTitle: "Legal Innovation",
    applicantKind: "LegalTech & Innovation Dossier",
    tagline:
      "Direct institutional submission for legal AI platforms, technology providers, and practice innovators.",
    applyPath: "/apply/legal-innovation",
    registryPath: "/juris-index/legal-innovation",
    aliases: [
      "legal-innovation",
      "legal_innovation",
      "legal-innovators",
      "innovation",
    ],
  },
];

export function resolveDirectDivision(
  rawSlugOrTrack: string | null | undefined
): DirectDivisionApplyMeta | null {
  if (!rawSlugOrTrack) return null;
  const clean = rawSlugOrTrack.trim().toLowerCase();
  if (!clean) return null;
  return (
    DIRECT_DIVISION_APPLY_LINKS.find(
      (d) => d.slug === clean || d.track === clean || d.aliases.includes(clean)
    ) || null
  );
}

export function buildFormalInvitationText(
  meta: DirectDivisionApplyMeta,
  origin: string
): string {
  const fullUrl = `${origin.replace(/\/+$/, "")}${meta.applyPath}`;
  return `Dear Counsel,\n\nYou are invited to submit your official recognition dossier for ${meta.title} (2027 Edition) in The Juris Standard Index™.\n\nDirect Application Portal:\n${fullUrl}\n\nSimply verify or create your confidential applicant credentials on the portal page to access the ${meta.title} form directly.\n\nWarm regards,\nEditorial Secretariat\nThe Juris Standard™`;
}
