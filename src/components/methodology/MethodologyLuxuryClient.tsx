"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Eye,
  FileCheck,
  Globe,
  GraduationCap,
  Headphones,
  Info,
  Landmark,
  Library,
  Lightbulb,
  Lock,
  Mail,
  PenTool,
  Scale,
  ScrollText,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

const CHAPTER_NAV = [
  { id: "principles", num: "01", label: "Philosophy & Principles" },
  { id: "framework", num: "02", label: "6-Stage Review Process" },
  { id: "criteria", num: "03", label: "Evaluation Criteria" },
  { id: "programmes", num: "04", label: "Six Programmes" },
  { id: "governance", num: "05", label: "Governance & Charter" },
  { id: "faq", num: "06", label: "FAQs & Editorial Office" },
];

const CORE_PRINCIPLES = [
  {
    num: "01",
    tag: "AUTONOMOUS",
    title: "Independence",
    icon: Scale,
    description:
      "Editorial determinations remain strictly independent—separate from commercial relationships, sponsorships, advertising, or external pressure.",
  },
  {
    num: "02",
    tag: "SUBSTANCE",
    title: "Merit",
    icon: Award,
    description:
      "Recognition reflects demonstrable professional capability, complex representation, leadership, scholarship, and meaningful contribution to the profession.",
  },
  {
    num: "03",
    tag: "CONSISTENCY",
    title: "Integrity",
    icon: ShieldCheck,
    description:
      "Every submitted dossier is examined with institutional fairness, factual verification, and consistent application of published standards.",
  },
  {
    num: "04",
    tag: "CLARITY",
    title: "Transparency",
    icon: Eye,
    description:
      "Our assessment continuum, qualitative considerations, and governance policies are published openly so applicants understand how decisions are reached.",
  },
];

const SIX_STAGES = [
  {
    id: 1,
    code: "STAGE 01",
    title: "Dossier Submission",
    subtitle: "Structured credential intake via the Official Submission Portal",
    icon: PenTool,
    summary:
      "Candidates or institutions submit a structured editorial dossier aligned with their designated Recognition Division, detailing practice scope, representative work, and institutional standing.",
    points: [
      "Proportionate, structured intake capturing core identity, practice specialisations, and supporting documentation.",
      "Direct division submission links allow applicants to enter their exact programme form immediately after account verification.",
      "Submission initiates independent editorial consideration and does not by itself imply or guarantee recognition.",
    ],
    outcomeLabel: "Assigned Official Application Reference & Queued for Screening",
  },
  {
    id: 2,
    code: "STAGE 02",
    title: "Editorial Screening",
    subtitle: "Eligibility, completeness, and jurisdictional verification",
    icon: Shield,
    summary:
      "Preliminary compliance review by the Editorial Secretariat to confirm completeness of credentials, practice alignment, and documentary veracity.",
    points: [
      "Confirmation that mandatory credentials, practice designations, and primary visual/CV files are properly attached.",
      "Verification of division alignment (e.g., institutional law firm vs. individual practitioner or legal innovation entity).",
      "Where clarification is required, the Secretariat may request supplementary particulars prior to formal research.",
    ],
    outcomeLabel: "Advanced to Research · Clarification Requested · Or Deferred",
  },
  {
    id: 3,
    code: "STAGE 03",
    title: "Editorial Research",
    subtitle: "Independent corroboration and contextual practice analysis",
    icon: Search,
    summary:
      "Qualitative analysis combining submitted dossier particulars with publicly verifiable legal records, institutional stature, and published work.",
    points: [
      "Review of verifiable mandates, reported decisions, regulatory engagements, and scholarly publications.",
      "Contextual calibration respecting the scale, jurisdiction, and specialist nature of the candidate's practice.",
      "Establishes the evidentiary foundation for deliberation by the Editorial Board.",
    ],
    outcomeLabel: "Compiled Research Dossier Presented for Evaluation",
  },
  {
    id: 4,
    code: "STAGE 04",
    title: "Qualitative Evaluation",
    subtitle: "Holistic deliberation against nine published dimensions",
    icon: Scale,
    summary:
      "Considered qualitative assessment by the Editorial Board against programme-specific benchmarks and our four foundational principles.",
    points: [
      "Deliberate human editorial judgement rather than opaque automated scoring or commercial rankings.",
      "Balanced evaluation across technical mastery, complexity of mandates, ethical standing, and leadership.",
      "Boutique specialists and emerging leaders are assessed on calibre and impact rather than headcount alone.",
    ],
    outcomeLabel: "Formal Editorial Recommendation Recorded",
  },
  {
    id: 5,
    code: "STAGE 05",
    title: "Editorial Determination",
    subtitle: "Autonomous final decision & band classification",
    icon: Award,
    summary:
      "Independent final determination reached by the Editorial Board, assigning recognised candidates to their appropriate tier or category band.",
    points: [
      "Determinations include: Recognised (with designated Band/Category), Supplementary Information Requested, Deferred, or Not Recognised.",
      "Internal deliberations remain confidential to safeguard editorial autonomy and candidate privacy.",
      "All recognition determinations reflect the independent editorial opinion of Juris Standard.",
    ],
    outcomeLabel: "Official Determination & Band Classification Issued",
  },
  {
    id: 6,
    code: "STAGE 06",
    title: "Archival Publication",
    subtitle: "Permanent Registry entry, Record ID, and Vault credentials",
    icon: Library,
    summary:
      "Formal inscription into The Juris Standard Index™ with a permanent verifiable Record ID, editorial citation, and owner-locked credential vault.",
    points: [
      "Publication of the official profile dossier, biography, practice tags, and recognition rationale.",
      "Issuance of a unique Record ID, QR verification endpoint, Official Certificate, and Digital Share Card.",
      "Periodic editorial maintenance to ensure ongoing factual accuracy across annual editions.",
    ],
    outcomeLabel: "Enshrined in The Juris Standard Index™",
  },
];

const EVALUATION_CRITERIA = [
  {
    id: "01",
    tag: "TENURE",
    title: "Professional Experience",
    icon: Briefcase,
    content:
      "Consistency, depth, and maturity of active legal practice demonstrated across sustained periods.",
  },
  {
    id: "02",
    tag: "MASTERY",
    title: "Specialist Expertise",
    icon: Award,
    content:
      "Technical command, doctrinal precision, and authority within defined practice specialisations.",
  },
  {
    id: "03",
    tag: "STEWARDSHIP",
    title: "Practice Leadership",
    icon: TrendingUp,
    content:
      "Guiding practice groups, leading complex transactions or disputes, and upholding ethical standards.",
  },
  {
    id: "04",
    tag: "CONTRIBUTION",
    title: "Institutional & Civic Impact",
    icon: GraduationCap,
    content:
      "Advancing legal education, policy discourse, pro bono representation, and professional bodies.",
  },
  {
    id: "05",
    tag: "SCHOLARSHIP",
    title: "Thought Leadership",
    icon: BookOpen,
    content:
      "Authoring legal commentary, treatises, and doctrinal insights shaping professional understanding.",
  },
  {
    id: "06",
    tag: "GOVERNANCE",
    title: "Institutional Maturity",
    icon: Building2,
    content:
      "Organisational governance, service consistency, client stewardship, and team development.",
  },
  {
    id: "07",
    tag: "ARCHITECTURE",
    title: "Innovation & Modernisation",
    icon: Lightbulb,
    content:
      "Responsible adoption of legal technology, knowledge systems, and modern delivery models.",
  },
  {
    id: "08",
    tag: "OUTLOOK",
    title: "Cross-Border Calibre",
    icon: Globe,
    content:
      "Capability in multi-jurisdictional matters, international arbitration, and comparative advisory.",
  },
  {
    id: "09",
    tag: "CONTINUITY",
    title: "Sustained Distinction",
    icon: Clock,
    content:
      "Enduring professional standing and peer credibility rather than transient promotional visibility.",
  },
];

const PROGRAMMES = [
  {
    num: "01",
    title: "Law Firm Excellence™",
    tag: "INSTITUTIONAL",
    target: "Law Firms & Chambers",
    icon: Building2,
    desc: "Recognising law firms demonstrating institutional capability, multidisciplinary depth, and enduring client leadership.",
    registryHref: "/juris-index/law-firms",
    applyHref: "/apply/law-firms",
  },
  {
    num: "02",
    title: "Corporate Elite™",
    tag: "TRANSACTIONAL & GC",
    target: "Corporate Partners & General Counsel",
    icon: Award,
    desc: "Honouring corporate, M&A, private capital, finance counsel, and in-house general counsel guiding enterprise strategy.",
    registryHref: "/juris-index/professionals/corporate-elite",
    applyHref: "/apply/corporate-elite",
  },
  {
    num: "03",
    title: "Litigation Masters™",
    tag: "DISPUTES & ARBITRATION",
    target: "Senior Advocates & Trial Counsel",
    icon: Scale,
    desc: "Acknowledging courtroom advocates, appellate specialists, and arbitration counsel shaping commercial dispute outcomes.",
    registryHref: "/juris-index/professionals/litigation-masters",
    applyHref: "/apply/litigation-masters",
  },
  {
    num: "04",
    title: "Women Leaders™",
    tag: "LEADERSHIP",
    target: "Distinguished Women Practitioners",
    icon: Sparkles,
    desc: "Celebrating accomplished women managing partners, advocates, and general counsel setting benchmarks across the profession.",
    registryHref: "/juris-index/professionals/women-leaders",
    applyHref: "/apply/women-leaders",
  },
  {
    num: "05",
    title: "Future Leaders™",
    tag: "NEXT GENERATION",
    target: "Emerging Partners & Rising Counsel",
    icon: Star,
    desc: "Recognising high-calibre next-generation partners and specialist counsel demonstrating exceptional trajectory.",
    registryHref: "/juris-index/professionals/future-leaders",
    applyHref: "/apply/future-leaders",
  },
  {
    num: "06",
    title: "Legal Innovation Excellence™",
    tag: "LEGALTECH & AI",
    target: "Legal Technology & Innovation Entities",
    icon: Cpu,
    desc: "Documenting legal AI platforms, enterprise systems, and practice innovators transforming modern legal delivery.",
    registryHref: "/juris-index/legal-innovation",
    applyHref: "/apply/legal-innovation",
  },
];

const GOVERNANCE_POLICIES = [
  {
    title: "Editorial Firewall",
    icon: Landmark,
    content:
      "The Editorial Board operates independently of commercial partnerships or membership programmes. Recognition cannot be purchased.",
  },
  {
    title: "Factual Veracity",
    icon: Info,
    content:
      "Applicants bear full responsibility for the accuracy of submitted particulars. Material misrepresentation results in disqualification or revocation.",
  },
  {
    title: "Living Archival Records",
    icon: FileCheck,
    content:
      "Published records are maintained with permanent identifiers. Verified factual updates (such as partner elevations or office changes) may be requested.",
  },
  {
    title: "Rectification Protocol",
    icon: ShieldAlert,
    content:
      "Substantiated correction notices are reviewed promptly by the Editorial Secretariat to preserve the accuracy of the public registry.",
  },
  {
    title: "Confidentiality of Review",
    icon: Lock,
    content:
      "Non-public submission notes, supporting files, and internal board deliberations are held in strict editorial confidence.",
  },
  {
    title: "Nature of Recognition",
    icon: ScrollText,
    content:
      "Recognition represents the independent editorial assessment of Juris Standard and does not constitute statutory licensing or regulatory accreditation.",
  },
];

const FAQS = [
  {
    q: "Does submitting a dossier guarantee recognition in The Juris Standard Index™?",
    a: "No. Submitting a dossier initiates formal screening and editorial research. Recognition is conferred solely on the basis of independent qualitative evaluation against our published criteria.",
  },
  {
    q: "Is there a direct application link for a specific division (such as Law Firm Excellence™ or Corporate Elite™)?",
    a: "Yes. Each of our six divisions has a dedicated direct application URL (for example, /apply/law-firms or /apply/corporate-elite) that opens directly to that division's submission workflow.",
  },
  {
    q: "Why is account sign-in required before completing an application?",
    a: "Authenticated submission links your dossier securely to your verified email address—allowing auto-saved progress, encrypted document uploads, real-time application tracking, and owner-only access to your Official Certificate and Share Card upon approval.",
  },
  {
    q: "May a law firm and its individual partners submit separate applications?",
    a: "Yes. An institution may submit under Law Firm Excellence™ while individual partners or counsel submit under specialist tracks such as Corporate Elite™, Litigation Masters™, Women Leaders™, or Future Leaders™. Each dossier is evaluated independently.",
  },
  {
    q: "What is the typical timeline for editorial evaluation?",
    a: "Standard review cycles generally require two to four weeks depending on the division, verification of supporting particulars, and the active editorial calendar.",
  },
  {
    q: "Can supplementary clarification be requested during review?",
    a: "Yes. During Editorial Screening or Research, the Secretariat may contact the designated email address to verify specific mandates, dates, or credentials.",
  },
];

const OFFICE_DESKS = [
  {
    title: "Editorial Secretariat",
    role: "Methodology & Evaluations",
    email: "editorial@jurisstandard.com",
    icon: Mail,
  },
  {
    title: "Submissions & Records",
    role: "Dossier & Vault Verification",
    email: "submissions@jurisstandard.com",
    icon: Users,
  },
  {
    title: "Portal & Credentials",
    role: "Account & Technical Assistance",
    email: "support@jurisstandard.com",
    icon: Headphones,
  },
  {
    title: "Institutional Relations",
    role: "Forums, Press & Briefings",
    email: "office@jurisstandard.com",
    icon: Briefcase,
  },
];

export function MethodologyLuxuryClient() {
  const container =
    "w-full max-w-[1480px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  const [selectedStageId, setSelectedStageId] = useState<number>(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeStage =
    SIX_STAGES.find((s) => s.id === selectedStageId) || SIX_STAGES[0];
  const ActiveStageIcon = activeStage.icon;

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex-grow bg-[#040404]">
      {/* ════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL LUXURY MASTHEAD HERO (MATCHING INSIGHTS & ABOUT)
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#030303] pt-28 md:pt-32 pb-14 lg:pb-16 border-b border-[#C5A059]/20 overflow-hidden">
        {/* Classical Fluted Sanctuary Backdrop */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div
            className="absolute inset-0 opacity-[0.22]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(197,160,89,0.06) 0px, rgba(197,160,89,0.06) 1px, transparent 1px, transparent 110px)",
              maskImage:
                "radial-gradient(ellipse 80% 75% at 55% 45%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 85%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 80% 75% at 55% 45%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 85%)",
            }}
          />
          <div className="absolute top-1/2 right-[3%] -translate-y-1/2 w-[580px] h-[580px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.16)_0%,rgba(197,160,89,0.04)_44%,transparent_72%)]" />
          <div className="absolute top-[25%] left-[-6%] w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.07)_0%,transparent_70%)]" />
        </div>

        <div className={`${container} relative z-10`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center">
            {/* LEFT 7 COLUMNS: Classical Masthead */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                  <Scale className="w-3.5 h-3.5" />
                  Published Evaluation Charter
                </span>
                <span className="hidden sm:inline-block w-5 h-[1px] bg-[#C5A059]/45" />
                <span className="text-[10.5px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold">
                  Standards · Governance · Integrity
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl xl:text-[4.15rem] font-medium leading-[1.06] tracking-[0.06em] uppercase mb-3">
                <span className="text-[#FFFFF0] block mb-1">Editorial</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049] inline-block">
                  Methodology
                  <sup className="text-[0.32em] align-super ml-1.5 text-[#C5A059] font-sans font-semibold tracking-normal">
                    ™
                  </sup>
                </span>
              </h1>

              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/88 tracking-wide mb-5">
                A transparent, non-commercial framework documenting distinguished capability across the legal profession.
              </p>

              <p className="text-xs sm:text-sm text-white/75 leading-relaxed pl-4 border-l-2 border-[#C5A059]/55 max-w-2xl mb-7 font-light">
                The Juris Standard Index™ is governed by a structured six-stage editorial methodology designed to evaluate legal capability, leadership, and institutional standing through independent research and consistent qualitative benchmarks.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <Link
                  href="/enter-the-index"
                  className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                >
                  <span>Enter the Index</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => scrollToId("framework")}
                  className="jf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                >
                  <span>6-Stage Process</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToId("programmes")}
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/12 hover:border-[#C5A059]/45 bg-white/[0.02] text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-colors cursor-pointer"
                >
                  <span>Direct Division Links</span>
                </button>
              </div>

              {/* 3-Pillar Console */}
              <div className="grid grid-cols-3 border border-white/[0.09] bg-[#080808]/90 backdrop-blur-md rounded-[2px] divide-x divide-white/[0.08] max-w-2xl">
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    01 · Firewall
                  </span>
                  <span className="text-xs sm:text-sm font-serif text-white">
                    Non-Commercial
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    02 · Continuum
                  </span>
                  <span className="text-xs sm:text-sm font-serif text-[#E3CDA4]">
                    6 Review Stages
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    03 · Charter ID
                  </span>
                  <span className="text-xs sm:text-sm font-mono text-white/90">
                    JS-EDG-2027
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: Framed Charter & Seal Vitrine */}
            <div className="lg:col-span-5">
              <div className="relative border border-[#C5A059]/35 hover:border-[#C5A059]/60 bg-gradient-to-b from-[#0d0b08]/95 via-[#070707]/95 to-[#040404]/95 rounded-[2px] p-6 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.92)] transition-all">
                <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C5A059]/75 pointer-events-none" />

                <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/[0.08]">
                  <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
                    <Sparkles className="w-3 h-3" />
                    Core Editorial Axiom
                  </span>
                  <span className="px-2.5 py-0.5 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/35 text-[9px] uppercase tracking-[0.18em] text-[#E3CDA4] font-semibold">
                    2027 Standard
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-5">
                  <div className="w-20 h-20 rounded-full border border-[#C5A059]/40 bg-[#050505] p-1 flex items-center justify-center shadow-[0_0_30px_rgba(197,160,89,0.2)] shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/premium_juris_seal.png"
                      alt="The Juris Standard Seal"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-display-serif)] text-lg sm:text-xl text-[#FFFFF0] tracking-[0.04em] uppercase">
                      Merit Before Visibility
                    </h2>
                    <p className="font-[family-name:var(--font-editorial-serif)] italic text-sm sm:text-base text-[#E3CDA4]/85 mt-0.5">
                      &ldquo;Recognition founded on merit. Preserved with integrity.&rdquo;
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-white/70 font-light leading-relaxed mb-5">
                  Recognition in The Juris Standard Index™ reflects sustained legal capability, complexity of representation, and ethical leadership—never advertising spend or commercial sponsorship.
                </p>

                {/* Clean Unclipped Chapter Quick-Jump Grid */}
                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-white/[0.08]">
                  {CHAPTER_NAV.slice(0, 4).map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => scrollToId(ch.id)}
                      className="px-3 py-2.5 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/10 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.15em] text-white/75 hover:text-[#E3CDA4] transition-colors cursor-pointer text-left flex items-center justify-between gap-2"
                    >
                      <span>
                        {ch.num} · {ch.label}
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#C5A059] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          CLEAN UNCLIPPED CHAPTER NAVIGATION STRIP
      ════════════════════════════════════════════════════════════════ */}
      <div className="border-b border-white/[0.08] bg-[#070706]/95 backdrop-blur-xl sticky top-[68px] z-30">
        <div
          className={`${container} py-3 flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden`}
        >
          {CHAPTER_NAV.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToId(ch.id)}
              className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] bg-white/[0.02] hover:bg-[#C5A059]/14 border border-white/[0.08] hover:border-[#C5A059]/45 text-[10px] uppercase tracking-[0.18em] text-white/70 hover:text-[#FFF4D6] transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="font-mono text-[#C5A059]">{ch.num}</span>
              <span>{ch.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 01: EDITORIAL PHILOSOPHY & FOUR CORE PRINCIPLES
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="principles"
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#040404] scroll-mt-32"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                01 · Editorial Philosophy &amp; Pillars
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Four Non-Negotiable Principles
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/55 font-light max-w-md">
              Every research inquiry, dossier review, and editorial classification is governed by four foundational standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CORE_PRINCIPLES.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.num}
                  className="relative p-6 rounded-[2px] bg-gradient-to-b from-[#0d0c09] to-[#070706] border border-white/10 hover:border-[#C5A059]/45 transition-colors flex flex-col justify-between"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/45 to-transparent" />
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[10px] font-mono tracking-[0.22em] text-[#C5A059]">
                        PILLAR {p.num} · {p.tag}
                      </span>
                      <div className="w-8 h-8 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.5} />
                      </div>
                    </div>
                    <h3 className="font-[family-name:var(--font-display-serif)] text-lg text-[#FFFFF0] uppercase tracking-[0.04em] mb-2.5">
                      {p.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] leading-[1.75] text-white/70 font-light">
                      {p.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 02: INTERACTIVE 6-STAGE RECOGNITION FRAMEWORK
          (Spacious 12-Column Master-Detail Layout — Zero Clipped Dropdowns!)
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="framework"
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#060605] scroll-mt-32"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                02 · Assessment Continuum
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Six-Stage Recognition Process
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/55 font-light max-w-md">
              Select any stage on the left to inspect its verification protocol, evidentiary scope, and editorial outcomes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Cols: Clean Full-Width Stage Selector List (Never Truncated) */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {SIX_STAGES.map((st) => {
                const Icon = st.icon;
                const isSelected = st.id === activeStage.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStageId(st.id)}
                    className={`w-full text-left p-4 sm:p-5 rounded-[2px] border transition-all cursor-pointer flex items-start gap-4 ${
                      isSelected
                        ? "bg-gradient-to-r from-[#14110a] to-[#090806] border-[#C5A059]/65 shadow-[0_12px_35px_rgba(0,0,0,0.75)]"
                        : "bg-[#090908] border-white/10 hover:border-[#C5A059]/35"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-[2px] border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-[#C5A059]/20 border-[#C5A059] text-[#FFF4D6]"
                          : "bg-[#050505] border-white/12 text-white/45"
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="block text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059] mb-0.5">
                        {st.code}
                      </span>
                      <h3 className="font-serif text-base sm:text-lg text-white leading-snug">
                        {st.title}
                      </h3>
                      <p className="text-xs text-white/50 font-light mt-0.5 leading-relaxed">
                        {st.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 7 Cols: Spacious Active Stage Vitrine */}
            <div className="lg:col-span-7">
              <div className="relative rounded-[2px] border border-[#C5A059]/35 bg-gradient-to-b from-[#0e0c08] via-[#080807] to-[#050505] p-7 sm:p-9 shadow-[0_25px_75px_rgba(0,0,0,0.88)]">
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/75 to-transparent" />
                <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C5A059]/65 pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C5A059]/65 pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C5A059]/65 pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C5A059]/65 pointer-events-none" />

                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.08]">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/35 text-[10px] font-mono uppercase tracking-[0.22em] text-[#E3CDA4]">
                    <ActiveStageIcon className="w-3.5 h-3.5 text-[#C5A059]" />
                    {activeStage.code} OF 06
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                    Editorial Protocol
                  </span>
                </div>

                <h3 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em] mb-2">
                  {activeStage.title}
                </h3>
                <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg text-[#E3CDA4]/85 mb-5">
                  {activeStage.subtitle}
                </p>

                <p className="text-sm text-white/80 font-light leading-relaxed mb-6">
                  {activeStage.summary}
                </p>

                <div className="space-y-3 mb-7">
                  {activeStage.points.map((pt, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-[2px] bg-white/[0.02] border border-white/[0.07]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-[13px] text-white/75 font-light leading-relaxed">
                        {pt}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="block text-[9px] uppercase tracking-[0.22em] text-[#C5A059]">
                      Stage Milestone
                    </span>
                    <span className="text-xs text-[#E3CDA4] font-medium">
                      {activeStage.outcomeLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeStage.id > 1 && (
                      <button
                        type="button"
                        onClick={() => setSelectedStageId(activeStage.id - 1)}
                        className="px-3.5 py-2 rounded-[2px] border border-white/12 hover:border-[#C5A059]/45 text-[10px] uppercase tracking-[0.18em] text-white/70 hover:text-white cursor-pointer"
                      >
                        Prev
                      </button>
                    )}
                    {activeStage.id < SIX_STAGES.length ? (
                      <button
                        type="button"
                        onClick={() => setSelectedStageId(activeStage.id + 1)}
                        className="jf-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-[10px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
                      >
                        <span>Next Stage</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <Link
                        href="/enter-the-index"
                        className="jf-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-[10px] font-bold uppercase tracking-[0.18em]"
                      >
                        <span>Begin Submission</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 03: NINE QUALITATIVE EVALUATION DIMENSIONS
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="criteria"
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#040404] scroll-mt-32"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                03 · Qualitative Benchmarks
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Nine Editorial Considerations
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/55 font-light max-w-md">
              Holistic dimensions informing editorial judgement across diverse legal practices.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-7">
            {EVALUATION_CRITERIA.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="p-6 rounded-[2px] bg-[#090908] border border-white/10 hover:border-[#C5A059]/45 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 text-[#E3CDA4]" strokeWidth={1.5} />
                      </div>
                      <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#C5A059]">
                        Dimension {item.id}
                      </span>
                    </div>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-white/40">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-white/68 font-light leading-relaxed">
                    {item.content}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="p-5 rounded-[2px] bg-[#0b0a08] border border-[#C5A059]/25 flex items-start sm:items-center gap-3.5">
            <AlertCircle className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs sm:text-[13px] text-white/75 font-light leading-relaxed">
              <strong className="text-[#E3CDA4] font-medium">
                Contextual Weighting:
              </strong>{" "}
              No single factor mechanically dictates recognition. Dimensions are weighed proportionally according to the candidate&apos;s division, practice specialisations, and career stage.
            </p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 04: SIX RECOGNITION PROGRAMMES & DIRECT APPLY LINKS
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="programmes"
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#060605] scroll-mt-32"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                04 · Division Architecture &amp; Direct Application Links
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Six Official Recognition Programmes
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/55 font-light max-w-md">
              Explore any live registry or launch its direct division application form in one click.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROGRAMMES.map((prog) => {
              const Icon = prog.icon;
              return (
                <div
                  key={prog.num}
                  className="group flex flex-col justify-between p-6 rounded-[2px] bg-gradient-to-b from-[#0e0c08] to-[#070706] border border-[#C5A059]/25 hover:border-[#C5A059]/60 transition-all shadow-[0_18px_45px_rgba(0,0,0,0.8)]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-9 h-9 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.5} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/25 text-[9px] uppercase tracking-[0.18em] text-[#E3CDA4] font-semibold">
                        {prog.tag}
                      </span>
                    </div>

                    <span className="block text-[9.5px] font-mono uppercase tracking-[0.2em] text-white/45 mb-1">
                      Division {prog.num} · {prog.target}
                    </span>
                    <h3 className="font-serif text-xl text-white group-hover:text-[#FFF4D6] transition-colors mb-2.5">
                      {prog.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-white/68 font-light leading-relaxed mb-6">
                      {prog.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                    <Link
                      href={prog.registryHref}
                      className="text-[10px] uppercase tracking-[0.18em] text-white/65 hover:text-white transition-colors"
                    >
                      View Registry
                    </Link>
                    <Link
                      href={prog.applyHref}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[#C5A059]/14 hover:bg-[#C5A059] text-[#E3CDA4] hover:text-[#050505] border border-[#C5A059]/40 text-[10px] font-bold uppercase tracking-[0.18em] transition-all"
                    >
                      <span>Direct Apply</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 05: EDITORIAL GOVERNANCE & CHARTER
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="governance"
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#040404] scroll-mt-32"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                05 · Institutional Safeguards
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Editorial Governance &amp; Policies
              </h2>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
              Charter Ref · JS-DOC-EDG-2027
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GOVERNANCE_POLICIES.map((pol) => {
              const Icon = pol.icon;
              return (
                <div
                  key={pol.title}
                  className="p-6 rounded-[2px] bg-[#090908] border border-white/10 hover:border-[#C5A059]/40 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-[#E3CDA4]" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-base sm:text-lg text-white">
                      {pol.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-[13px] text-white/68 font-light leading-relaxed">
                    {pol.content}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 06: UNCLIPPED FULL-WIDTH FAQs & EDITORIAL OFFICE
      ════════════════════════════════════════════════════════════════ */}
      <section
        id="faq"
        className="py-16 lg:py-20 bg-[#060605] scroll-mt-32"
      >
        <div className={container}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left 7 Cols: Spacious Single-Column Unclipped FAQ Ledger */}
            <div className="lg:col-span-7">
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                06 · Clarifications &amp; Protocol
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em] mb-6">
                Frequently Asked Questions
              </h2>

              <div className="space-y-3">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={idx}
                      className={`rounded-[2px] border transition-colors ${
                        isOpen
                          ? "bg-[#0c0b08] border-[#C5A059]/50"
                          : "bg-[#090908] border-white/10 hover:border-white/25"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full p-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="text-[10px] font-mono text-[#C5A059] mt-1 shrink-0">
                            Q0{idx + 1}
                          </span>
                          <span className="font-serif text-base text-white leading-snug">
                            {faq.q}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#C5A059] shrink-0 mt-1 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pl-12 pt-1 border-t border-white/[0.06]">
                          <p className="text-xs sm:text-[13.5px] text-white/75 font-light leading-relaxed">
                            {faq.a}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Editorial Office Desks & Direct Candidacy Card */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                  Direct Correspondence
                </span>
                <h2 className="font-[family-name:var(--font-display-serif)] text-2xl text-[#FFFFF0] uppercase tracking-[0.04em] mb-6">
                  Editorial Office
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {OFFICE_DESKS.map((desk) => {
                    const Icon = desk.icon;
                    return (
                      <div
                        key={desk.title}
                        className="p-4 rounded-[2px] bg-[#090908] border border-white/10 hover:border-[#C5A059]/40 transition-colors flex flex-col justify-between"
                      >
                        <div>
                          <Icon
                            className="w-4 h-4 text-[#C5A059] mb-3"
                            strokeWidth={1.5}
                          />
                          <h3 className="font-serif text-sm text-white">
                            {desk.title}
                          </h3>
                          <span className="block text-[9.5px] uppercase tracking-[0.15em] text-white/45 mt-0.5 mb-3">
                            {desk.role}
                          </span>
                        </div>
                        <a
                          href={`mailto:${desk.email}`}
                          className="text-[11px] font-mono text-[#E3CDA4] hover:text-white break-all pt-2 border-t border-white/[0.06] transition-colors"
                        >
                          {desk.email}
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Candidacy Callout */}
              <div className="relative p-6 sm:p-7 rounded-[2px] border border-[#C5A059]/35 bg-gradient-to-b from-[#110e09] to-[#060605] shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/75 to-transparent" />
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059] mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  2027 Evaluation Cycle Open
                </span>
                <h3 className="font-[family-name:var(--font-display-serif)] text-xl text-white uppercase tracking-[0.04em] mb-2">
                  Submit an Official Dossier
                </h3>
                <p className="text-xs text-white/65 font-light leading-relaxed mb-5">
                  Begin a general submission or select any specific division above to enter its dedicated application portal directly.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/enter-the-index"
                    className="jf-btn-primary inline-flex items-center gap-2 px-6 py-3 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
                  >
                    <span>Enter the Index</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/juris-index"
                    className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px]"
                  >
                    <span>Browse Registry</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
