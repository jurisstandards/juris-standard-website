import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MembershipCard } from "@/components/ui/MembershipCard";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";

const MEMBERSHIP_PRIVILEGES = [
  "Priority invitations to closed-door General Counsel & Managing Partner roundtables",
  "Direct access to annual Juris Standard editorial briefings and research dispatches",
  "Verified member portal for managing official recognition dossiers and credentials",
  "Cross-border peer introductions within The Global Legal Network charter circle",
  "Complimentary digital & archival print editions of The Juris Standard Flagship Magazine",
  "Strict separation between membership fellowship and independent Index assessment",
];

export default function MembershipPage() {
  const container =
    "w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 overflow-x-hidden flex flex-col font-sans">
      <Navbar />

      <section className="relative flex-grow bg-[#030303] pt-28 md:pt-32 pb-20">
        <div className={container}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4] mb-5">
                <Lock className="w-3 h-3" />
                Private Fellowship · By Application &amp; Invitation
              </span>

              <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl md:text-6xl text-[#FFFFF0] uppercase tracking-[0.05em] leading-[1.08] mb-3">
                Juris Standard{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
                  Black™
                </span>
              </h1>

              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-[#E3CDA4]/85 mb-5">
                An institutional fellowship for senior legal practitioners, managing partners, and general counsel.
              </p>

              <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed border-l-2 border-[#C5A059]/55 pl-4 mb-8 max-w-2xl">
                Juris Standard Black™ convenes senior leaders of the legal profession for scholarly exchange, executive briefings, and cross-border fellowship—maintained independently from our merit-only Index recognition council.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/request-access"
                  className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                >
                  <span>Request Membership Consideration</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/network"
                  className="jf-btn-outline inline-flex items-center gap-2 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
                >
                  <Users className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Global Legal Network</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="p-8 rounded-[3px] border border-[#C5A059]/30 bg-gradient-to-b from-[#0d0b08] to-[#050505] shadow-[0_30px_80px_rgba(0,0,0,0.9)]">
                <MembershipCard />
              </div>
            </div>
          </div>

          <div className="p-7 sm:p-9 rounded-[2px] border border-white/10 bg-[#080808]">
            <div className="flex items-center gap-2.5 mb-6">
              <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                Fellowship Privileges &amp; Editorial Firewall
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MEMBERSHIP_PRIVILEGES.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-[2px] bg-white/[0.02] border border-white/[0.06]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-[13px] text-white/75 font-light leading-relaxed">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
