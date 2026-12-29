"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Eye,
  Feather,
  Globe,
  Landmark,
  Loader2,
  Mail,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  AlertCircle,
} from "lucide-react";
import { INDIA_CITIES_AND_CAPITALS } from "@/lib/jurisCities";

const EMAIL_REGEX =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

const ARCHITECTURE_TABS = [
  {
    id: "index",
    numeral: "I",
    code: "01 · RECOGNITION REGISTRY",
    title: "The Juris Standard Index™",
    epigraph: "Structured, merit-based documentation of legal capability and standing.",
    summary:
      "An independent editorial initiative dedicated to recognising and documenting distinguished law firms, practitioners, general counsel, and legal innovators through specialised divisions and a published evaluation methodology.",
    highlights: [
      "Six dedicated recognition divisions tailored to distinct spheres of legal practice",
      "Non-commercial editorial evaluation independent of sponsorship or paid placement",
      "Permanent archival record with verified digital credentials and citation identifiers",
    ],
    primaryHref: "/juris-index",
    primaryLabel: "Explore The Index",
    secondaryHref: "/enter-the-index",
    secondaryLabel: "Submit a Dossier",
    icon: Landmark,
  },
  {
    id: "editorial",
    numeral: "II",
    code: "02 · PUBLICATIONS & JOURNAL",
    title: "Insights & Flagship Magazine",
    epigraph: "Doctrinal commentary, executive summaries, and annual folio editions.",
    summary:
      "Our editorial wing publishes peer-reviewed legal perspectives, practitioner articles, and our flagship digital magazine—offering a permanent forum for rigorous legal thought and cross-border analysis.",
    highlights: [
      "Open practitioner submission studio with editorial review and curation",
      "Interactive two-page digital magazine folio and archival print formatting",
      "Focused rubrics covering Articles, Thought Leadership, and Executive Commentary",
    ],
    primaryHref: "/insights",
    primaryLabel: "Read Insights & Editorial",
    secondaryHref: "/magazine",
    secondaryLabel: "Open Digital Magazine",
    icon: Feather,
  },
  {
    id: "intelligence",
    numeral: "III",
    code: "03 · RESEARCH & ANALYSIS",
    title: "Legal Intelligence",
    epigraph: "Examining regulatory evolution, transactions, disputes, and institutional shifts.",
    summary:
      "Research briefings and market perspectives examining developments across corporate law, dispute resolution, regulatory governance, and legal technology across jurisdictions.",
    highlights: [
      "Practice-area briefings on regulatory reform and cross-border mandates",
      "Comparative perspectives respecting distinct national legal traditions",
      "Structured research informing our annual editorial recognition cycles",
    ],
    primaryHref: "/intelligence",
    primaryLabel: "Explore Legal Intelligence",
    secondaryHref: "/methodology",
    secondaryLabel: "Assessment Methodology",
    icon: Globe,
  },
  {
    id: "network",
    numeral: "IV",
    code: "04 · FELLOWSHIP & FORUMS",
    title: "Global Legal Network & Forums",
    epigraph: "Measured professional dialogue among senior practitioners and general counsel.",
    summary:
      "An invitation-governed professional circle and roundtable series bringing together managing partners, senior advocates, general counsel, and legal innovators for substantive exchange.",
    highlights: [
      "Closed-door editorial briefings and practice-group roundtables",
      "Direct cross-border peer dialogue among verified legal leaders",
      "Founding Charter consideration open to senior institutional representatives",
    ],
    primaryHref: "/network",
    primaryLabel: "Explore Global Network",
    secondaryHref: "/membership",
    secondaryLabel: "Private Membership",
    icon: Users,
  },
];

const SIX_DIVISIONS = [
  {
    num: "01",
    title: "Law Firm Excellence™",
    scope: "Principal, Distinguished & Rising Institutional Practices",
    href: "/juris-index/law-firms",
    image: "/images/trophy_law_firm.jpg?v=2",
  },
  {
    num: "02",
    title: "Corporate Elite™",
    scope: "M&A, Private Capital, Finance & In-House General Counsel",
    href: "/juris-index/professionals/corporate-elite",
    image: "/images/trophy_corporate_elite.jpg?v=2",
  },
  {
    num: "03",
    title: "Litigation Masters™",
    scope: "Trial Advocacy, Appellate Practice & International Arbitration",
    href: "/juris-index/professionals/litigation-masters",
    image: "/images/trophy_litigation_master.jpg?v=2",
  },
  {
    num: "04",
    title: "Women Leaders™",
    scope: "Distinguished Women Partners, Advocates & General Counsel",
    href: "/juris-index/professionals/women-leaders",
    image: "/images/trophy_women_leaders.jpg?v=2",
  },
  {
    num: "05",
    title: "Future Leaders™",
    scope: "Emerging Partners & Next-Generation Legal Counsel",
    href: "/juris-index/professionals/future-leaders",
    image: "/images/trophy_future_leaders.jpg?v=2",
  },
  {
    num: "06",
    title: "Legal Innovators™",
    scope: "Legal Technology, AI Systems & Modern Practice Architecture",
    href: "/juris-index/legal-innovation",
    image: "/images/trophy_legal_innovators.jpg?v=2",
  },
];

const PRINCIPLES = [
  {
    numeral: "01",
    title: "Independence",
    description:
      "Editorial judgement remains strictly separate from commercial sponsorship, advertising, or external influence.",
    icon: Scale,
  },
  {
    numeral: "02",
    title: "Merit",
    description:
      "Recognition is guided solely by professional capability, complexity of work, ethical standing, and leadership.",
    icon: Award,
  },
  {
    numeral: "03",
    title: "Integrity",
    description:
      "Every submission, research briefing, and publication is approached with verification, accuracy, and fairness.",
    icon: ShieldCheck,
  },
  {
    numeral: "04",
    title: "Transparency",
    description:
      "Clearly published criteria and structured editorial processes define how every assessment is conducted.",
    icon: Eye,
  },
];

const INSTITUTIONAL_EVENTS = [
  {
    id: "editorial-briefing",
    format: "Editorial Briefing · Online & Chambers",
    cycle: "2027 Recognition Cycle",
    title: "The Juris Standard Index™ — Methodology & Dossier Briefing",
    description:
      "An executive session for managing partners, practice heads, and communications teams outlining submission documentation, evaluation criteria, and archival verification.",
    audience: "Law Firms, Senior Counsel & Practice Heads",
    status: "Registrations Enabled",
  },
  {
    id: "gc-roundtable",
    format: "Closed-Door Roundtable",
    cycle: "Institutional Forum",
    title: "General Counsel & Managing Partners Governance Dialogue",
    description:
      "Structured peer discussion examining boardroom risk, cross-border regulatory alignment, and evolving expectations between enterprise legal teams and external counsel.",
    audience: "General Counsel, CLOs & Managing Partners",
    status: "Invitation Request Open",
  },
  {
    id: "disputes-symposium",
    format: "Specialist Symposium",
    cycle: "Disputes & Arbitration Series",
    title: "Commercial Litigation & International Arbitration Conclave",
    description:
      "Practitioner-led panels addressing complex commercial enforcement, emergency arbitration, sovereign disputes, and appellate advocacy.",
    audience: "Litigation Partners, Senior Advocates & Arbitrators",
    status: "Registrations Enabled",
  },
  {
    id: "legal-innovation-forum",
    format: "Technology & Practice Forum",
    cycle: "Future of Law",
    title: "AI Governance, Legal Architecture & Practice Innovation Forum",
    description:
      "Examining responsible AI deployment, confidentiality standards, knowledge engineering, and operational transformation within modern legal institutions.",
    audience: "Legal Tech Founders, Innovation Heads & Counsel",
    status: "Registrations Enabled",
  },
];

export function AboutInstitutionClient() {
  const container =
    "w-full max-w-[1480px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  const [activeTabId, setActiveTabId] = useState<string>("index");
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>("");

  const frameworkRef = useRef<HTMLElement>(null);
  const eventsRef = useRef<HTMLElement>(null);
  const deskRef = useRef<HTMLElement>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    organisation: "",
    designation: "",
    jurisdiction: "",
    interestType: "Institutional & Editorial Inquiry",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);

  const activeTab =
    ARCHITECTURE_TABS.find((t) => t.id === activeTabId) || ARCHITECTURE_TABS[0];
  const ActiveTabIcon = activeTab.icon;

  const openDeskForEvent = (eventTitle: string) => {
    setSelectedEventTitle(eventTitle);
    setReceiptCode(null);
    setFormError(null);
    setForm((prev) => ({
      ...prev,
      interestType: `Event Registration: ${eventTitle}`,
      note: prev.note || `Requesting registration / invitation details for "${eventTitle}".`,
    }));
    setTimeout(() => {
      deskRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.fullName.trim() || !form.organisation.trim() || !form.jurisdiction.trim()) {
      setFormError("Please provide your full name, institution, and city / jurisdiction.");
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setFormError("Please enter a valid professional email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/network-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Unable to submit request.");
      setReceiptCode(json.inquiryId || "JS-INST-RECEIVED");
    } catch (err: any) {
      setFormError(err?.message || "Unable to transmit inquiry at this moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full bg-[#050505] border border-white/15 focus:border-[#C5A059] text-white text-xs sm:text-sm px-4 py-3 rounded-[2px] placeholder:text-white/30 focus:outline-none transition-colors";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold mb-1.5";

  return (
    <div className="flex-grow bg-[#040404]">
      {/* ════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL LUXURY MASTHEAD HERO (MATCHING INSIGHTS)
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
            {/* LEFT 7 COLUMNS: Classical Masthead & Institutional Mandate */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                  <Landmark className="w-3.5 h-3.5" />
                  Institutional Charter
                </span>
                <span className="hidden sm:inline-block w-5 h-[1px] bg-[#C5A059]/45" />
                <span className="text-[10.5px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold">
                  Independent Editorial &amp; Research Institution
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl xl:text-[4.15rem] font-medium leading-[1.06] tracking-[0.06em] uppercase mb-3">
                <span className="text-[#FFFFF0] block mb-1">About Juris</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049] inline-block">
                  Standard
                  <sup className="text-[0.32em] align-super ml-1.5 text-[#C5A059] font-sans font-semibold tracking-normal">
                    ™
                  </sup>
                </span>
              </h1>

              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/88 tracking-wide mb-5">
                Excellence is measured on merit, understood in context, and preserved with institutional integrity.
              </p>

              <p className="text-xs sm:text-sm text-white/75 leading-relaxed pl-4 border-l-2 border-[#C5A059]/55 max-w-2xl mb-7 font-light">
                Juris Standard is an independent legal editorial and research institution dedicated to documenting distinguished capability across the legal profession, publishing doctrinal perspectives, and convening substantive cross-border dialogue.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <Link
                  href="/juris-index"
                  className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                >
                  <span>Explore The Index</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    eventsRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    })
                  }
                  className="jf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Forums &amp; Events</span>
                </button>

                <Link
                  href="/insights"
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/12 hover:border-[#C5A059]/45 bg-white/[0.02] text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Insights Journal</span>
                </Link>
              </div>

              {/* 3-Pillar Editorial Console (Matching Insights) */}
              <div className="grid grid-cols-3 border border-white/[0.09] bg-[#080808]/90 backdrop-blur-md rounded-[2px] divide-x divide-white/[0.08] max-w-2xl">
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    01 · Governance
                  </span>
                  <span className="text-xs sm:text-sm font-serif text-white">
                    Independent Board
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    02 · Evaluation
                  </span>
                  <span className="text-xs sm:text-sm font-serif text-[#E3CDA4]">
                    Non-Commercial Merit
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.22em] text-[#C5A059]/80 mb-1">
                    03 · Forums &amp; Cycle
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-serif text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Active · 2027
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: Framed Founding Charter & Seal Vitrine */}
            <div className="lg:col-span-5">
              <div className="relative border border-[#C5A059]/35 hover:border-[#C5A059]/60 bg-gradient-to-b from-[#0d0b08]/95 via-[#070707]/95 to-[#040404]/95 rounded-[2px] p-6 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.92)] transition-all">
                {/* 4 Corner Brackets */}
                <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C5A059]/75 pointer-events-none" />

                <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/[0.08]">
                  <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
                    <Sparkles className="w-3 h-3" />
                    Institutional Seal &amp; Mandate
                  </span>
                  <span className="px-2.5 py-0.5 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/35 text-[9px] uppercase tracking-[0.18em] text-[#E3CDA4] font-semibold">
                    Chartered Record
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-5">
                  <div className="w-20 h-20 rounded-full border border-[#C5A059]/40 bg-[#050505] p-1 flex items-center justify-center shadow-[0_0_30px_rgba(197,160,89,0.2)] shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/premium_juris_seal.png"
                      alt="The Juris Standard Official Seal"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-display-serif)] text-lg sm:text-xl text-[#FFFFF0] tracking-[0.04em] uppercase">
                      Why Juris Standard
                    </h2>
                    <p className="font-[family-name:var(--font-editorial-serif)] italic text-sm sm:text-base text-[#E3CDA4]/85 mt-0.5">
                      &ldquo;Substance over visibility. Integrity over commerciality.&rdquo;
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-white/70 font-light leading-relaxed mb-5">
                  The legal profession has never been defined by visibility alone. Its progress is shaped by sound judgement, complex representation, scholarship, and institutional leadership. Our framework documents these contributions with rigour and permanence.
                </p>

                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() =>
                      frameworkRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                    className="px-3 py-2.5 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/10 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] transition-colors cursor-pointer text-left flex items-center justify-between"
                  >
                    <span>Four Pillars</span>
                    <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                  </button>
                  <Link
                    href="/methodology"
                    className="px-3 py-2.5 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/10 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] transition-colors flex items-center justify-between"
                  >
                    <span>Methodology</span>
                    <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      eventsRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                    className="px-3 py-2.5 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/10 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] transition-colors cursor-pointer text-left flex items-center justify-between"
                  >
                    <span>Events &amp; Forums</span>
                    <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deskRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                    className="px-3 py-2.5 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/10 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] transition-colors cursor-pointer text-left flex items-center justify-between"
                  >
                    <span>Contact Desk</span>
                    <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. INTERACTIVE INSTITUTIONAL ARCHITECTURE EXPLORER
      ════════════════════════════════════════════════════════════════ */}
      <section
        ref={frameworkRef}
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#040404]"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                01 · Institutional Architecture
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Four Complementary Initiatives
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/55 font-light max-w-md">
              Select any institutional wing below to inspect its editorial mandate and access its live portal.
            </p>
          </div>

          {/* Interactive Selector Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
            {ARCHITECTURE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={`text-left p-5 rounded-[2px] border transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? "bg-gradient-to-b from-[#13100a] to-[#080807] border-[#C5A059]/65 shadow-[0_15px_40px_rgba(0,0,0,0.8)]"
                      : "bg-[#080808] border-white/10 hover:border-[#C5A059]/35"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4] to-transparent" />
                  )}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
                      Pillar {tab.numeral}
                    </span>
                    <Icon
                      className={`w-4 h-4 ${
                        isSelected ? "text-[#E3CDA4]" : "text-white/40"
                      }`}
                      strokeWidth={1.5}
                    />
                  </div>
                  <h3 className="font-serif text-base text-white tracking-wide leading-snug">
                    {tab.title}
                  </h3>
                </button>
              );
            })}
          </div>

          {/* Active Initiative Detail Vitrine */}
          <div className="relative rounded-[2px] border border-[#C5A059]/30 bg-gradient-to-br from-[#0d0b08] via-[#070707] to-[#050505] p-7 sm:p-9 lg:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#E3CDA4]">
                  <ActiveTabIcon className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>{activeTab.code}</span>
                </div>

                <h3 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] tracking-[0.03em]">
                  {activeTab.title}
                </h3>

                <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg text-[#E3CDA4]/85">
                  {activeTab.epigraph}
                </p>

                <p className="text-sm text-white/75 leading-relaxed font-light">
                  {activeTab.summary}
                </p>

                <div className="pt-3 flex flex-wrap items-center gap-3.5">
                  <Link
                    href={activeTab.primaryHref}
                    className="jf-btn-primary inline-flex items-center gap-2.5 px-6 py-3 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
                  >
                    <span>{activeTab.primaryLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={activeTab.secondaryHref}
                    className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px]"
                  >
                    <span>{activeTab.secondaryLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8 space-y-3.5">
                <span className="block text-[10px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold mb-2">
                  Key Institutional Standards
                </span>
                {activeTab.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-[2px] bg-white/[0.02] border border-white/[0.06]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                    <p className="text-xs text-white/75 leading-relaxed font-light">
                      {h}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          3. THE SIX RECOGNITION PROGRAMMES MATRIX
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#060605]">
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                02 · Specialised Recognition Divisions
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Six Spheres of Legal Excellence
              </h2>
            </div>
            <Link
              href="/enter-the-index"
              className="jf-btn-outline inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] self-start md:self-auto"
            >
              <span>Apply for Recognition</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SIX_DIVISIONS.map((div) => (
              <Link
                key={div.num}
                href={div.href}
                className="group relative flex items-center gap-4 p-5 rounded-[2px] bg-[#090908] border border-white/10 hover:border-[#C5A059]/55 transition-all shadow-[0_14px_35px_rgba(0,0,0,0.7)]"
              >
                <div className="w-16 h-20 rounded-[2px] bg-[#040404] border border-[#C5A059]/25 overflow-hidden flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={div.image}
                    alt={div.title}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059] block mb-1">
                    Division {div.num}
                  </span>
                  <h3 className="font-serif text-base sm:text-lg text-white group-hover:text-[#FFF4D6] transition-colors truncate">
                    {div.title}
                  </h3>
                  <p className="text-xs text-white/55 font-light line-clamp-2 mt-1 leading-relaxed">
                    {div.scope}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#C5A059]/70 group-hover:text-[#E3CDA4] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          4. EDITORIAL PRINCIPLES & GOVERNANCE COVENANT
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#040404]">
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                03 · Editorial Governance
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Foundational Principles
              </h2>
            </div>
            <Link
              href="/methodology"
              className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#E3CDA4] hover:text-[#FFF4D6] font-semibold transition-colors self-start md:self-auto"
            >
              <span>Read Full Assessment Methodology</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="relative p-6 rounded-[2px] bg-gradient-to-b from-[#0d0c09] to-[#070706] border border-white/10 hover:border-[#C5A059]/45 transition-colors flex flex-col justify-between"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/45 to-transparent" />
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[10px] font-mono tracking-[0.22em] text-[#C5A059]">
                        PRINCIPLE {item.numeral}
                      </span>
                      <div className="w-8 h-8 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.5} />
                      </div>
                    </div>
                    <h3 className="font-[family-name:var(--font-display-serif)] text-lg text-[#FFFFF0] uppercase tracking-[0.04em] mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] leading-[1.75] text-white/70 font-light">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          5. INSTITUTIONAL FORUMS, BRIEFINGS & EVENTS (ALL ENABLED)
      ════════════════════════════════════════════════════════════════ */}
      <section
        ref={eventsRef}
        id="events"
        className="py-16 lg:py-20 border-b border-white/[0.07] bg-[#060605]"
      >
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                04 · Institutional Forums &amp; Briefings
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Events, Symposia &amp; Roundtables
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/55 font-light max-w-md">
              Register institutional interest or request delegate credentials for our active editorial briefings and closed-door legal forums.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {INSTITUTIONAL_EVENTS.map((ev) => (
              <div
                key={ev.id}
                className="group relative flex flex-col justify-between p-6 sm:p-7 rounded-[2px] bg-gradient-to-b from-[#0e0c08] to-[#070706] border border-[#C5A059]/25 hover:border-[#C5A059]/60 transition-all shadow-[0_20px_55px_rgba(0,0,0,0.8)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/[0.07]">
                    <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#C5A059]">
                      <Calendar className="w-3.5 h-3.5" />
                      {ev.format}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-emerald-500/10 border border-emerald-500/30 text-[9px] uppercase tracking-[0.18em] text-emerald-300 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {ev.status}
                    </span>
                  </div>

                  <span className="block text-[10px] uppercase tracking-[0.22em] text-white/45 mb-1.5">
                    {ev.cycle}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl text-white group-hover:text-[#FFF4D6] transition-colors leading-snug mb-3">
                    {ev.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-white/68 font-light leading-relaxed mb-5">
                    {ev.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[10.5px] text-[#E3CDA4]/80 font-light">
                    <strong className="text-white/60 uppercase tracking-wider text-[9.5px] mr-1.5">
                      Delegates:
                    </strong>
                    {ev.audience}
                  </span>

                  <button
                    type="button"
                    onClick={() => openDeskForEvent(ev.title)}
                    className="jf-btn-outline inline-flex items-center justify-center gap-2 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] rounded-[2px] shrink-0 cursor-pointer"
                  >
                    <span>Register Interest</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          6. INSTITUTIONAL CORRESPONDENCE & EVENT REGISTRATION DESK
      ════════════════════════════════════════════════════════════════ */}
      <section ref={deskRef} id="institutional-desk" className="py-16 lg:py-20 bg-[#040404]">
        <div className={container}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left 5 Cols: Global Perspective & Direct Channels */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                  05 · Cross-Border Outlook &amp; Secretariat
                </span>
                <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em] mb-4">
                  Institutional Secretariat
                </h2>
                <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed">
                  Legal practice operates across distinct national jurisdictions, judicial traditions, and regulatory environments. Juris Standard approaches its editorial work with a measured international perspective—respecting domestic legal excellence while fostering cross-border understanding.
                </p>
              </div>

              <div className="space-y-3">
                <Link
                  href="/enter-the-index"
                  className="flex items-center justify-between p-4 rounded-[2px] bg-[#090908] border border-white/10 hover:border-[#C5A059]/45 transition-colors group"
                >
                  <div className="flex items-center gap-3.5">
                    <Building2 className="w-4 h-4 text-[#C5A059]" />
                    <div>
                      <span className="block text-xs font-semibold text-white">
                        Recognition Submissions Desk
                      </span>
                      <span className="block text-[11px] text-white/50 font-light">
                        Submit law firm, counsel, or innovation dossiers
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#C5A059] group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/insights#submit-insight"
                  className="flex items-center justify-between p-4 rounded-[2px] bg-[#090908] border border-white/10 hover:border-[#C5A059]/45 transition-colors group"
                >
                  <div className="flex items-center gap-3.5">
                    <Feather className="w-4 h-4 text-[#C5A059]" />
                    <div>
                      <span className="block text-xs font-semibold text-white">
                        Insights Editorial Desk
                      </span>
                      <span className="block text-[11px] text-white/50 font-light">
                        Contribute legal articles, commentary &amp; executive summaries
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#C5A059] group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="flex items-center gap-3.5 p-4 rounded-[2px] bg-[#090908] border border-white/10">
                  <Mail className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059]">
                      Official Correspondence
                    </span>
                    <span className="block text-xs text-white/80 mt-0.5">
                      submissions@jurisstandard.com
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Interactive Inquiry & Event Registration Form */}
            <div className="lg:col-span-7">
              <div className="relative rounded-[2px] border border-[#C5A059]/35 bg-gradient-to-b from-[#0d0b08] to-[#060606] p-6 sm:p-8 shadow-[0_25px_75px_rgba(0,0,0,0.88)]">
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/75 to-transparent" />
                <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#C5A059]/65 pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#C5A059]/65 pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#C5A059]/65 pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#C5A059]/65 pointer-events-none" />

                {receiptCode ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/12 border border-emerald-500/35 flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span className="block text-[10px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
                      Reference · {receiptCode}
                    </span>
                    <h3 className="font-[family-name:var(--font-display-serif)] text-xl sm:text-2xl text-white uppercase">
                      Dispatch Recorded
                    </h3>
                    <p className="text-xs sm:text-sm text-white/65 max-w-md mx-auto font-light leading-relaxed">
                      Thank you. Your inquiry / forum registration has been logged with the Juris Standard Secretariat for review.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptCode(null);
                        setSelectedEventTitle("");
                      }}
                      className="jf-btn-outline inline-flex items-center gap-2 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                    >
                      <span>Submit Another Inquiry</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-6 pb-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-[9.5px] font-mono uppercase tracking-[0.24em] text-[#C5A059] block mb-1">
                          Direct Desk Dispatch
                        </span>
                        <h3 className="font-serif text-xl text-white">
                          {selectedEventTitle
                            ? "Event & Forum Registration"
                            : "Institutional Inquiry & Forum Registration"}
                        </h3>
                      </div>
                      {selectedEventTitle && (
                        <span className="px-2.5 py-1 rounded-[2px] bg-[#C5A059]/15 border border-[#C5A059]/40 text-[9.5px] uppercase tracking-[0.16em] text-[#E3CDA4]">
                          Selected Forum Active
                        </span>
                      )}
                    </div>

                    <form
                      onSubmit={handleInquirySubmit}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <div>
                        <label className={labelClass}>Full Name *</label>
                        <input
                          type="text"
                          required
                          value={form.fullName}
                          onChange={(e) =>
                            setForm({ ...form, fullName: e.target.value })
                          }
                          placeholder="Advocate / Partner / Counsel Name"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Professional Email *</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) =>
                            setForm({ ...form, email: e.target.value })
                          }
                          placeholder="name@firm.com"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Firm / Chamber / Organisation *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.organisation}
                          onChange={(e) =>
                            setForm({ ...form, organisation: e.target.value })
                          }
                          placeholder="Institution Name"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Designation</label>
                        <input
                          type="text"
                          value={form.designation}
                          onChange={(e) =>
                            setForm({ ...form, designation: e.target.value })
                          }
                          placeholder="Managing Partner / General Counsel"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>City / Jurisdiction *</label>
                        <input
                          type="text"
                          required
                          list="about-jurisdiction-cities"
                          value={form.jurisdiction}
                          onChange={(e) =>
                            setForm({ ...form, jurisdiction: e.target.value })
                          }
                          placeholder="e.g. New Delhi, Mumbai, London"
                          className={fieldClass}
                        />
                        <datalist id="about-jurisdiction-cities">
                          {INDIA_CITIES_AND_CAPITALS.map((c) => (
                            <option key={c} value={`${c}, India`} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className={labelClass}>Subject / Forum *</label>
                        <select
                          value={form.interestType}
                          onChange={(e) =>
                            setForm({ ...form, interestType: e.target.value })
                          }
                          className={fieldClass}
                        >
                          <option value="Institutional & Editorial Inquiry">
                            Institutional &amp; Editorial Inquiry
                          </option>
                          {INSTITUTIONAL_EVENTS.map((ev) => (
                            <option
                              key={ev.id}
                              value={`Event Registration: ${ev.title}`}
                            >
                              Event: {ev.title}
                            </option>
                          ))}
                          <option value="Recognition Assessment Inquiry">
                            Recognition Assessment Inquiry
                          </option>
                          <option value="Editorial Contribution & Press">
                            Editorial Contribution &amp; Press
                          </option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className={labelClass}>Message / Note</label>
                        <textarea
                          rows={3}
                          value={form.note}
                          onChange={(e) =>
                            setForm({ ...form, note: e.target.value })
                          }
                          placeholder="Share any specific questions, delegate details, or institutional context..."
                          className={`${fieldClass} resize-y`}
                        />
                      </div>

                      {formError && (
                        <div className="sm:col-span-2 flex items-center gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/30 p-3 rounded-[2px]">
                          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                          <span>{formError}</span>
                        </div>
                      )}

                      <div className="sm:col-span-2 pt-1">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="jf-btn-primary w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Transmitting to Secretariat...</span>
                            </>
                          ) : (
                            <>
                              <Briefcase className="w-3.5 h-3.5" />
                              <span>Transmit Institutional Dispatch</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          7. ARCHITECTURAL SIGN-OFF
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-16 border-t border-[#C5A059]/20 bg-[#030303] relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,160,89,0.08)_0%,transparent_65%)] pointer-events-none" />
        <div className={`${container} relative z-10 text-center`}>
          <div className="w-12 h-[1px] bg-[#C5A059]/60 mx-auto mb-5" />
          <p className="text-[10px] uppercase tracking-[0.36em] text-[#C5A059] font-semibold mb-2.5">
            THE JURIS STANDARD™
          </p>
          <p className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl md:text-4xl text-[#FFFFF0] font-medium tracking-[0.04em] uppercase">
            Excellence is Measured.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
              Legacy is Earned.
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
