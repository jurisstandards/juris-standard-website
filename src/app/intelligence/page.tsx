import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Feather,
  Globe,
  Landmark,
  Scale,
  ShieldCheck,
} from "lucide-react";

const RESEARCH_DESKS = [
  {
    code: "01 · CORPORATE & CAPITAL",
    title: "Corporate, M&A & Private Capital",
    description:
      "Editorial examination of corporate governance standards, public and private M&A execution, structured finance, and cross-border investment regulation.",
    icon: Briefcase,
  },
  {
    code: "02 · DISPUTES & ARBITRATION",
    title: "Commercial Litigation & Arbitration",
    description:
      "Tracking procedural reforms, enforcement of arbitral awards, appellate jurisprudence, and sovereign commercial dispute frameworks.",
    icon: Scale,
  },
  {
    code: "03 · REGULATION & POLICY",
    title: "Regulatory Evolution & Compliance",
    description:
      "Comparative perspectives on financial regulation, competition law, digital markets, data protection, and sector-specific statutory shifts.",
    icon: ShieldCheck,
  },
  {
    code: "04 · PRACTICE ARCHITECTURE",
    title: "Legal Technology & Institutional Growth",
    description:
      "Assessing AI governance in legal practice, firm leadership models, general counsel operations, and next-generation service delivery.",
    icon: Globe,
  },
];

export default function IntelligencePage() {
  const container =
    "w-full max-w-[1480px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 overflow-x-hidden flex flex-col font-sans">
      <Navbar />

      <section className="relative bg-[#030303] pt-28 md:pt-32 pb-16 border-b border-[#C5A059]/20 overflow-hidden">
        <div className={`${container} relative z-10`}>
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4] mb-5">
              <Globe className="w-3.5 h-3.5" />
              Research &amp; Market Analysis
            </span>

            <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl text-[#FFFFF0] uppercase tracking-[0.05em] leading-[1.08] mb-3">
              Legal{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
                Intelligence
              </span>
            </h1>

            <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/85 mb-5">
              Structured research and editorial perspectives examining developments across legal practice.
            </p>

            <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed border-l-2 border-[#C5A059]/55 pl-4 mb-8 max-w-2xl">
              Juris Standard&apos;s research wing synthesises doctrinal shifts, regulatory developments, and practice trends to inform our editorial publications and annual recognition assessments.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/insights"
                className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
              >
                <Feather className="w-3.5 h-3.5" />
                <span>Read Published Insights</span>
              </Link>
              <Link
                href="/magazine"
                className="jf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Open Digital Magazine</span>
              </Link>
              <Link
                href="/request-access"
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/12 hover:border-[#C5A059]/45 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-colors"
              >
                <span>Request Research Briefings</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 flex-grow">
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/[0.08]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                Core Coverage Desks
              </span>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em]">
                Four Spheres of Legal Analysis
              </h2>
            </div>
            <Link
              href="/insights#submit-insight"
              className="text-[10.5px] uppercase tracking-[0.2em] text-[#E3CDA4] hover:text-[#FFF4D6] inline-flex items-center gap-2 font-semibold"
            >
              <span>Contribute Practitioner Analysis</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {RESEARCH_DESKS.map((desk) => {
              const Icon = desk.icon;
              return (
                <div
                  key={desk.code}
                  className="p-7 rounded-[2px] bg-gradient-to-b from-[#0d0b08] to-[#070706] border border-white/10 hover:border-[#C5A059]/45 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
                        {desk.code}
                      </span>
                      <Icon className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-xl text-white mb-2.5">
                      {desk.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-white/70 font-light leading-relaxed mb-6">
                      {desk.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between">
                    <Link
                      href="/insights"
                      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#C5A059] hover:text-[#FFF4D6] font-semibold"
                    >
                      <span>View Related Dispatches</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/juris-index"
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-white/45 hover:text-white/80"
                    >
                      <Landmark className="w-3 h-3 text-[#C5A059]" />
                      <span>Index Directory</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
