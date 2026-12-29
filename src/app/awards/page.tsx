import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ArrowRight, Award, ShieldCheck, Sparkles } from "lucide-react";

const RECOGNITION_HONOURS = [
  {
    num: "01",
    title: "Law Firm Excellence™",
    subtitle: "Institutional capability, client impact & practice leadership.",
    image: "/images/trophy_law_firm.jpg?v=2",
    href: "/juris-index/law-firms",
  },
  {
    num: "02",
    title: "Corporate Elite™",
    subtitle: "Distinguished M&A, private capital, finance & general counsel.",
    image: "/images/trophy_corporate_elite.jpg?v=2",
    href: "/juris-index/professionals/corporate-elite",
  },
  {
    num: "03",
    title: "Litigation Masters™",
    subtitle: "Courtroom advocacy, appellate distinction & arbitration.",
    image: "/images/trophy_litigation_master.jpg?v=2",
    href: "/juris-index/professionals/litigation-masters",
  },
  {
    num: "04",
    title: "Women Leaders™",
    subtitle: "Exemplary women practitioners shaping legal institutions.",
    image: "/images/trophy_women_leaders.jpg?v=2",
    href: "/juris-index/professionals/women-leaders",
  },
  {
    num: "05",
    title: "Future Leaders™",
    subtitle: "Next-generation partners and emerging specialist counsel.",
    image: "/images/trophy_future_leaders.jpg?v=2",
    href: "/juris-index/professionals/future-leaders",
  },
  {
    num: "06",
    title: "Legal Innovators™",
    subtitle: "AI systems, legal technology & modern service delivery.",
    image: "/images/trophy_legal_innovators.jpg?v=2",
    href: "/juris-index/legal-innovation",
  },
];

export default function AwardsPage() {
  const container =
    "w-full max-w-[1480px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 overflow-x-hidden flex flex-col font-sans">
      <Navbar />

      <section className="relative bg-[#030303] pt-28 md:pt-32 pb-16 border-b border-[#C5A059]/20">
        <div className={container}>
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4] mb-5">
              <Award className="w-3.5 h-3.5" />
              Official Honours &amp; Citations
            </span>
            <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl text-[#FFFFF0] uppercase tracking-[0.05em] leading-[1.08] mb-3">
              Awards &amp;{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
                Recognition
              </span>
            </h1>
            <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/85 mb-5">
              Non-commercial merit recognition documented permanently in The Juris Standard Index™.
            </p>
            <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed border-l-2 border-[#C5A059]/55 pl-4 mb-8 max-w-2xl">
              Every recognition conferred by Juris Standard is grounded in structured editorial assessment and verified professional standing, accompanied by an official archival record and credential certificate.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/enter-the-index"
                className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
              >
                <span>Submit Nomination / Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/methodology"
                className="jf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Evaluation Methodology</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 flex-grow">
        <div className={container}>
          <div className="flex items-center gap-2.5 mb-8">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.26em] text-[#C5A059]">
              Six Official Recognition Programmes
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {RECOGNITION_HONOURS.map((item) => (
              <Link
                key={item.num}
                href={item.href}
                className="group relative flex flex-col justify-between p-6 rounded-[2px] bg-gradient-to-b from-[#0e0c08] to-[#060606] border border-[#C5A059]/25 hover:border-[#C5A059]/60 transition-all shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.07]">
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
                      Division {item.num}
                    </span>
                    <span className="text-[9.5px] uppercase tracking-[0.18em] text-[#E3CDA4]/80">
                      2027 Cycle
                    </span>
                  </div>
                  <div className="h-44 flex items-center justify-center mb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-auto object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="font-serif text-xl text-white group-hover:text-[#FFF4D6] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/60 font-light leading-relaxed mb-5">
                    {item.subtitle}
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold pt-3 border-t border-white/[0.07]">
                  <span>View Official Registry</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
