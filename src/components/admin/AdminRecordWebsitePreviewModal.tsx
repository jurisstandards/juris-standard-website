"use client";

import { useState } from "react";
import {
  ArrowRight,
  Building2,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  LayoutGrid,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { stripTM } from "@/lib/adminConstants";

export interface AdminWebsitePreviewData {
  name: string;
  division: string;
  category: string;
  year: string;
  recognitionId?: string;
  location?: string;
  jurisdiction?: string;
  designation?: string;
  firmName?: string;
  founded?: string;
  size?: string;
  yearsOfPractice?: string;
  managingPartner?: string;
  offices?: string;
  industries?: string;
  memberships?: string;
  website?: string;
  linkedin?: string;
  practiceAreas?: string[];
  whyThisRecord?: string;
  biography?: string;
  achievements?: string;
  photoUrl?: string;
  logoUrl?: string;
  liveUrl?: string;
}

function getTrophyForDivision(division: string): string {
  const lower = (division || "").toLowerCase();
  if (lower.includes("corporate")) return "/images/trophy_corporate_elite.jpg?v=2";
  if (lower.includes("litigation")) return "/images/trophy_litigation_master.jpg?v=2";
  if (lower.includes("women")) return "/images/trophy_women_leaders.jpg?v=2";
  if (lower.includes("future")) return "/images/trophy_future_leaders.jpg?v=2";
  if (lower.includes("innovation")) return "/images/trophy_legal_innovators.jpg?v=2";
  return "/images/trophy_law_firm.jpg?v=2";
}

function getMonogram(name: string): string {
  const words = (name || "JS")
    .replace(/&/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "JS";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function AdminRecordWebsitePreviewModal({
  data,
  onClose,
}: {
  data: AdminWebsitePreviewData | null;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"card" | "profile" | "registry">("profile");

  if (!data) return null;

  const divClean = `${stripTM(data.division || "Law Firm Excellence")}™`;
  const isFirmOrOrg =
    divClean.toLowerCase().startsWith("law firm") ||
    divClean.toLowerCase().includes("innovation");
  const catClean = stripTM(data.category || "Principal Record");
  const year = data.year || "2027";
  const recId =
    data.recognitionId ||
    `JS-${stripTM(divClean).slice(0, 3).toUpperCase()}-${year}-PREVIEW`;
  const locText = [data.location, data.jurisdiction || "India"]
    .filter(Boolean)
    .join(", ");
  const practices =
    data.practiceAreas && data.practiceAreas.length > 0
      ? data.practiceAreas
      : ["Corporate & M&A", "Dispute Resolution", "Regulatory Advisory"];
  const trophySrc = getTrophyForDivision(divClean);
  const initials = getMonogram(data.name || "Honouree");

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/88 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl bg-[#070707] border border-[#C5A059]/45 rounded-[3px] shadow-[0_30px_100px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="h-[2px] w-full bg-gradient-to-r from-[#8D6E35] via-[#E3CDA4] to-[#8D6E35] shrink-0" />

        {/* Modal Header & View Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-white/[0.08] bg-[#0b0a08] shrink-0">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#C5A059] font-semibold">
              <Eye className="w-3.5 h-3.5" />
              <span>Live Main Website Preview</span>
            </div>
            <h3 className="font-serif text-lg text-white mt-0.5">
              {data.name || "Untitled Record"}{" "}
              <span className="text-xs text-white/45 font-sans">
                · {divClean} ({catClean})
              </span>
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "profile", label: "Full Profile Page", Icon: FileText },
                { id: "card", label: "Division Card", Icon: LayoutGrid },
                { id: "registry", label: "Index Registry Tile", Icon: Sparkles },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-[10px] uppercase tracking-[0.16em] font-semibold border transition-all cursor-pointer ${
                    active
                      ? "bg-[#C5A059]/20 border-[#C5A059]/70 text-[#F3EADA]"
                      : "bg-white/[0.03] border-white/10 text-white/55 hover:text-white"
                  }`}
                >
                  <t.Icon className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>{t.label}</span>
                </button>
              );
            })}

            {data.liveUrl && (
              <a
                href={data.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] uppercase tracking-[0.16em] font-semibold hover:bg-emerald-500/25"
              >
                <span>Open Live</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/50 hover:text-white cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto bg-[#040404] p-6 sm:p-8">
          {tab === "card" && (
            <div className="flex flex-col items-center justify-center py-8 gap-6">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45 text-center">
                Exact appearance inside <strong className="text-[#E3CDA4]">{divClean}</strong> →{" "}
                <strong className="text-white/80">{catClean}</strong>
              </p>

              {/* Exact Division Card Render */}
              <div className="w-[270px] h-[310px] flex flex-col border border-[#C5A059]/45 bg-gradient-to-b from-[#0d0d0d] to-[#060606] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_24px_rgba(197,160,89,0.14)] relative overflow-hidden rounded-[2px]">
                <div className="h-[2px] w-full bg-gradient-to-r from-[#C5A059]/85 via-[#E3CDA4] to-transparent shrink-0" />

                <div className="flex items-center justify-between px-5 pt-4 text-[10px] tracking-[0.18em] uppercase text-white/40">
                  <span className="font-mono text-[#C5A059]/85 truncate max-w-[135px]">
                    {catClean}
                  </span>
                  {data.location && (
                    <span className="truncate max-w-[100px] text-white/55">
                      {data.location}
                    </span>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-center items-center text-center px-5 py-3 relative z-10">
                  {isFirmOrOrg ? (
                    data.logoUrl || data.photoUrl ? (
                      <div className="w-32 h-14 px-3 py-2 mb-3 rounded-[2px] border border-[#C5A059]/35 bg-[#050505]/95 flex items-center justify-center shrink-0 shadow-md">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={data.logoUrl || data.photoUrl}
                          alt={data.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    ) : null
                  ) : data.photoUrl || data.logoUrl ? (
                    <div className="w-[76px] h-[92px] rounded-[3px] p-[2px] border border-[#C5A059]/55 bg-[#070707] flex items-center justify-center mb-3.5 overflow-hidden shadow-lg shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.photoUrl || data.logoUrl}
                        alt={data.name}
                        className="w-full h-full object-cover object-top rounded-[2px]"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full border border-[#C5A059]/45 bg-gradient-to-b from-[#15120c] to-[#080808] flex items-center justify-center mb-4 shrink-0">
                      <span className="font-serif text-base tracking-[0.12em] text-[#E3CDA4]">
                        {initials}
                      </span>
                    </div>
                  )}

                  <h3 className="font-serif text-[1.1rem] leading-snug tracking-[0.05em] text-white uppercase mb-1.5">
                    {data.name || "Untitled Name"}
                  </h3>

                  {!isFirmOrOrg && (
                    <>
                      <div className="flex items-center justify-center gap-1.5 max-w-full mb-0.5">
                        {data.logoUrl && data.photoUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={data.logoUrl}
                            alt=""
                            className="w-4 h-4 object-contain shrink-0"
                          />
                        )}
                        <span className="text-[11px] uppercase tracking-[0.12em] text-[#E3CDA4]/85 font-medium truncate">
                          {data.firmName || data.name}
                        </span>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-white/45 truncate max-w-full">
                        {data.designation || "Recognised Counsel"}
                      </span>
                    </>
                  )}
                </div>

                <div className="border-t border-white/[0.06] bg-[#050505]/80 px-5 py-3.5 flex flex-col gap-1.5">
                  {isFirmOrOrg && (data.size || data.designation) && (
                    <p className="text-[11px] text-white/50 truncate font-light">
                      {data.size || data.designation}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                      <span className="text-[10px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
                        RECOGNISED · {year}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E3CDA4]" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "registry" && (
            <div className="flex flex-col items-center justify-center py-10 gap-6">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45 text-center">
                Exact appearance inside <strong className="text-[#E3CDA4]">/juris-index</strong>{" "}
                Verified Institutional Registry
              </p>

              <div className="w-full max-w-md rounded-xl bg-gradient-to-b from-[#12110e] to-[#080808] border border-[#C5A059]/40 p-5 flex flex-col justify-between shadow-2xl">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#E3CDA4] px-2.5 py-1 rounded bg-[#C5A059]/12 border border-[#C5A059]/30">
                      {recId}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-white/50 truncate">
                      {divClean}
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5 mb-4">
                    <div className="w-11 h-11 rounded-lg bg-white/[0.03] border border-[#C5A059]/35 flex items-center justify-center shrink-0 overflow-hidden">
                      {data.photoUrl || data.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={isFirmOrOrg ? data.logoUrl || data.photoUrl : data.photoUrl || data.logoUrl}
                          alt={data.name}
                          className={
                            isFirmOrOrg && data.logoUrl
                              ? "w-full h-full object-contain p-1.5"
                              : "w-full h-full object-cover object-top"
                          }
                        />
                      ) : isFirmOrOrg ? (
                        <Building2 className="w-4 h-4 text-[#C5A059]" />
                      ) : (
                        <User className="w-4 h-4 text-[#C5A059]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-serif text-lg text-white leading-snug truncate">
                        {data.name || "Untitled Record"}
                      </h4>
                      <p className="text-xs text-white/45 font-light truncate mt-0.5">
                        {data.designation || data.size || catClean}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-white/[0.07] flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/45">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-[#C5A059]" />
                    {locText || "India"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#E3CDA4] font-semibold">
                    Inspect <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="border border-[#C5A059]/25 rounded-[3px] overflow-hidden bg-[#030303]">
              {/* Simulated Profile Hero */}
              <div className="p-6 sm:p-8 lg:p-10 border-b border-[#C5A059]/20 relative overflow-hidden">
                <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.14)_0%,transparent_70%)] pointer-events-none" />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <span className="px-2.5 py-1 rounded-[2px] bg-[#C5A059]/15 border border-[#C5A059]/40 text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#E3CDA4]">
                        {divClean}
                      </span>
                      <span className="px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/10 text-[9.5px] uppercase tracking-[0.18em] text-white/75">
                        {catClean}
                      </span>
                      <span className="px-2.5 py-1 rounded-[2px] bg-emerald-500/10 border border-emerald-400/30 text-[9.5px] uppercase tracking-[0.18em] text-emerald-300">
                        ● Active · {year}
                      </span>
                    </div>

                    <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[0.05em] text-white mb-3">
                      {data.name || "Untitled Record"}
                    </h2>

                    {!isFirmOrOrg ? (
                      <div className="flex flex-wrap items-center gap-2.5 mb-4">
                        {data.logoUrl && (
                          <div className="h-7 px-2 py-0.5 rounded-[2px] border border-[#C5A059]/35 bg-[#090909] flex items-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={data.logoUrl}
                              alt=""
                              className="max-h-full max-w-[80px] object-contain"
                            />
                          </div>
                        )}
                        <p className="text-xs uppercase tracking-[0.18em] text-[#E3CDA4]">
                          {data.designation || "Recognised Counsel"}
                          {data.firmName && data.firmName !== data.name
                            ? `  |  ${data.firmName}`
                            : ""}
                        </p>
                      </div>
                    ) : data.size ? (
                      <p className="text-xs uppercase tracking-[0.18em] text-[#E3CDA4] mb-4">
                        {data.size}
                      </p>
                    ) : null}

                    <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 bg-[#080808] rounded-[2px] divide-y sm:divide-y-0 sm:divide-x divide-white/10 mt-5">
                      <div className="p-3">
                        <span className="block text-[8.5px] uppercase tracking-[0.2em] text-[#C5A059]/80">
                          Record ID
                        </span>
                        <span className="text-[11px] font-mono text-white">{recId}</span>
                      </div>
                      <div className="p-3">
                        <span className="block text-[8.5px] uppercase tracking-[0.2em] text-[#C5A059]/80">
                          Standing
                        </span>
                        <span className="text-[11px] text-emerald-300">Active · {year}</span>
                      </div>
                      <div className="p-3">
                        <span className="block text-[8.5px] uppercase tracking-[0.2em] text-[#C5A059]/80">
                          Jurisdiction
                        </span>
                        <span className="text-[11px] text-white truncate block">
                          {locText || "India"}
                        </span>
                      </div>
                      <div className="p-3">
                        <span className="block text-[8.5px] uppercase tracking-[0.2em] text-[#C5A059]/80">
                          Tier / Band
                        </span>
                        <span className="text-[11px] text-[#E3CDA4] truncate block">
                          {catClean}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Vitrine */}
                  <div className="lg:col-span-5">
                    <div className="border border-[#C5A059]/35 bg-[#080808] rounded-[2px] p-5 flex flex-col items-center justify-between min-h-[260px]">
                      <div className="w-full flex items-center justify-between text-[9px] uppercase tracking-[0.22em] text-[#C5A059] pb-2.5 border-b border-white/[0.08]">
                        <span>Official Insignia · {year}</span>
                        <span>The Juris Standard™</span>
                      </div>

                      <div className="py-4 flex flex-col items-center justify-center">
                        {!isFirmOrOrg && (data.photoUrl || data.logoUrl) ? (
                          <div className="w-36 h-44 p-1 border border-[#C5A059]/50 bg-black rounded-[2px] overflow-hidden shadow-xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={data.photoUrl || data.logoUrl}
                              alt={data.name}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                        ) : data.logoUrl || data.photoUrl ? (
                          <div className="w-48 h-24 px-4 py-3 border border-[#C5A059]/35 bg-black rounded-[2px] flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={data.logoUrl || data.photoUrl}
                              alt={data.name}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="flex items-center gap-4">
                            <div className="w-20 h-20 rounded-full border border-[#C5A059]/45 bg-[#120f09] flex items-center justify-center">
                              <span className="font-serif text-xl text-[#E3CDA4] tracking-widest">
                                {initials}
                              </span>
                            </div>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={trophySrc}
                              alt=""
                              className="w-24 h-28 object-contain mix-blend-lighten"
                            />
                          </div>
                        )}
                      </div>

                      <div className="w-full pt-2.5 border-t border-white/[0.08] flex flex-wrap justify-center gap-1.5">
                        {practices.slice(0, 3).map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 bg-white/[0.04] border border-white/10 text-[8.5px] uppercase tracking-wider text-[#E3CDA4] rounded-[2px]"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Simulated Full Dossier Details */}
              <div className="p-6 sm:p-8 lg:p-10 bg-[#050505] grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <span className="text-[9.5px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold block mb-2">
                      Editorial Assessment &amp; Rationale
                    </span>
                    <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg text-white/90 leading-relaxed">
                      &ldquo;
                      {data.whyThisRecord ||
                        "Recognised for distinguished legal capability, professional integrity, and enduring leadership in the practice of law."}
                      &rdquo;
                    </p>
                  </div>

                  {data.biography && (
                    <div className="pt-4 border-t border-white/[0.07]">
                      <span className="text-[9.5px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold block mb-2.5">
                        {isFirmOrOrg
                          ? "Institutional Overview & Heritage"
                          : "Full Editorial Biography"}
                      </span>
                      <p className="text-xs sm:text-sm text-white/75 leading-[1.8] whitespace-pre-line font-light">
                        {data.biography}
                      </p>
                    </div>
                  )}

                  {data.achievements && (
                    <div className="p-4 bg-white/[0.02] border border-[#C5A059]/20 rounded-[2px]">
                      <span className="text-[9.5px] uppercase tracking-[0.24em] text-[#E3CDA4] font-semibold block mb-2">
                        Notable Mandates &amp; Publications
                      </span>
                      <p className="text-xs text-white/70 leading-relaxed whitespace-pre-line font-light">
                        {data.achievements}
                      </p>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5">
                  <div className="p-5 bg-[#080808] border border-white/[0.08] rounded-[2px] space-y-3.5">
                    <span className="text-[9.5px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold block pb-2 border-b border-white/[0.07]">
                      Dossier Particulars
                    </span>
                    {[
                      ["Primary Jurisdiction", locText || "India"],
                      ["Designation / Structure", data.designation || data.size || "—"],
                      ["Firm / Organisation", data.firmName || "—"],
                      ["Established", data.founded || "—"],
                      ["Managing Partner", data.managingPartner || "—"],
                      ["Experience", data.yearsOfPractice || "—"],
                      ["Office Network", data.offices || "—"],
                      ["Industries", data.industries || "—"],
                      ["Memberships", data.memberships || "—"],
                      ["Practice Coverage", practices.join(" · ")],
                    ]
                      .filter(([, val]) => val && val !== "—")
                      .map(([lbl, val]) => (
                        <div key={lbl} className="flex flex-col gap-0.5">
                          <span className="text-[8.5px] uppercase tracking-[0.2em] text-white/40">
                            {lbl}
                          </span>
                          <span className="text-xs text-white/85 font-light">{val}</span>
                        </div>
                      ))}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      {data.website && (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#E3CDA4]">
                          <Globe className="w-3 h-3 text-[#C5A059]" /> Website Linked
                        </span>
                      )}
                      {data.linkedin && (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#E3CDA4]">
                          <ShieldCheck className="w-3 h-3 text-[#C5A059]" /> LinkedIn Linked
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
