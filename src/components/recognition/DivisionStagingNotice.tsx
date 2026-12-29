"use client";

import Link from "next/link";
import { ArrowRight, Landmark, ShieldCheck } from "lucide-react";

interface DivisionStagingNoticeProps {
  divisionName: string;
}

export function DivisionStagingNotice({
  divisionName,
}: DivisionStagingNoticeProps) {
  return (
    <div className="w-full py-14 md:py-16 px-6 md:px-12 lg:px-20 xl:px-24 max-w-[1680px] mx-auto">
      <div className="relative rounded-[3px] border border-[#C5A059]/30 bg-gradient-to-b from-[#0d0b08] via-[#070707] to-[#050505] p-8 sm:p-10 lg:p-12 shadow-[0_25px_75px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/75 to-transparent" />
        <span className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-[#C5A059]/65 pointer-events-none" />
        <span className="absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-[#C5A059]/65 pointer-events-none" />
        <span className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-[#C5A059]/65 pointer-events-none" />
        <span className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-[#C5A059]/65 pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
              <Landmark className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>2027 Editorial Evaluation Cycle</span>
            </div>

            <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] tracking-[0.04em] uppercase">
              {divisionName} — Dossier Review in Progress
            </h2>

            <p className="text-xs sm:text-sm text-white/68 font-light leading-relaxed">
              Candidate dossiers for this division are currently undergoing independent assessment and verification by the Editorial Board. Verified recognitions are published upon completion of editorial review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              href="/enter-the-index"
              className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
            >
              <span>Submit Official Dossier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/methodology"
              className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Methodology</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
