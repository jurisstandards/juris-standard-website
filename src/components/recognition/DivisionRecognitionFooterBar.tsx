"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Scale,
  Link2,
  Check,
  ArrowUpRight,
  Search,
  X,
  Award,
  FileText,
  Share2,
  ArrowRight,
  Loader2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export interface VerifiableDirectoryItem {
  id: string;
  name: string;
  recognitionId?: string;
  category?: string;
  location?: string;
  year?: string;
  href: string;
}

interface DivisionRecognitionFooterBarProps {
  divisionName: string;
  divisionHref: string;
  entityLabelSingular?: string; // e.g. "firm", "counsel", "leader", "innovator"
  submitLabel?: string; // e.g. "Submit Firm", "Apply Now"
  items?: VerifiableDirectoryItem[];
  onToast?: (msg: string) => void;
}

function getRecordPublicPath(r: { id: string; type?: string; division?: string }): string {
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

export function DivisionRecognitionFooterBar({
  divisionName,
  divisionHref,
  entityLabelSingular = "record",
  submitLabel = "Apply Now",
  items = [],
  onToast,
}: DivisionRecognitionFooterBarProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  // Verify Modal State
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyQuery, setVerifyQuery] = useState("");
  const [globalResults, setGlobalResults] = useState<VerifiableDirectoryItem[]>([]);
  const [searchingGlobal, setSearchingGlobal] = useState(false);

  // Honouree Vault Modal State
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultUserEmail, setVaultUserEmail] = useState<string | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [ownedRecords, setOwnedRecords] = useState<
    { id: string; name: string; division: string; recognitionId: string; year: string; path: string }[]
  >([]);

  // Live global search across juris_records when user types in Verify modal
  useEffect(() => {
    if (!verifyOpen) return;
    const q = verifyQuery.trim();
    if (!q) {
      setGlobalResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingGlobal(true);
      try {
        const { data } = await supabase
          .from("juris_records")
          .select("id, name, recognitionId, division, category, location, year, type, is_visible")
          .or(`name.ilike.%${q}%,recognitionId.ilike.%${q}%,location.ilike.%${q}%`)
          .limit(12);

        if (!cancelled && Array.isArray(data)) {
          const mapped = data
            .filter((r: any) => !String(r.id || "").startsWith("__sys_") && r.is_visible !== false)
            .map((r: any) => ({
              id: r.id,
              name: r.name,
              recognitionId: r.recognitionId || "",
              category: r.category || r.division || "",
              location: r.location || "",
              year: r.year || "2027",
              href: getRecordPublicPath(r),
            }));
          setGlobalResults(mapped);
        }
      } catch {
        // Fallback to local items
      } finally {
        if (!cancelled) setSearchingGlobal(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [verifyOpen, verifyQuery]);

  const displayedVerifyItems = useMemo(() => {
    const q = verifyQuery.trim().toLowerCase();
    if (!q) return items.slice(0, 8);

    const localMatches = items.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        (it.recognitionId || "").toLowerCase().includes(q) ||
        (it.location || "").toLowerCase().includes(q) ||
        (it.category || "").toLowerCase().includes(q)
    );

    const map = new Map<string, VerifiableDirectoryItem>();
    for (const it of [...localMatches, ...globalResults]) {
      if (!map.has(it.id)) map.set(it.id, it);
    }
    return Array.from(map.values()).slice(0, 10);
  }, [items, verifyQuery, globalResults]);

  const handleOpenVaultModal = async () => {
    setVaultOpen(true);
    setVaultLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) {
        setVaultUserEmail(null);
        setIsAdminUser(false);
        setOwnedRecords([]);
        setVaultLoading(false);
        return;
      }

      const email = (user.email || "").toLowerCase();
      setVaultUserEmail(user.email || "");

      const res = await fetch("/api/record-access?mode=mine", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setIsAdminUser(Boolean(json.isAdmin));
        if (Array.isArray(json.records)) {
          setOwnedRecords(
            json.records.map((r: any) => ({
              id: r.id,
              name: r.name,
              division: r.division || divisionName,
              recognitionId: r.recognitionId || "",
              year: r.year || "2027",
              path: getRecordPublicPath(r),
            }))
          );
        }
      } else {
        setIsAdminUser(email === "jurisstandard@gmail.com");
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setVaultLoading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : divisionHref;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onToast?.(`${divisionName} link copied to clipboard.`);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      onToast?.("Unable to copy URL automatically.");
    }
  };

  return (
    <>
      <div className="p-8 md:p-10 lg:px-12 lg:py-9 bg-[#040404]">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="text-[10px] font-bold tracking-[0.26em] text-[#C5A059] uppercase">
              Official Digital Recognition &amp; Registry
            </span>
            <h2 className="text-lg md:text-xl font-serif tracking-wide text-white uppercase">
              The Juris Standard Index™
            </h2>
            <p className="text-xs text-white/55 tracking-wide leading-relaxed">
              Verify any recognised {entityLabelSingular} by Record ID or name. Official downloadable certificates and
              share cards are exclusively protected for verified record holders.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 shrink-0">
            {/* 1. VERIFY RECORD */}
            <button
              type="button"
              onClick={() => setVerifyOpen(true)}
              className="flex flex-col items-center justify-center gap-2.5 px-5 py-4 rounded-[2px] bg-white/[0.02] border border-white/[0.08] hover:border-[#C5A059]/55 hover:bg-[#C5A059]/[0.07] cursor-pointer group transition-all"
            >
              <ShieldCheck
                className="w-5 h-5 text-[#C5A059]/85 group-hover:text-[#E3CDA4] transition-colors"
                strokeWidth={1.4}
              />
              <span className="text-[10px] text-white/70 tracking-[0.16em] uppercase group-hover:text-white transition-colors whitespace-nowrap">
                Verify Record
              </span>
            </button>

            {/* 2. HONOUREE VAULT (Owner-protected Certificate & Share Card portal) */}
            <button
              type="button"
              onClick={handleOpenVaultModal}
              className="flex flex-col items-center justify-center gap-2.5 px-5 py-4 rounded-[2px] bg-white/[0.02] border border-white/[0.08] hover:border-[#C5A059]/55 hover:bg-[#C5A059]/[0.07] cursor-pointer group transition-all"
            >
              <Lock
                className="w-5 h-5 text-[#C5A059]/85 group-hover:text-[#E3CDA4] transition-colors"
                strokeWidth={1.4}
              />
              <span className="text-[10px] text-white/70 tracking-[0.16em] uppercase group-hover:text-white transition-colors whitespace-nowrap">
                Honouree Vault
              </span>
            </button>

            {/* 3. METHODOLOGY */}
            <button
              type="button"
              onClick={() => router.push("/methodology")}
              className="flex flex-col items-center justify-center gap-2.5 px-5 py-4 rounded-[2px] bg-white/[0.02] border border-white/[0.08] hover:border-[#C5A059]/55 hover:bg-[#C5A059]/[0.07] cursor-pointer group transition-all"
            >
              <Scale
                className="w-5 h-5 text-[#C5A059]/85 group-hover:text-[#E3CDA4] transition-colors"
                strokeWidth={1.4}
              />
              <span className="text-[10px] text-white/70 tracking-[0.16em] uppercase group-hover:text-white transition-colors whitespace-nowrap">
                Methodology
              </span>
            </button>

            {/* 4. COPY LINK */}
            <button
              type="button"
              onClick={handleCopyLink}
              className={`flex flex-col items-center justify-center gap-2.5 px-5 py-4 rounded-[2px] border cursor-pointer group transition-all ${
                copied
                  ? "bg-emerald-500/[0.08] border-emerald-400/50"
                  : "bg-white/[0.02] border-white/[0.08] hover:border-[#C5A059]/55 hover:bg-[#C5A059]/[0.07]"
              }`}
            >
              {copied ? (
                <Check className="w-5 h-5 text-emerald-400" strokeWidth={1.7} />
              ) : (
                <Link2
                  className="w-5 h-5 text-[#C5A059]/85 group-hover:text-[#E3CDA4] transition-colors"
                  strokeWidth={1.4}
                />
              )}
              <span
                className={`text-[10px] tracking-[0.16em] uppercase transition-colors whitespace-nowrap ${
                  copied ? "text-emerald-300 font-semibold" : "text-white/70 group-hover:text-white"
                }`}
              >
                {copied ? "Copied" : "Copy Link"}
              </span>
            </button>

            {/* 5. SUBMIT / APPLY */}
            <button
              type="button"
              onClick={() => router.push("/enter-the-index")}
              className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center gap-2.5 px-5 py-4 rounded-[2px] bg-[#C5A059]/[0.1] border border-[#C5A059]/40 hover:border-[#E3CDA4] hover:bg-[#C5A059]/20 cursor-pointer group transition-all"
            >
              <ArrowUpRight
                className="w-5 h-5 text-[#E3CDA4] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                strokeWidth={1.5}
              />
              <span className="text-[10px] text-[#E3CDA4] font-semibold tracking-[0.16em] uppercase group-hover:text-white transition-colors whitespace-nowrap">
                {submitLabel}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          MODAL 1: OFFICIAL REGISTRY VERIFICATION LOOKUP
      ════════════════════════════════════════════════════════════════ */}
      {verifyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setVerifyOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#080808] border border-[#C5A059]/45 rounded-[3px] shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-[#8D6E35] via-[#E3CDA4] to-[#8D6E35]" />

            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/[0.08] bg-[#0b0a08]">
              <div>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Official Registry Verification</span>
                </div>
                <h3 className="font-serif text-xl text-white tracking-wide">
                  Verify a Juris Standard Record
                </h3>
                <p className="text-xs text-white/50 mt-1 font-light">
                  Enter an official Record ID (e.g. <span className="font-mono text-[#E3CDA4]">JS-LFE-2027-003</span>) or search by recognised name or city.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyOpen(false)}
                className="p-1.5 text-white/45 hover:text-white transition-colors cursor-pointer"
                aria-label="Close verification modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5">
              {/* Search Box */}
              <div className="flex items-center gap-3 px-4 py-3 bg-[#040404] border border-[#C5A059]/35 focus-within:border-[#E3CDA4] rounded-[2px]">
                <Search className="w-4 h-4 text-[#C5A059] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={verifyQuery}
                  onChange={(e) => setVerifyQuery(e.target.value)}
                  placeholder="Type Record ID, firm / counsel name, or city..."
                  className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none"
                />
                {searchingGlobal && <Loader2 className="w-4 h-4 text-[#C5A059] animate-spin shrink-0" />}
                {verifyQuery && (
                  <button
                    type="button"
                    onClick={() => setVerifyQuery("")}
                    className="text-white/40 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Matching Verified Records */}
              <div className="flex flex-col gap-2 max-h-[330px] overflow-y-auto pr-1">
                <span className="text-[10px] uppercase tracking-[0.22em] text-white/40 font-semibold">
                  {verifyQuery.trim()
                    ? `Matching Registry Records (${displayedVerifyItems.length})`
                    : `Active Records in ${divisionName}`}
                </span>

                {displayedVerifyItems.length === 0 ? (
                  <div className="py-10 px-4 text-center border border-white/[0.06] bg-[#050505] rounded-[2px]">
                    <p className="text-xs text-white/55">
                      No active registry record matched &ldquo;{verifyQuery}&rdquo;.
                    </p>
                    <p className="text-[11px] text-white/35 mt-1">
                      Check the Record ID printed on the certificate or search by partial name.
                    </p>
                  </div>
                ) : (
                  displayedVerifyItems.map((rec) => (
                    <Link
                      key={rec.id}
                      href={rec.href}
                      onClick={() => setVerifyOpen(false)}
                      className="flex items-center justify-between gap-4 px-4 py-3.5 bg-[#050505] hover:bg-[#C5A059]/[0.07] border border-white/[0.07] hover:border-[#C5A059]/45 rounded-[2px] transition-all group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-serif text-sm text-white group-hover:text-[#F3EADA] truncate">
                            {rec.name}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-emerald-500/10 border border-emerald-400/30 text-[9px] uppercase tracking-[0.18em] text-emerald-300 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Verified Active
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-white/45">
                          {rec.recognitionId && (
                            <span className="font-mono text-[#C5A059]/90">{rec.recognitionId}</span>
                          )}
                          {rec.category && <span>{rec.category}</span>}
                          {rec.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#C5A059]/60" />
                              {rec.location}
                            </span>
                          )}
                          {rec.year && <span>{rec.year} Edition</span>}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C5A059] group-hover:text-[#E3CDA4] font-semibold shrink-0">
                        <span>Open Dossier</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          MODAL 2: PROTECTED HONOUREE CREDENTIALS VAULT
      ════════════════════════════════════════════════════════════════ */}
      {vaultOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setVaultOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#080808] border border-[#C5A059]/45 rounded-[3px] shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-[#8D6E35] via-[#E3CDA4] to-[#8D6E35]" />

            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/[0.08] bg-[#0b0a08]">
              <div>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold mb-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>The Recognition Vault™ · Protected Access</span>
                </div>
                <h3 className="font-serif text-xl text-white tracking-wide">
                  Official Certificates &amp; Share Cards
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVaultOpen(false)}
                className="p-1.5 text-white/45 hover:text-white transition-colors cursor-pointer"
                aria-label="Close vault modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {vaultLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
                  <span className="text-xs text-white/55 uppercase tracking-[0.2em]">
                    Verifying Honouree Credentials...
                  </span>
                </div>
              ) : !vaultUserEmail ? (
                <div className="flex flex-col gap-5">
                  <div className="p-4 bg-[#C5A059]/[0.06] border border-[#C5A059]/25 rounded-[2px] flex items-start gap-3.5">
                    <ShieldCheck className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                    <p className="text-xs text-white/75 leading-relaxed font-light">
                      To safeguard institutional authenticity, official high-resolution <strong className="text-[#E3CDA4] font-medium">Certificates</strong> and <strong className="text-[#E3CDA4] font-medium">Recognition Share Cards</strong> can only be viewed and downloaded by the verified account holder of each recognised firm or counsel.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Link
                      href={`/login?redirect=${encodeURIComponent(divisionHref)}`}
                      onClick={() => setVaultOpen(false)}
                      className="jf-btn-primary flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
                    >
                      <span>Sign In as Honouree</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setVaultOpen(false);
                        setVerifyOpen(true);
                      }}
                      className="jf-btn-outline inline-flex items-center justify-center gap-2 px-5 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                    >
                      <span>Public Verification</span>
                    </button>
                  </div>
                </div>
              ) : ownedRecords.length > 0 ? (
                <div className="flex flex-col gap-4">
                  <p className="text-xs text-white/60 font-light">
                    Signed in as <span className="text-[#E3CDA4] font-medium">{vaultUserEmail}</span>. Select your verified record below to download official assets:
                  </p>
                  <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto">
                    {ownedRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-4 bg-[#050505] border border-[#C5A059]/30 rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-serif text-base text-white">{rec.name}</h4>
                          <p className="text-[10.5px] text-[#C5A059]/85 uppercase tracking-[0.16em] mt-0.5">
                            {rec.division} · {rec.year} {rec.recognitionId ? `· ${rec.recognitionId}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            href={`${rec.path}/certificate`}
                            onClick={() => setVaultOpen(false)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#C5A059]/15 hover:bg-[#C5A059] text-[#E3CDA4] hover:text-black border border-[#C5A059]/45 text-[10px] font-semibold uppercase tracking-[0.16em] rounded-[2px] transition-all"
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>Certificate</span>
                          </Link>
                          <Link
                            href={`${rec.path}/share`}
                            onClick={() => setVaultOpen(false)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.1] text-white/85 border border-white/15 text-[10px] font-semibold uppercase tracking-[0.16em] rounded-[2px] transition-all"
                          >
                            <Share2 className="w-3.5 h-3.5 text-[#C5A059]" />
                            <span>Share Card</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : isAdminUser ? (
                <div className="flex flex-col gap-4">
                  <div className="p-4 bg-[#C5A059]/[0.08] border border-[#C5A059]/35 rounded-[2px] flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-[#E3CDA4] shrink-0 mt-0.5" />
                    <div className="text-xs text-white/75 leading-relaxed">
                      <p className="font-semibold text-[#E3CDA4] uppercase tracking-[0.16em] text-[10.5px] mb-1">
                        Administrator Session Active ({vaultUserEmail})
                      </p>
                      <p className="font-light">
                        As Administrator, you can open any record above to preview its Certificate and Share Card, or assign Authorised Honouree Emails in the Records Manager.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href="/admin/records"
                      onClick={() => setVaultOpen(false)}
                      className="jf-btn-primary inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-bold uppercase tracking-[0.18em] rounded-[2px]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Manage Record Owners</span>
                    </Link>
                    <Link
                      href="/my-juris/records"
                      onClick={() => setVaultOpen(false)}
                      className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px]"
                    >
                      <span>My Juris™ Portal</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <p className="text-xs text-white/70 leading-relaxed font-light">
                    Signed in as <span className="text-[#E3CDA4] font-medium">{vaultUserEmail}</span>. No published recognition is currently linked to this email address.
                  </p>
                  <p className="text-[11px] text-white/45 leading-relaxed font-light">
                    Please sign in using the official contact email registered with your firm or counsel nomination, or visit your My Juris™ portal to track active submissions.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/my-juris/records"
                      onClick={() => setVaultOpen(false)}
                      className="jf-btn-primary inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-bold uppercase tracking-[0.18em] rounded-[2px]"
                    >
                      <span>Open My Juris™</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/enter-the-index"
                      onClick={() => setVaultOpen(false)}
                      className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px]"
                    >
                      <span>Submit Nomination</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
