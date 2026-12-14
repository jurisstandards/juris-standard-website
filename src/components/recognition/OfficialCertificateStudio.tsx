"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  Link as LinkIcon,
  Loader2,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { RecordVaultGate } from "@/components/recognition/RecordVaultGate";

const CERT_W = 1120;
const CERT_H = 792; // Exact A4 Landscape (1.414 : 1)

function stripTM(str: string): string {
  return (str || "").replace(/™/g, "").trim();
}

function getDivisionProfileHref(division: string, id: string) {
  const lower = (division || "").toLowerCase();
  if (lower.startsWith("law firm")) return `/juris-index/law-firms/${id}`;
  if (lower.includes("innovation")) return `/juris-index/legal-innovation/${id}`;
  if (lower.includes("litigation")) return `/juris-index/professionals/litigation-masters/${id}`;
  if (lower.includes("women")) return `/juris-index/professionals/women-leaders/${id}`;
  if (lower.includes("future")) return `/juris-index/professionals/future-leaders/${id}`;
  return `/juris-index/professionals/corporate-elite/${id}`;
}

export function OfficialCertificateStudio({
  defaultDivision = "Law Firm Excellence™",
}: {
  defaultDivision?: string;
}) {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [certScale, setCertScale] = useState(0.85);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://jurisstandard.com");

  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const { data } = await supabase
          .from("juris_records")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (active && data) {
          setRecord(data);
        }
      } catch (e) {
        console.error("Failed to fetch certificate record:", e);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) fetchData();
    return () => {
      active = false;
    };
  }, [id]);

  // Measure the dedicated middle stage via ResizeObserver so certificate NEVER overlaps header/footer
  useEffect(() => {
    const el = stageRef.current;
    const compute = () => {
      const boxW = el ? el.clientWidth : window.innerWidth - 32;
      const boxH = el ? el.clientHeight : window.innerHeight - 150;
      const padW = Math.max(200, boxW - 24);
      const padH = Math.max(160, boxH - 20);
      const next = Math.min(1, padW / CERT_W, padH / CERT_H);
      setCertScale(Number.isFinite(next) && next > 0 ? next : 0.5);
    };

    compute();
    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(compute);
      ro.observe(el);
    }
    window.addEventListener("resize", compute);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, [loading, record]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#C5A059] animate-spin" />
        <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#C5A059]/80">
          Preparing Official Certificate...
        </span>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center font-sans p-6 text-center">
        <h1 className="text-2xl font-serif text-[#C5A059] mb-3">Record Not Found</h1>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-xs uppercase tracking-[0.2em] text-white/60 hover:text-white cursor-pointer"
        >
          Return to Directory
        </button>
      </div>
    );
  }

  const divisionClean = `${stripTM(record.division || defaultDivision)}™`;
  const year = record.year || "2027";
  const prefix = stripTM(divisionClean)
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase()
    .slice(0, 3);
  const recognitionId = record.recognitionId || `JS-${prefix || "IDX"}-${year}-001`;
  const statusLabel =
    !record.status || String(record.status).toLowerCase() === "active"
      ? "Active"
      : String(record.status);
  const issueDate = record.created_at
    ? new Date(record.created_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "13 September 2026";

  const backHref = getDivisionProfileHref(divisionClean, record.id);
  const publicRecordUrl = `${origin}${backHref}`;
  const categorySubtitle =
    record.category && stripTM(record.category).toLowerCase() !== stripTM(divisionClean).toLowerCase()
      ? stripTM(record.category)
      : "";

  // Adaptive name font size so long firm/counsel names never push footer elements down
  const nameLen = String(record.name || "").length;
  const nameSizeClass =
    nameLen > 38
      ? "text-[1.75rem]"
      : nameLen > 24
      ? "text-[2.15rem]"
      : "text-[2.55rem]";

  const handlePrintOrDownload = () => {
    window.print();
  };

  const handleCopyVerificationLink = async () => {
    try {
      await navigator.clipboard.writeText(publicRecordUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // Ignore
    }
  };

  return (
    <RecordVaultGate
      recordId={record.id}
      recordName={record.name}
      assetLabel="Official Recognition Certificate"
      backHref={backHref}
    >
      {({ mode }) => (
        <main className="h-screen w-full bg-[#050505] font-sans flex flex-col relative selection:bg-[#C5A059]/30 overflow-hidden print:h-auto print:bg-white print:overflow-visible">
          <style
            dangerouslySetInnerHTML={{
              __html: `
                @media print {
                  @page { size: 1120px 792px; margin: 0; }
                  html, body {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                  }
                  .cert-print-stage {
                    width: 1120px !important;
                    height: 792px !important;
                  }
                  .cert-print-artboard {
                    transform: none !important;
                    box-shadow: none !important;
                  }
                }
              `,
            }}
          />

          {/* Ambient Obsidian Stage Backdrop (Screen Only) */}
          <div className="absolute inset-0 w-full h-full z-0 pointer-events-none print:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo/certificate_bg.png"
              alt=""
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#040404]/90 via-[#050505]/65 to-[#040404]/95" />
          </div>

          {/* 1. TOP HEADER BAR (Normal Flex Row — Never Overlaps Certificate) */}
          <header className="relative z-30 shrink-0 flex items-center justify-between px-5 sm:px-8 py-3.5 border-b border-white/[0.07] bg-[#040404]/85 backdrop-blur-md print:hidden">
            <button
              type="button"
              onClick={() => router.push(backHref)}
              className="group inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.22em] text-[#E3CDA4] hover:text-white transition-colors bg-[#C5A059]/[0.07] hover:bg-[#C5A059]/[0.14] border border-[#C5A059]/30 px-3.5 py-2 rounded-[2px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Record</span>
            </button>

            <div className="flex items-center gap-3">
              {mode === "admin" && (
                <span className="inline-flex items-center gap-1.5 text-[9.5px] text-amber-300 tracking-[0.18em] uppercase bg-amber-500/10 border border-amber-400/35 px-2.5 py-1 rounded-full">
                  Admin Vault Preview
                </span>
              )}
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] text-[#E3CDA4]/85 tracking-[0.2em] uppercase bg-[#C5A059]/[0.07] border border-[#C5A059]/25 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Verified Honouree Certificate · {recognitionId}</span>
              </span>
            </div>
          </header>

          {/* 2. MIDDLE SCALED CERTIFICATE STAGE (Measured by ResizeObserver) */}
          <div
            ref={stageRef}
            className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center p-3 sm:p-5 overflow-hidden print:p-0 print:overflow-visible"
          >
            <div
              className="cert-print-stage relative shrink-0"
              style={{
                width: `${CERT_W * certScale}px`,
                height: `${CERT_H * certScale}px`,
              }}
            >
              {/* Canonical 1120 × 792 Print Artboard */}
              <div
                className="cert-print-artboard w-[1120px] h-[792px] bg-[#d4af37]/25 p-[2px] rounded-[2px] relative shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden select-none"
                style={{
                  transformOrigin: "top left",
                  transform: `scale(${certScale})`,
                }}
              >
                {/* Multi-layered Gold & Obsidian Bevel Frame */}
                <div className="absolute inset-0 border-[4px] border-[#9c7b2e] pointer-events-none z-30 opacity-85" />
                <div className="absolute inset-[4px] border-[1.5px] border-[#ffe8a1]/35 pointer-events-none z-30" />
                <div className="absolute inset-[7px] border border-[#2a2a2a]/80 pointer-events-none z-30" />

                {/* Inner Certificate Canvas */}
                <div className="w-full h-full relative overflow-hidden flex">
                  {/* Parchment Texture Background */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo/certificate backgroud page.png"
                    className="absolute inset-0 w-full h-full object-cover z-0"
                    alt=""
                  />

                  {/* LEFT ARCHITECTURAL OBSIDIAN PANEL (22%) */}
                  <div className="w-[22%] h-full relative z-10 flex flex-col items-center justify-between py-14 px-5 border-r-[2px] border-[#18140c] shadow-[12px_0_28px_rgba(0,0,0,0.28)] bg-[#050505] overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/logo/certificate_bg.png"
                      className="absolute inset-0 w-full h-full object-cover object-left opacity-60"
                      alt=""
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-[#050505]/90" />

                    {/* Subtle top ornament */}
                    <div className="relative z-10 w-10 h-[1px] bg-[#C5A059]/45" />

                    <div className="relative z-10 text-center px-2">
                      <p className="text-[#D4B475]/75 tracking-[0.26em] text-[9.5px] uppercase leading-[2.4] font-medium">
                        EXCELLENCE RECOGNISED.
                        <br />
                        <br />
                        A STRONGER
                        <br />
                        LEGAL WORLD.
                      </p>
                    </div>

                    <div className="relative z-10 text-center pt-4 border-t border-[#C5A059]/20 w-full">
                      <h4 className="font-[family-name:var(--font-display-serif)] text-[12px] tracking-[0.26em] text-[#E3CDA4] uppercase font-semibold leading-relaxed">
                        The Juris
                        <br />
                        Standard™
                      </h4>
                    </div>
                  </div>

                  {/* RIGHT PARCHMENT CERTIFICATE BODY (78%) — Pure 3-Row Flow (Zero Overlap) */}
                  <div className="w-[78%] h-full relative z-10 flex flex-col justify-between px-12 pt-9 pb-9 text-[#111111]">
                    {/* ROW 1: 3-COLUMN SYMMETRICAL HEADER */}
                    <div className="w-full grid grid-cols-[165px_1fr_165px] items-start gap-4 shrink-0">
                      {/* Top-Left: Date of Issue */}
                      <div className="flex flex-col items-start text-left">
                        <span className="text-[7.5px] tracking-[0.22em] text-[#555] uppercase font-bold">
                          Date of Issue
                        </span>
                        <span className="text-[10px] tracking-[0.12em] text-[#111] font-bold mt-0.5">
                          {issueDate}
                        </span>
                      </div>

                      {/* Top-Center: Masthead */}
                      <div className="flex flex-col items-center text-center pt-0.5">
                        <h2 className="font-[family-name:var(--font-display-serif)] text-[13px] tracking-[0.28em] uppercase font-semibold text-[#111]">
                          The Juris Standard™
                        </h2>
                        <div className="flex items-center gap-3 text-[7.5px] tracking-[0.34em] text-[#4a4a4a] uppercase font-semibold mt-1.5">
                          <span>People</span>
                          <span>|</span>
                          <span>Firms</span>
                          <span>|</span>
                          <span>Ideas</span>
                          <span>|</span>
                          <span>Impact</span>
                        </div>
                      </div>

                      {/* Top-Right: Record ID & Status */}
                      <div className="flex flex-col items-end text-right gap-1.5">
                        <div className="flex flex-col items-end">
                          <span className="text-[7.5px] tracking-[0.22em] text-[#555] uppercase font-bold">
                            Record ID
                          </span>
                          <span className="text-[10px] tracking-[0.12em] text-[#111] font-bold mt-0.5">
                            {recognitionId}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[7.5px] tracking-[0.22em] text-[#555] uppercase font-bold">
                            Status:
                          </span>
                          <span className="text-[9.5px] tracking-[0.14em] text-[#14532d] uppercase font-bold">
                            {statusLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ROW 2: CENTERED PROCLAMATION & HONOUREE NAME */}
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-4 my-2">
                      <h1 className="font-[family-name:var(--font-display-serif)] text-[1.72rem] tracking-[0.34em] uppercase font-bold text-[#080808] mb-2.5">
                        Official Recognition
                      </h1>

                      <p className="font-[family-name:var(--font-editorial-serif)] italic text-[1.08rem] text-[#333333] mb-3.5">
                        This is to certify that
                      </p>

                      {/* Honouree Name with Gold Rule */}
                      <div className="max-w-[92%] px-10 pb-3 mb-4 border-b border-[#9c7b2e]/50">
                        <h2
                          className={`font-[family-name:var(--font-display-serif)] ${nameSizeClass} tracking-[0.08em] uppercase leading-[1.14] font-semibold text-[#0a0a0a] break-words`}
                        >
                          {record.name}
                        </h2>
                      </div>

                      <p className="font-[family-name:var(--font-editorial-serif)] italic text-[1.05rem] text-[#333333] mb-2">
                        is recognised under
                      </p>

                      {/* Division & Category */}
                      <h3 className="font-[family-name:var(--font-display-serif)] text-[1.55rem] tracking-[0.26em] text-[#83641e] uppercase font-bold leading-snug">
                        {divisionClean}
                      </h3>

                      {categorySubtitle && (
                        <p className="text-[10px] tracking-[0.26em] uppercase font-bold text-[#5a4518] mt-1">
                          {categorySubtitle}
                        </p>
                      )}

                      <h4 className="font-[family-name:var(--font-display-serif)] text-[1.2rem] tracking-[0.22em] text-[#1a1a1a] font-semibold mt-1.5 mb-3.5">
                        {year}
                      </h4>

                      {/* Citation Sentence */}
                      <p className="font-[family-name:var(--font-editorial-serif)] italic text-[1rem] text-[#262626] leading-[1.55] max-w-[590px] mx-auto">
                        In acknowledgement of exceptional legal capability, enduring professional
                        excellence, and distinguished contribution to the legal profession.
                      </p>
                    </div>

                    {/* ROW 3: SYMMETRICAL 3-COLUMN SIGNATORY, SEAL & QR FOOTER */}
                    <div className="w-full grid grid-cols-[1fr_auto_1fr] items-end gap-6 pt-2 px-2 shrink-0">
                      {/* Bottom-Left: Editorial Board Signature (Clean spacing above rule) */}
                      <div className="flex flex-col items-start text-left">
                        <div
                          className="text-[2.15rem] text-[#111111] leading-[1.08] pl-1 pb-1 select-none"
                          style={{
                            fontFamily:
                              "'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive",
                          }}
                        >
                          Gabriel Jones
                        </div>
                        <span className="w-44 h-[1px] bg-[#9c7b2e] mb-2 block" />
                        <span className="text-[8.5px] tracking-[0.22em] text-[#3a3a3a] uppercase leading-[1.5] font-bold">
                          Editorial Board
                          <br />
                          The Juris Standard™
                        </span>
                      </div>

                      {/* Bottom-Center: Official Gold Medallion */}
                      <div className="flex flex-col items-center text-center px-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/logo/seal main.png"
                          alt="The Juris Standard Official Seal"
                          className="w-[96px] h-[96px] object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.25)]"
                        />
                        <span className="text-[7.5px] tracking-[0.28em] text-[#1a1a1a] uppercase font-bold mt-1.5 whitespace-nowrap">
                          A STRONGER LEGAL WORLD. ALWAYS.
                        </span>
                      </div>

                      {/* Bottom-Right: Live Verification QR */}
                      <div className="flex flex-col items-end text-right">
                        <div className="mb-1.5 pr-1">
                          <div className="w-[58px] h-[58px] bg-white p-[4px] border border-[#9c7b2e]/55 shadow-sm">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(publicRecordUrl)}`}
                              alt="Verification QR Code"
                              className="w-full h-full"
                            />
                          </div>
                        </div>
                        <span className="w-44 h-[1px] bg-[#9c7b2e] mb-2 block" />
                        <span className="text-[8.5px] tracking-[0.22em] text-[#3a3a3a] uppercase leading-[1.5] font-bold">
                          Official Record
                          <br />
                          Scan to Verify
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. BOTTOM ACTION BAR (Normal Flex Row — Never Overlaps Certificate) */}
          <footer className="relative z-30 shrink-0 flex flex-wrap items-center justify-center gap-3 px-5 py-3.5 border-t border-white/[0.07] bg-[#040404]/90 backdrop-blur-md print:hidden">
            <button
              type="button"
              onClick={handlePrintOrDownload}
              className="jf-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={handlePrintOrDownload}
              className="jf-btn-outline inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Certificate</span>
            </button>

            <button
              type="button"
              onClick={handleCopyVerificationLink}
              className={`inline-flex items-center gap-2 px-5 py-2.5 border text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] transition-all cursor-pointer ${
                copied
                  ? "bg-emerald-500/10 border-emerald-400/50 text-emerald-300"
                  : "border-[#C5A059]/35 bg-black/60 hover:bg-[#C5A059]/12 text-[#E3CDA4]"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Verification Link Copied</span>
                </>
              ) : (
                <>
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Copy Verification Link</span>
                </>
              )}
            </button>
          </footer>
        </main>
      )}
    </RecordVaultGate>
  );
}
