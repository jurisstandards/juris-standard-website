import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Scale,
  Award,
  ShieldCheck,
  Eye,
  Landmark,
  Globe,
  Users,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Juris Standard | The Global Standard for Legal Excellence",
  description:
    "Juris Standard is an independent legal editorial and research institution working towards a more informed, connected and considered understanding of excellence across the legal profession.",
  openGraph: {
    title: "About Juris Standard | The Global Standard for Legal Excellence",
    description:
      "An independent legal editorial and research institution dedicated to recognising professional excellence, legal intelligence and cross-border engagement.",
    type: "website",
  },
};

const INSTITUTIONAL_PILLARS = [
  {
    number: "I",
    title: "THE JURIS STANDARD INDEX",
    description:
      "An independent editorial initiative dedicated to recognising and documenting professional excellence through specialised recognition programmes and a structured assessment methodology.",
    href: "/juris-index",
    linkLabel: "Explore the Index",
    icon: Landmark,
  },
  {
    number: "II",
    title: "LEGAL INTELLIGENCE",
    description:
      "Research, market analysis and editorial perspectives examining legal developments, transactions, disputes, regulation and innovation across jurisdictions.",
    href: "/intelligence",
    linkLabel: "Explore Intelligence",
    icon: Globe,
  },
  {
    number: "III",
    title: "GLOBAL LEGAL NETWORK",
    description:
      "A professional knowledge and engagement ecosystem intended to encourage meaningful exchange, collaboration and cross-border understanding among participants in the legal community.",
    href: "/network",
    linkLabel: "Explore the Network",
    icon: Users,
  },
];

const PRINCIPLES = [
  {
    numeral: "01",
    title: "Independence",
    description:
      "Editorial judgement remains separate from commercial influence and external pressure.",
    icon: Scale,
  },
  {
    numeral: "02",
    title: "Merit",
    description:
      "Recognition is guided by professional achievement, expertise, leadership and meaningful contribution.",
    icon: Award,
  },
  {
    numeral: "03",
    title: "Integrity",
    description:
      "Research and editorial work are approached with responsibility, accuracy and fairness.",
    icon: ShieldCheck,
  },
  {
    numeral: "04",
    title: "Transparency",
    description:
      "Published methodologies and clearly defined processes provide an understanding of how editorial decisions are approached.",
    icon: Eye,
  },
];

export default function AboutPage() {
  const container =
    "w-full max-w-[1280px] mx-auto px-6 sm:px-10 md:px-16 lg:px-20";

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F2EB] selection:bg-[#CBAA69]/30 flex flex-col overflow-x-hidden">
      <Navbar />

      {/* ════════════════════════════════════════════════════════════════
          1. EDITORIAL INTRODUCTION — ABOUT JURIS STANDARD
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-24 border-b border-white/[0.07] overflow-hidden">
        {/* Subtle ambient architectural backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(203,170,105,0.09)_0%,transparent_70%)]" />
          <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#CBAA69]/25 to-transparent" />
        </div>

        <div className={`${container} relative z-10`}>
          <div className="max-w-3xl">
            <div className="flex items-center gap-3.5 mb-5">
              <span className="w-8 h-[1px] bg-[#CBAA69]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold">
                ABOUT JURIS STANDARD
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-light leading-[1.12] tracking-tight text-white mb-8">
              The Global Standard for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6C989] via-[#F2DFB3] to-[#B89249]">
                Legal Excellence
              </span>
            </h1>

            <div className="space-y-5 text-[15.5px] md:text-[16.5px] leading-[1.8] text-white/75 font-light">
              <p className="text-white/90 text-[17px] md:text-[18.5px] leading-[1.7] font-normal">
                Juris Standard is an independent legal editorial and research
                institution working towards a more informed, connected and
                considered understanding of excellence across the legal
                profession.
              </p>
              <p>
                The legal profession has never been defined by visibility alone.
                Its progress is shaped by distinguished professional work, sound
                judgement, institutional leadership, knowledge and meaningful
                contributions across jurisdictions.
              </p>
              <p>
                Juris Standard exists to bring greater recognition to these
                contributions, examine developments shaping the profession and
                create a lasting institutional record of legal excellence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. WHY JURIS STANDARD
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-20 md:py-24 border-b border-white/[0.06] bg-[#070706]">
        <div className={container}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4">
              <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-3">
                Institutional Purpose
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-wide uppercase">
                Why Juris Standard
              </h2>
              <div className="w-12 h-[1px] bg-[#CBAA69]/60 mt-5" />
            </div>

            <div className="lg:col-span-8 space-y-5 text-[15.5px] leading-[1.82] text-white/75 font-light">
              <p className="font-serif text-xl sm:text-2xl text-[#F3EFE6] font-light leading-[1.5]">
                Professional excellence deserves to be recognised on merit,
                understood in its wider context and documented with integrity.
              </p>
              <p>
                Yet excellence across the legal profession takes many forms. The
                achievements of a distinguished law firm, an accomplished
                litigator, an influential corporate counsel or a legal innovator
                cannot all be understood through the same measure.
              </p>
              <p>
                Juris Standard seeks to provide an independent institutional
                framework that recognises these distinctions while contributing
                to a broader understanding of the legal profession.
              </p>
              <p className="pt-2 border-l-2 border-[#CBAA69]/50 pl-5 text-white/85">
                Our purpose extends beyond recognition: it is to build a
                credible record of achievement, develop meaningful legal
                intelligence and encourage informed professional exchange across
                borders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          3. OUR INSTITUTIONAL FRAMEWORK (THREE PILLARS)
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-20 md:py-24 border-b border-white/[0.06] relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(203,170,105,0.04)_0%,transparent_70%)] pointer-events-none" />
        <div className={`${container} relative z-10`}>
          <div className="max-w-2xl mb-12">
            <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-3">
              Institutional Architecture
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white font-light tracking-wide uppercase mb-4">
              Our Institutional Framework
            </h2>
            <p className="text-[15px] text-white/70 font-light leading-relaxed">
              Juris Standard&apos;s broader vision is organised around three
              complementary areas:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {INSTITUTIONAL_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group relative flex flex-col justify-between p-8 rounded-[3px] bg-gradient-to-b from-[#11100d] to-[#080807] border border-white/[0.08] hover:border-[#CBAA69]/40 transition-colors duration-300"
                >
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#CBAA69]/40 to-transparent" />
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-serif text-xs tracking-[0.28em] text-[#CBAA69] uppercase">
                        Pillar {pillar.number}
                      </span>
                      <div className="w-9 h-9 rounded-[2px] bg-[#CBAA69]/10 border border-[#CBAA69]/25 flex items-center justify-center">
                        <Icon
                          className="w-4 h-4 text-[#CBAA69]"
                          strokeWidth={1.5}
                        />
                      </div>
                    </div>

                    <h3 className="font-serif text-xl text-white tracking-wide mb-4">
                      {pillar.title}
                    </h3>

                    <p className="text-[14.5px] leading-[1.75] text-white/70 font-light mb-8">
                      {pillar.description}
                    </p>
                  </div>

                  <Link
                    href={pillar.href}
                    className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#CBAA69] hover:text-[#E6C989] font-medium pt-4 border-t border-white/[0.06] transition-colors"
                  >
                    <span>{pillar.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="p-6 md:p-7 rounded-[3px] bg-[#0b0a08] border border-white/[0.07]">
            <p className="text-[14.5px] leading-[1.75] text-white/65 font-light max-w-4xl">
              Together, these areas represent the broader institutional
              direction of Juris Standard. They are being developed in phases,
              with each initiative introduced as its editorial, governance and
              operational framework is established.
            </p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          4. OUR PRINCIPLES
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-20 md:py-24 border-b border-white/[0.06] bg-[#070706]">
        <div className={container}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-3">
                Editorial Foundation
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white font-light tracking-wide uppercase">
                Our Principles
              </h2>
            </div>
            <Link
              href="/methodology"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/65 hover:text-[#CBAA69] transition-colors self-start md:self-auto"
            >
              <span>Read Assessment Methodology</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-7 rounded-[3px] bg-[#0c0b09] border border-white/[0.08] hover:border-[#CBAA69]/35 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[11px] font-mono tracking-[0.2em] text-[#CBAA69]/80">
                        {item.numeral}
                      </span>
                      <Icon
                        className="w-4 h-4 text-[#CBAA69]"
                        strokeWidth={1.5}
                      />
                    </div>
                    <h3 className="font-serif text-xl text-white mb-3">
                      {item.title}
                    </h3>
                    <p className="text-[14px] leading-[1.75] text-white/70 font-light">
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
          5. OUR GLOBAL PERSPECTIVE & 6. OUR COMMITMENT
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-20 md:py-24 border-b border-white/[0.06]">
        <div className={container}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Global Perspective */}
            <div className="p-8 md:p-10 rounded-[3px] bg-gradient-to-b from-[#0e0d0a] to-[#080807] border border-white/[0.08]">
              <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-3">
                Cross-Border Outlook
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-wide uppercase mb-6">
                Our Global Perspective
              </h2>
              <div className="w-10 h-[1px] bg-[#CBAA69]/50 mb-6" />
              <div className="space-y-4 text-[15px] leading-[1.8] text-white/75 font-light">
                <p>
                  Legal practice operates within different jurisdictions,
                  professional traditions and regulatory environments. At the
                  same time, businesses, institutions and legal professionals
                  increasingly engage across national boundaries.
                </p>
                <p>
                  Juris Standard approaches its work with an international
                  perspective, recognising both the distinct character of
                  individual legal systems and the growing connections between
                  them.
                </p>
                <p>
                  Our ambition is to develop an institution whose research,
                  recognition and professional engagement contribute
                  meaningfully to this evolving legal landscape.
                </p>
              </div>
            </div>

            {/* Our Commitment */}
            <div className="p-8 md:p-10 rounded-[3px] bg-gradient-to-b from-[#0e0d0a] to-[#080807] border border-[#CBAA69]/20 flex flex-col justify-between">
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#CBAA69] font-semibold block mb-3">
                  Institutional Standard
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-white font-light tracking-wide uppercase mb-6">
                  Our Commitment
                </h2>
                <div className="w-10 h-[1px] bg-[#CBAA69]/50 mb-6" />
                <div className="space-y-4 text-[15px] leading-[1.8] text-white/75 font-light">
                  <p className="text-white/90">
                    We believe institutional credibility is earned through the
                    quality of work, consistency of standards and independence
                    of judgement.
                  </p>
                  <p>
                    Juris Standard is committed to developing its initiatives
                    with care, maintaining the integrity of its editorial
                    principles and building an institution whose value is
                    measured by the substance of its contribution to the legal
                    profession.
                  </p>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-6">
                <Link
                  href="/insights"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#CBAA69] hover:text-[#E6C989] font-medium transition-colors"
                >
                  <span>Read Insights &amp; Editorial</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/enter-the-index"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/65 hover:text-white font-medium transition-colors"
                >
                  <span>Enter the Index</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          7. INSTITUTIONAL SIGN-OFF
      ════════════════════════════════════════════════════════════════ */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(203,170,105,0.08)_0%,transparent_65%)] pointer-events-none" />
        <div className={`${container} relative z-10 text-center`}>
          <div className="w-12 h-[1px] bg-[#CBAA69]/60 mx-auto mb-6" />
          <p className="text-[11px] uppercase tracking-[0.38em] text-[#CBAA69] font-semibold mb-3">
            JURIS STANDARD
          </p>
          <p className="font-serif text-2xl sm:text-3xl md:text-4xl text-white font-light tracking-wide">
            Excellence is Measured.{" "}
            <span className="text-[#E6C989]">Legacy is Earned.</span>
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
