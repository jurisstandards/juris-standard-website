"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Trophy, ArrowRight, ExternalLink, Check, Award, Share2 } from "lucide-react";
import Link from "next/link";

interface JurisRecord {
  id: string;
  recognitionId: string;
  name: string;
  type?: string;
  division: string;
  category: string;
  year: string;
  location: string;
  status: string;
}

function getRecordPath(r: JurisRecord): string {
  const div = (r.division || "").toLowerCase();
  if (r.type === "law_firm" || div.startsWith("law firm")) {
    return `/juris-index/law-firms/${r.id}`;
  }
  if (div.includes("innovation")) {
    return `/juris-index/legal-innovation/${r.id}`;
  }
  if (div.includes("litigation")) {
    return `/juris-index/professionals/litigation-masters/${r.id}`;
  }
  if (div.includes("women")) {
    return `/juris-index/professionals/women-leaders/${r.id}`;
  }
  if (div.includes("future")) {
    return `/juris-index/professionals/future-leaders/${r.id}`;
  }
  return `/juris-index/professionals/corporate-elite/${r.id}`;
}

export default function MyRecordsPage() {
  const [records, setRecords] = useState<JurisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) {
          setLoading(false);
          return;
        }

        const res = await fetch("/api/record-access?mode=mine", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.ok) {
          const json = await res.json();
          setRecords(Array.isArray(json.records) ? json.records : []);
        }
      } catch {
        // Ignore transient network errors
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="p-6 md:p-10 flex flex-col gap-8 h-full">
      {/* Header */}
      <div className="flex items-center gap-5 border-b border-[#1a1601]/40 pb-6 shrink-0">
        <Trophy className="w-6 h-6 text-[#C5A059]/70" strokeWidth={1.5} />
        <div>
          <h1 className="text-2xl font-serif text-white font-light tracking-wide">
            My Official Records &amp; Credentials
          </h1>
          <p className="text-[0.58rem] uppercase tracking-[0.25em] text-[#C5A059]/75 mt-1 font-medium">
            VERIFIED CERTIFICATES &amp; RECOGNITION SHARE CARDS LINKED TO YOUR ACCOUNT
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-4 py-10 text-white/30 text-sm">
          <div className="w-1.5 h-5 bg-[#C5A059]/40 animate-pulse rounded-full" />
          Loading your verified records...
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 gap-6 text-center py-12">
          <div className="w-16 h-16 rounded-full border border-[#C5A059]/25 bg-[#C5A059]/[0.03] flex items-center justify-center shadow-[inset_0_0_20px_rgba(197,160,89,0.06)]">
            <Trophy className="w-7 h-7 text-[#C5A059]/50" strokeWidth={1.2} />
          </div>
          <div>
            <p className="text-base text-white/75 font-light mb-2">No official records linked yet.</p>
            <p className="text-xs text-white/40 tracking-wide max-w-md mx-auto leading-relaxed">
              When a Juris Standard recognition is approved or assigned to your registered email address, your downloadable Official Certificate and Recognition Share Card appear exclusively here.
            </p>
          </div>
          <Link
            href="/juris-index"
            className="flex items-center gap-3 px-6 py-3 border border-[#C5A059]/35 text-[#E3CDA4] text-[0.65rem] font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A059]/12 transition-all rounded-[2px] mt-2"
          >
            Explore The Index <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {records.map((r) => {
            const basePath = getRecordPath(r);
            return (
              <div
                key={r.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 px-6 md:px-8 py-6 border border-[#C5A059]/20 bg-[#0a0805] hover:border-[#C5A059]/45 transition-all duration-300 rounded-[2px]"
              >
                <div className="flex items-center gap-5 min-w-0">
                  <div className="w-11 h-11 rounded-full border border-[#C5A059]/25 bg-[#C5A059]/[0.05] flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.3} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="text-base font-serif text-white tracking-wide truncate">{r.name}</p>
                      <span className="inline-flex items-center gap-1.5 text-[0.52rem] font-semibold uppercase tracking-[0.2em] text-emerald-300 px-2.5 py-0.5 border border-emerald-400/25 bg-emerald-400/[0.06] rounded-[2px]">
                        <Check className="w-3 h-3" strokeWidth={1.7} />
                        Authorised Holder
                      </span>
                    </div>
                    <p className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C5A059]/80 mt-1.5 font-medium">
                      {r.division}
                      {r.category ? (
                        <>
                          <span className="text-white/25 mx-2">|</span>
                          {r.category}
                        </>
                      ) : null}
                      <span className="text-white/25 mx-2">|</span>
                      {r.year}
                      {r.recognitionId ? (
                        <>
                          <span className="text-white/25 mx-2">|</span>
                          <span className="font-mono text-white/60">{r.recognitionId}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    href={`${basePath}/certificate`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C5A059]/15 hover:bg-[#C5A059] text-[#E3CDA4] hover:text-black border border-[#C5A059]/45 text-[10px] font-bold uppercase tracking-[0.18em] rounded-[2px] transition-all"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Official Certificate</span>
                  </Link>
                  <Link
                    href={`${basePath}/share`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.1] text-white/85 border border-white/15 text-[10px] font-semibold uppercase tracking-[0.18em] rounded-[2px] transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Share Card</span>
                  </Link>
                  <Link
                    href={basePath}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-white/10 hover:border-[#C5A059]/40 text-white/60 hover:text-white text-[10px] uppercase tracking-[0.16em] rounded-[2px] transition-all"
                    title="Open Public Dossier"
                  >
                    <span>Dossier</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
