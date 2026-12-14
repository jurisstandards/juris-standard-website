"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Building2,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Landmark,
  Lock,
  LogOut,
  MapPin,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import { useRecordVaultAccess } from "@/components/recognition/RecordVaultGate";

export interface DivisionProfileConfig {
  divisionNumber: string; // e.g. "01"
  divisionTitle: string; // e.g. "Law Firm Excellence™"
  divisionBackHref: string; // e.g. "/juris-index/law-firms"
  entityKind: "firm" | "professional" | "innovator";
  trophyImage: string; // e.g. "/images/trophy_law_firm.jpg?v=2"
  defaultPracticeAreas: string[];
  defaultEditorialQuote: string;
}

function stripTM(str: string): string {
  return (str || "").replace(/™/g, "").trim();
}

function getMonogram(name: string): string {
  const cleaned = (name || "")
    .replace(/&/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "JS";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function OfficialRecordProfilePage({
  config,
}: {
  config: DivisionProfileConfig;
}) {
  const params = useParams() as { id: string };
  const id = params?.id || "";
  const pathname = usePathname();
  const router = useRouter();

  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Shortlist / Save state
  const [saved, setSaved] = useState(false);
  const [savingShortlist, setSavingShortlist] = useState(false);

  // Copy / Toast feedback states
  const [copiedId, setCopiedId] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [verifyHighlight, setVerifyHighlight] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [origin, setOrigin] = useState("https://jurisstandard.com");

  const vaultSectionRef = useRef<HTMLElement>(null);
  const vaultAccess = useRecordVaultAccess(id);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadRecord() {
      setLoading(true);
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
        console.error("Failed to fetch record:", e);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (id) loadRecord();
    return () => {
      active = false;
    };
  }, [id]);

  // Load My Juris shortlist state & log recently viewed when signed in
  useEffect(() => {
    if (!record) return;
    let cancelled = false;
    async function syncMyJuris() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;
        const token = session.access_token;

        const res = await fetch("/api/my-juris/shortlist", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && !cancelled) {
          const list = await res.json();
          if (Array.isArray(list)) {
            setSaved(list.some((i: { record_id: string }) => i.record_id === record.id));
          }
        }

        await fetch("/api/my-juris/recently-viewed", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            record_id: record.id,
            record_name: record.name,
            record_div: record.division || config.divisionTitle,
            record_year: record.year || "2027",
          }),
        });
      } catch {
        // Non-blocking
      }
    }
    syncMyJuris();
    return () => {
      cancelled = true;
    };
  }, [record, config.divisionTitle]);

  const profilePath = pathname || `${config.divisionBackHref}/${id}`;

  const divisionClean = useMemo(() => {
    const raw = record?.division || config.divisionTitle;
    return `${stripTM(raw)}™`;
  }, [record?.division, config.divisionTitle]);

  const year = record?.year || "2027";
  const recognitionId = useMemo(() => {
    if (record?.recognitionId) return record.recognitionId;
    const prefix = stripTM(divisionClean)
      .split(/\s+/)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase()
      .slice(0, 3);
    return `JS-${prefix || "IDX"}-${year}-001`;
  }, [record?.recognitionId, divisionClean, year]);

  const practiceAreas: string[] = useMemo(() => {
    if (Array.isArray(record?.practiceAreas) && record.practiceAreas.length > 0) {
      return record.practiceAreas.filter(Boolean);
    }
    return config.defaultPracticeAreas;
  }, [record?.practiceAreas, config.defaultPracticeAreas]);

  const primaryPractice = practiceAreas[0] || config.defaultPracticeAreas[0] || "";
  const locationDisplay = [record?.location, record?.jurisdiction || "India"]
    .filter(Boolean)
    .join(", ");

  const categoryDisplay = useMemo(() => {
    if (record?.category) return `${stripTM(record.category)}`;
    if (config.entityKind === "firm") return "Principal Record";
    if (config.entityKind === "innovator") return "Distinguished Innovator";
    return "Recognised Counsel";
  }, [record?.category, config.entityKind]);

  const citationText = `The Juris Standard™. "${record?.name || ""} — ${divisionClean}." ${year} Edition. Official Registry Record ${recognitionId}.`;

  const handleToggleShortlist = async () => {
    if (!record) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(profilePath)}`);
      return;
    }

    setSavingShortlist(true);
    try {
      const token = session.access_token;
      if (saved) {
        await fetch(`/api/my-juris/shortlist?record_id=${encodeURIComponent(record.id)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        setSaved(false);
        showToast("Removed from My Juris™ shortlist.");
      } else {
        await fetch("/api/my-juris/shortlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            record_id: record.id,
            record_name: record.name,
            record_div: divisionClean,
            record_year: year,
          }),
        });
        setSaved(true);
        showToast("Saved to your My Juris™ shortlist.");
      }
    } catch {
      showToast("Unable to update shortlist right now.");
    } finally {
      setSavingShortlist(false);
    }
  };

  const handleShareRecordUrl = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : `${origin}${profilePath}`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `${record?.name} | ${divisionClean} — The Juris Standard™`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        showToast("Official dossier URL copied to clipboard.");
        setTimeout(() => setCopiedShare(false), 2600);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const handleScrollToVault = (highlightVerification = false) => {
    vaultSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (highlightVerification) {
      setVerifyHighlight(true);
      showToast(`Record ${recognitionId} verified active in the ${year} Registry.`);
      setTimeout(() => setVerifyHighlight(false), 2800);
    }
  };

  const handleCopyRecordId = async () => {
    try {
      await navigator.clipboard.writeText(recognitionId);
      setCopiedId(true);
      showToast(`Record ID ${recognitionId} copied.`);
      setTimeout(() => setCopiedId(false), 2400);
    } catch {
      // Ignore
    }
  };

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationText);
      setCopiedCitation(true);
      showToast("Official citation copied to clipboard.");
      setTimeout(() => setCopiedCitation(false), 2600);
    } catch {
      // Ignore
    }
  };

  const handleSwitchAccount = async () => {
    await supabase.auth.signOut();
    router.push(`/login?redirect=${encodeURIComponent(profilePath + "#verification-vault")}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040404] text-[#FFFFF0] flex flex-col items-center justify-center font-sans gap-3">
        <Loader2 className="w-8 h-8 text-[#C5A059] animate-spin" />
        <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#C5A059]/80">
          Loading Official Registry Dossier
        </span>
      </div>
    );
  }

  if (!record) {
    return (
      <main className="min-h-screen bg-[#040404] text-[#FFFFF0] flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold mb-2">
            Registry Lookup
          </span>
          <h1 className="font-[family-name:var(--font-display-serif)] text-2xl md:text-3xl text-white uppercase tracking-wider mb-3">
            Official Record Not Found
          </h1>
          <p className="text-xs text-white/55 max-w-md mb-8 leading-relaxed">
            The requested registry entry could not be located or may have been archived. Return to{" "}
            {divisionClean} to browse active recognised entries.
          </p>
          <Link
            href={config.divisionBackHref}
            className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to {divisionClean}</span>
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  const logoUrl: string = record.firmInfo?.logo_url || "";
  const photoUrl: string = record.firmInfo?.photo_url || record.photo_url || "";
  const designation: string = record.firmInfo?.designation || "";
  const affiliatedFirm: string = record.firmInfo?.firm_name || "";
  const founded: string = record.firmInfo?.founded || "";
  const structure: string = record.firmInfo?.size || "";
  const website: string = record.firmInfo?.website || "";
  const linkedinUrl: string = record.firmInfo?.linkedin || "";
  const profileUrl: string = record.firmInfo?.profile_url || "";
  const managingPartner: string = record.firmInfo?.managing_partner || "";
  const founderCeo: string = record.firmInfo?.founder_ceo || "";
  const yearsOfPractice: string = record.firmInfo?.years_of_practice || "";
  const fullNarrative: string =
    record.firmInfo?.full_bio || record.firmInfo?.description || "";
  const shortDesc: string =
    fullNarrative.length > 0 && fullNarrative.length <= 95 ? fullNarrative : "";
  const longBiography: string =
    fullNarrative.length > 95
      ? fullNarrative
      : record.firmInfo?.full_bio && record.firmInfo.full_bio !== shortDesc
      ? record.firmInfo.full_bio
      : "";
  const achievements: string = record.firmInfo?.achievements || "";
  const industries: string = record.firmInfo?.industries || "";
  const memberships: string = record.firmInfo?.memberships || "";
  const secondaryPractices: string = record.firmInfo?.secondary_practices || "";
  const offices: string = record.firmInfo?.offices || "";
  const partnersCount: string = record.firmInfo?.partners || "";
  const lawyersCount: string = record.firmInfo?.lawyers || "";
  const productCategory: string = record.firmInfo?.product_category || "";
  const marketsServed: string = record.firmInfo?.markets_served || "";

  const hasExtendedProfile = Boolean(
    longBiography ||
      achievements ||
      industries ||
      memberships ||
      secondaryPractices ||
      offices ||
      managingPartner ||
      founderCeo ||
      yearsOfPractice ||
      linkedinUrl ||
      profileUrl ||
      productCategory ||
      marketsServed
  );

  const isActive = !record.status || String(record.status).toLowerCase() === "active";
  const qrTargetUrl = `${origin}${profilePath}`;
  const containerClasses = "w-full max-w-[1480px] mx-auto px-6 md:px-12 lg:px-20";

  return (
    <main className="min-h-screen bg-[#040404] selection:bg-[#C5A059]/30 flex flex-col font-sans text-[#FFFFF0] overflow-x-hidden">
      <Navbar />

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08]/95 backdrop-blur-xl border border-[#C5A059]/55 text-[#E3CDA4] text-xs tracking-wide rounded-[2px] shadow-[0_14px_40px_rgba(0,0,0,0.85)]">
          <Check className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 1 — ARCHITECTURAL LUXURY DOSSIER HERO
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#030303] overflow-hidden pt-28 md:pt-32 pb-12 lg:pb-16 border-b border-[#C5A059]/20">
        {/* Architectural Sanctuary Fluted Backdrop */}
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
          <div className="absolute top-1/2 right-[3%] -translate-y-1/2 w-[580px] h-[580px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.15)_0%,rgba(197,160,89,0.04)_42%,transparent_72%)]" />
          <div className="absolute top-[28%] left-[-6%] w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.07)_0%,transparent_70%)]" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030303] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040404] to-transparent" />
        </div>

        <div className={`${containerClasses} relative z-10`}>
          {/* Top Breadcrumb & Dossier Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 md:mb-10 border-b border-white/[0.07]">
            <Link
              href={config.divisionBackHref}
              className="inline-flex items-center gap-2.5 text-[10.5px] uppercase tracking-[0.22em] text-white/60 hover:text-[#E3CDA4] transition-colors font-medium group"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C5A059] group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to {divisionClean}</span>
            </Link>

            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em]">
              <span className="hidden sm:inline text-white/40">Official Registry Dossier</span>
              <span className="hidden sm:inline text-white/20">·</span>
              <span className="font-mono text-[#E3CDA4]">{recognitionId}</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
                {isActive ? "Verified Active" : record.status}
              </span>
            </div>
          </div>

          {/* 12-Column Split: Monumental Dossier Identity (7) + Museum Crest / Portrait Vitrine (5) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-stretch">
            {/* LEFT 7 COLUMNS */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {/* Division & Tier Eyebrow */}
              <div className="flex flex-wrap items-center gap-2.5 mb-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/40 text-[10px] font-bold uppercase tracking-[0.22em] text-[#E3CDA4]">
                  Division {config.divisionNumber} · {divisionClean}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] bg-white/[0.03] border border-white/10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                  {categoryDisplay}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-white/[0.02] border border-[#C5A059]/25 text-[10px] uppercase tracking-[0.2em] text-[#C5A059]">
                  {year} Edition
                </span>
              </div>

              {/* Monumental Classical Display Name */}
              <h1 className="font-[family-name:var(--font-display-serif)] text-3xl sm:text-4xl md:text-5xl xl:text-[3.55rem] font-medium leading-[1.08] tracking-[0.05em] uppercase mb-4 break-words">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFF0] via-[#F5E9CE] to-[#C9A661] drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]">
                  {record.name}
                </span>
              </h1>

              {/* Subtitle / Counsel Affiliation OR Institutional Tagline */}
              {config.entityKind === "professional" ? (
                <div className="flex flex-wrap items-center gap-3 mb-5">
                  {logoUrl && (
                    <div className="h-8 px-2.5 py-1 rounded-[2px] border border-[#C5A059]/35 bg-[#090909] flex items-center justify-center shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logoUrl}
                        alt={affiliatedFirm || record.name}
                        className="max-h-full max-w-[95px] object-contain"
                      />
                    </div>
                  )}
                  <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-[#E3CDA4]/90 font-medium">
                    {designation || "Recognised Counsel"}
                    {affiliatedFirm && affiliatedFirm !== record.name ? (
                      <>
                        <span className="mx-2.5 text-white/25">|</span>
                        <span className="text-white/80">{affiliatedFirm}</span>
                      </>
                    ) : null}
                  </p>
                </div>
              ) : (shortDesc || structure) ? (
                <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-[#E3CDA4]/85 font-medium mb-4">
                  {[shortDesc, structure].filter(Boolean).join("  ·  ")}
                </p>
              ) : null}

              {/* Editorial Epigraph Rule */}
              <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg sm:text-xl text-white/80 leading-relaxed pl-4 border-l-2 border-[#C5A059]/60 mb-7 max-w-2xl">
                A verified benchmark of institutional capability, professional integrity, and enduring legal leadership.
              </p>

              {/* 4-Pillar Architectural Registry Console */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/[0.09] bg-[#080808]/90 backdrop-blur-md rounded-[2px] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] mb-7 shadow-[0_16px_40px_rgba(0,0,0,0.75)]">
                <div className="px-4 py-3.5 flex flex-col justify-between">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#C5A059]/80 mb-1">
                    01 · Record ID
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyRecordId}
                    title="Copy Record ID"
                    className="inline-flex items-center gap-1.5 text-left text-xs font-mono text-white/95 hover:text-[#E3CDA4] transition-colors cursor-pointer"
                  >
                    <span className="truncate">{recognitionId}</span>
                    {copiedId ? (
                      <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                    ) : (
                      <Copy className="w-3 h-3 text-white/35 shrink-0" />
                    )}
                  </button>
                </div>

                <div className="px-4 py-3.5 flex flex-col justify-between">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#C5A059]/80 mb-1">
                    02 · Standing
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {isActive ? `Active · ${year}` : record.status}
                  </span>
                </div>

                <div className="px-4 py-3.5 flex flex-col justify-between">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#C5A059]/80 mb-1">
                    03 · Jurisdiction
                  </span>
                  <span className="text-xs text-white/90 truncate" title={locationDisplay}>
                    {locationDisplay || "India"}
                  </span>
                </div>

                <div className="px-4 py-3.5 flex flex-col justify-between">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#C5A059]/80 mb-1">
                    04 · Classification
                  </span>
                  <span className="text-xs text-[#E3CDA4] font-medium truncate" title={categoryDisplay}>
                    {categoryDisplay}
                  </span>
                </div>
              </div>

              {/* Interactive Hero Action Strip (100% Working) */}
              <div className="flex flex-wrap items-center gap-3">
                {vaultAccess.status === "authorized" && (
                  <button
                    type="button"
                    onClick={() => handleScrollToVault(false)}
                    className="jf-btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Access Credentials Vault</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleScrollToVault(true)}
                  className="jf-btn-outline inline-flex items-center gap-2 px-5 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Verify Record</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleShortlist}
                  disabled={savingShortlist}
                  className={`inline-flex items-center gap-2 px-5 py-3.5 border text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] transition-all cursor-pointer ${
                    saved
                      ? "bg-[#C5A059]/15 border-[#C5A059]/60 text-[#E3CDA4]"
                      : "bg-white/[0.02] border-white/12 text-white/75 hover:text-white hover:border-[#C5A059]/45"
                  }`}
                >
                  {saved ? (
                    <Check className="w-3.5 h-3.5 text-[#E3CDA4]" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5 text-[#C5A059]" />
                  )}
                  <span>{saved ? "Saved to My Juris™" : "Save to My Juris™"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareRecordUrl}
                  className={`inline-flex items-center gap-2 px-5 py-3.5 border text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px] transition-all cursor-pointer ${
                    copiedShare
                      ? "bg-emerald-500/10 border-emerald-400/50 text-emerald-300"
                      : "bg-white/[0.02] border-white/12 text-white/75 hover:text-white hover:border-[#C5A059]/45"
                  }`}
                >
                  {copiedShare ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5 text-[#C5A059]" />
                  )}
                  <span>{copiedShare ? "Dossier Link Copied" : "Share Record"}</span>
                </button>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS — BESPOKE ARCHITECTURAL DOSSIER VITRINE */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-full max-w-[450px] border border-[#C5A059]/30 bg-gradient-to-b from-[#0c0a07]/95 via-[#070707]/95 to-[#040404]/95 backdrop-blur-md rounded-[2px] p-6 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.92)] overflow-hidden flex flex-col justify-between min-h-[380px]">
                {/* 4 Architectural Corner Ornaments */}
                <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C5A059]/75 pointer-events-none" />
                <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C5A059]/75 pointer-events-none" />

                {/* Top Vitrine Plaque Header */}
                <div className="relative z-10 flex items-center justify-between pb-3.5 border-b border-white/[0.08]">
                  <span className="text-[9.5px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
                    Official Insignia · {year}
                  </span>
                  <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#E3CDA4]/80">
                    The Juris Standard™
                  </span>
                </div>

                {/* Center Showcase: Portrait (for individuals) OR Crest/Logo + Division Sculpture (for firms/orgs) */}
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-5">
                  {config.entityKind === "professional" && (photoUrl || logoUrl) ? (
                    <div className="relative flex flex-col items-center gap-3">
                      <div className="w-44 h-56 sm:w-52 sm:h-64 p-1.5 border border-[#C5A059]/50 bg-[#050505] rounded-[2px] shadow-[0_22px_50px_rgba(0,0,0,0.92)] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoUrl || logoUrl}
                          alt={record.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.22em] text-[#E3CDA4]/85">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Verified Counsel Portrait</span>
                      </span>
                    </div>
                  ) : logoUrl || photoUrl ? (
                    <div className="flex flex-col items-center gap-4 w-full">
                      {logoUrl && (
                        <div className="w-full max-w-[270px] h-28 px-6 py-4 rounded-[2px] border border-[#C5A059]/35 bg-[#050505]/95 flex items-center justify-center shadow-[0_18px_40px_rgba(0,0,0,0.85)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={logoUrl}
                            alt={`${record.name} Official Logo`}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      )}
                      {photoUrl && photoUrl !== logoUrl && (
                        <div className="w-36 h-44 p-1 border border-[#C5A059]/40 bg-[#050505] rounded-[2px] overflow-hidden shadow-xl">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photoUrl}
                            alt={record.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#C5A059]/85">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Verified Institutional Insignia</span>
                      </div>
                    </div>
                  ) : (
                    /* Bespoke Architectural Monogram Crest + Division Crystal Sculpture */
                    <div className="relative w-full flex items-center justify-center gap-5">
                      <div className="relative flex flex-col items-center">
                        <div className="w-24 h-24 rounded-full border border-[#C5A059]/45 bg-gradient-to-b from-[#17130b] to-[#060606] flex flex-col items-center justify-center shadow-[0_15px_35px_rgba(0,0,0,0.9),inset_0_0_24px_rgba(197,160,89,0.12)]">
                          <span className="font-[family-name:var(--font-display-serif)] text-2xl tracking-[0.14em] text-[#E3CDA4]">
                            {getMonogram(record.name)}
                          </span>
                          <span className="text-[7.5px] uppercase tracking-[0.28em] text-[#C5A059]/75 mt-0.5">
                            {year}
                          </span>
                        </div>
                      </div>

                      <div className="h-24 w-[1px] bg-gradient-to-b from-transparent via-[#C5A059]/35 to-transparent" />

                      <div className="w-32 h-36 flex items-center justify-center mix-blend-lighten">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={config.trophyImage}
                          alt={`${divisionClean} Insignia`}
                          className="w-full h-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.95)]"
                          style={{
                            maskImage:
                              "radial-gradient(ellipse at center, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 96%)",
                            WebkitMaskImage:
                              "radial-gradient(ellipse at center, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 96%)",
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Vitrine Plaque: Clickable Practice Pillars */}
                <div className="relative z-10 pt-4 border-t border-white/[0.08]">
                  <span className="block text-[9px] uppercase tracking-[0.24em] text-white/40 text-center mb-2.5">
                    Recognised Practice Pillars
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {practiceAreas.slice(0, 4).map((pa) => (
                      <Link
                        key={pa}
                        href={`${config.divisionBackHref}?practice=${encodeURIComponent(pa)}#directory`}
                        className="px-2.5 py-1 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/16 border border-white/10 hover:border-[#C5A059]/50 text-[9.5px] uppercase tracking-[0.14em] text-[#E3CDA4]/85 hover:text-white transition-all"
                      >
                        {pa}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 2 — EDITORIAL CITATION, PARTICULARS & GOVERNANCE
      ════════════════════════════════════════════════════════════════ */}
      <section className="w-full bg-gradient-to-b from-[#070707] to-[#040404] border-b border-white/[0.07] py-12 lg:py-16">
        <div className={containerClasses}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Editorial Assessment (6 Cols) */}
            <div className="lg:col-span-6 flex flex-col justify-between lg:pr-8">
              <div>
                <div className="inline-flex items-center gap-3 mb-5">
                  <span className="w-6 h-[1px] bg-[#C5A059]" />
                  <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold">
                    Editorial Assessment &amp; Rationale
                  </span>
                </div>

                <blockquote className="font-[family-name:var(--font-editorial-serif)] italic text-xl sm:text-2xl lg:text-[1.65rem] text-white/92 leading-[1.55] font-normal">
                  &ldquo;{record.whyThisRecord || config.defaultEditorialQuote}&rdquo;
                </blockquote>
              </div>

              <Link
                href="/methodology"
                className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#C5A059] hover:text-[#E3CDA4] transition-colors mt-8 w-fit group"
              >
                <span>The Standard Behind This Recognition</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {/* Particulars (3 Cols) */}
            <div className="lg:col-span-3 flex flex-col lg:border-l border-white/[0.07] pt-8 lg:pt-0 lg:pl-10">
              <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059]/85 font-semibold mb-6">
                {config.entityKind === "professional"
                  ? "Counsel Particulars"
                  : "Institutional Particulars"}
              </span>

              <div className="flex flex-col gap-5">
                {config.entityKind === "professional" ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                        Designation
                      </span>
                      <span className="text-xs text-white/85 font-light">
                        {designation || "Partner / Senior Counsel"}
                      </span>
                    </div>
                    {affiliatedFirm && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                          Chambers / Firm
                        </span>
                        <span className="text-xs text-white/85 font-light">{affiliatedFirm}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {founded && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                          Established
                        </span>
                        <span className="text-xs text-white/85 font-light">{founded}</span>
                      </div>
                    )}
                    {structure && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                          Practice Structure
                        </span>
                        <span className="text-xs text-white/85 font-light">{structure}</span>
                      </div>
                    )}
                  </>
                )}

                <div className="flex flex-col gap-1">
                  <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                    Primary Jurisdiction
                  </span>
                  <span className="text-xs text-white/85 font-light inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A059]/75 shrink-0" />
                    {locationDisplay || "India"}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                    Key Practice Coverage
                  </span>
                  <span className="text-xs text-white/75 leading-relaxed font-light">
                    {practiceAreas.join("  ·  ")}
                  </span>
                </div>

                {website && (
                  <a
                    href={website.startsWith("http") ? website : `https://${website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[#E3CDA4] hover:text-white transition-colors w-fit mt-1"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Official Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {linkedinUrl && (
                  <a
                    href={linkedinUrl.startsWith("http") ? linkedinUrl : `https://${linkedinUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[#E3CDA4] hover:text-white transition-colors w-fit"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>LinkedIn Profile</span>
                  </a>
                )}

                {profileUrl && (
                  <a
                    href={profileUrl.startsWith("http") ? profileUrl : `https://${profileUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[#E3CDA4] hover:text-white transition-colors w-fit"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Chambers / Firm Profile</span>
                  </a>
                )}
              </div>
            </div>

            {/* Governance & Methodology (3 Cols) */}
            <div className="lg:col-span-3 flex flex-col justify-between lg:border-l border-white/[0.07] pt-8 lg:pt-0 lg:pl-10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059]/85 font-semibold block mb-6">
                  Independent Governance
                </span>
                <p className="text-xs text-white/55 leading-[1.8] font-light mb-5">
                  Inclusion in <strong className="text-white/85 font-medium">{divisionClean}</strong>{" "}
                  reflects independent research, peer review, and editorial evaluation overseen by
                  The Juris Standard™ Council. No commercial fee can influence inclusion or tier
                  standing.
                </p>
              </div>

              <Link
                href="/methodology"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/12 hover:border-[#C5A059]/50 bg-white/[0.02] text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-all w-fit"
              >
                <Scale className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Review Methodology</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 2B — FULL EDITORIAL BIOGRAPHY, MANDATES & CREDENTIALS
      ════════════════════════════════════════════════════════════════ */}
      {hasExtendedProfile && (
        <section className="w-full bg-[#050505] border-b border-white/[0.07] py-12 lg:py-16">
          <div className={containerClasses}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              {/* Left 7 Cols: Full Biography / Institutional Profile & Notable Mandates */}
              <div className="lg:col-span-7 flex flex-col gap-8">
                {longBiography && (
                  <div>
                    <div className="inline-flex items-center gap-3 mb-4">
                      <span className="w-6 h-[1px] bg-[#C5A059]" />
                      <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold">
                        {config.entityKind === "professional"
                          ? "Editorial Biography & Practice Profile"
                          : "Institutional Overview & Heritage"}
                      </span>
                    </div>
                    <div className="space-y-4 text-sm sm:text-[15px] text-white/78 leading-[1.82] font-light whitespace-pre-line">
                      {longBiography}
                    </div>
                  </div>
                )}

                {achievements && (
                  <div className="p-6 bg-white/[0.02] border border-[#C5A059]/22 rounded-[2px]">
                    <span className="text-[10px] uppercase tracking-[0.26em] text-[#E3CDA4] font-semibold block mb-3">
                      Representative Mandates, Publications &amp; Highlights
                    </span>
                    <div className="text-xs sm:text-sm text-white/72 leading-[1.78] font-light whitespace-pre-line">
                      {achievements}
                    </div>
                  </div>
                )}
              </div>

              {/* Right 5 Cols: Structured Dossier Credentials */}
              <div className="lg:col-span-5">
                <div className="p-6 sm:p-7 bg-[#080808] border border-white/[0.08] rounded-[2px] flex flex-col gap-5">
                  <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold pb-3 border-b border-white/[0.07]">
                    Extended Dossier Particulars
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {managingPartner && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                          Managing Partner
                        </span>
                        <span className="text-xs text-white/90">{managingPartner}</span>
                      </div>
                    )}
                    {founderCeo && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                          Founder / Leadership
                        </span>
                        <span className="text-xs text-white/90">{founderCeo}</span>
                      </div>
                    )}
                    {yearsOfPractice && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                          Experience
                        </span>
                        <span className="text-xs text-white/90">
                          {yearsOfPractice}
                          {/year/i.test(yearsOfPractice) ? "" : " Years in Practice"}
                        </span>
                      </div>
                    )}
                    {(partnersCount || lawyersCount) && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                          Bench Strength
                        </span>
                        <span className="text-xs text-white/90">
                          {[
                            partnersCount ? `${partnersCount} Partners` : "",
                            lawyersCount ? `${lawyersCount} Lawyers` : "",
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </div>
                    )}
                    {productCategory && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                          Innovation Category
                        </span>
                        <span className="text-xs text-white/90">{productCategory}</span>
                      </div>
                    )}
                    {marketsServed && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                          Markets Served
                        </span>
                        <span className="text-xs text-white/90">{marketsServed}</span>
                      </div>
                    )}
                  </div>

                  {secondaryPractices && (
                    <div className="flex flex-col gap-1 pt-2 border-t border-white/[0.06]">
                      <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                        Additional Practice Areas
                      </span>
                      <span className="text-xs text-white/80 leading-relaxed font-light">
                        {secondaryPractices}
                      </span>
                    </div>
                  )}

                  {industries && (
                    <div className="flex flex-col gap-1 pt-2 border-t border-white/[0.06]">
                      <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                        Sector &amp; Industry Focus
                      </span>
                      <span className="text-xs text-white/80 leading-relaxed font-light">
                        {industries}
                      </span>
                    </div>
                  )}

                  {offices && (
                    <div className="flex flex-col gap-1 pt-2 border-t border-white/[0.06]">
                      <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                        Office Network
                      </span>
                      <span className="text-xs text-white/80 leading-relaxed font-light">
                        {offices}
                      </span>
                    </div>
                  )}

                  {memberships && (
                    <div className="flex flex-col gap-1 pt-2 border-t border-white/[0.06]">
                      <span className="text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                        Bar Admissions &amp; Professional Affiliations
                      </span>
                      <span className="text-xs text-white/80 leading-relaxed font-light">
                        {memberships}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 3 — EXPLORE WITHIN THE JURIS STANDARD™ (100% WORKING)
      ════════════════════════════════════════════════════════════════ */}
      <section className="w-full bg-[#040404] border-b border-white/[0.07] py-10 lg:py-12">
        <div className={containerClasses}>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-5">
            Explore Related Index Directories
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                Icon: Building2,
                title: `${stripTM(divisionClean)} Directory`,
                sub: "Browse full division",
                href: `${config.divisionBackHref}#directory`,
              },
              {
                Icon: Scale,
                title: primaryPractice || "Practice Peers",
                sub: "Filter by practice area",
                href: primaryPractice
                  ? `${config.divisionBackHref}?practice=${encodeURIComponent(primaryPractice)}#directory`
                  : `${config.divisionBackHref}#directory`,
              },
              {
                Icon: MapPin,
                title: record.location ? `${record.location} Registry` : "Regional Peers",
                sub: "Filter by jurisdiction",
                href: record.location
                  ? `${config.divisionBackHref}?location=${encodeURIComponent(record.location)}#directory`
                  : `${config.divisionBackHref}#directory`,
              },
              {
                Icon: Landmark,
                title: "All Six Divisions",
                sub: "The Juris Standard Index™",
                href: "/juris-index",
              },
            ].map(({ Icon, title, sub, href }) => (
              <Link
                key={title}
                href={href}
                className="flex items-center gap-4 p-4 lg:p-5 bg-white/[0.02] hover:bg-[#C5A059]/[0.06] border border-white/[0.07] hover:border-[#C5A059]/45 transition-all duration-300 rounded-[2px] group"
              >
                <div className="w-10 h-10 rounded-full bg-[#080808] border border-white/10 group-hover:border-[#C5A059]/50 flex items-center justify-center shrink-0 transition-colors">
                  <Icon className="w-4 h-4 text-[#C5A059]/80 group-hover:text-[#E3CDA4] transition-colors" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white/90 font-medium truncate group-hover:text-white">
                    {title}
                  </p>
                  <span className="text-[9.5px] text-[#C5A059]/75 uppercase tracking-[0.18em] font-medium inline-flex items-center gap-1 mt-0.5">
                    <span>{sub}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 4 — OFFICIAL VERIFICATION & OWNER-PROTECTED VAULT
      ════════════════════════════════════════════════════════════════ */}
      <section ref={vaultSectionRef} id="verification-vault" className="w-full bg-[#040404] py-12 lg:py-16">
        <div className={containerClasses}>
          <div
            className={`w-full bg-gradient-to-br from-[#090909] to-[#030303] border rounded-[3px] flex flex-col lg:flex-row shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden relative transition-all duration-500 ${
              verifyHighlight ? "border-emerald-400/70 shadow-[0_0_50px_rgba(52,211,153,0.18)]" : "border-[#C5A059]/28"
            }`}
          >
            <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C5A059]/65 to-transparent z-10" />

            {/* LEFT COLUMN: PUBLIC OFFICIAL VERIFICATION QR */}
            <div className="w-full lg:w-[27%] p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-white/[0.01] flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold block mb-6">
                  Official Verification
                </span>

                <div className="bg-white p-2.5 rounded-[3px] w-[112px] h-[112px] mb-6 shadow-xl flex items-center justify-center border border-[#C5A059]/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrTargetUrl)}`}
                    alt={`Verification QR for ${record.name}`}
                    className="w-full h-full"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 pt-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] uppercase tracking-[0.24em] text-white/40">
                    Registry Record ID
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyRecordId}
                    className="inline-flex items-center gap-2 text-xs font-mono text-white/95 hover:text-[#E3CDA4] w-fit cursor-pointer"
                  >
                    <span>{recognitionId}</span>
                    {copiedId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-white/40" />
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[9px] uppercase tracking-[0.24em] text-white/40">
                    Verification Standing
                  </span>
                  <span className="inline-flex items-center gap-2 text-[11px] text-emerald-400 font-semibold tracking-[0.18em] uppercase">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]" />
                    {isActive ? `Active · ${year} Index` : record.status}
                  </span>
                </div>
              </div>
            </div>

            {/* CENTER COLUMN: THE RECOGNITION VAULT™ (STRICT OWNER-ONLY LOCK) */}
            <div className="w-full lg:w-[46%] p-8 sm:p-10 lg:p-12 relative flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(197,160,89,0.08)_0%,transparent_75%)]">
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3">
                {vaultAccess.status === "authorized" ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
                )}
                <span className="text-[11px] uppercase tracking-[0.34em] text-[#E3CDA4] font-semibold">
                  The Recognition Vault™
                </span>
                {vaultAccess.status === "authorized" && vaultAccess.mode === "admin" && (
                  <span className="px-2 py-0.5 rounded-[2px] bg-amber-500/15 border border-amber-400/35 text-[9px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                    Admin Preview
                  </span>
                )}
              </div>

              {vaultAccess.status === "loading" ? (
                <div className="py-10 flex flex-col items-center gap-3">
                  <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
                  <span className="text-[10px] uppercase tracking-[0.22em] text-white/45">
                    Checking Vault Authorization...
                  </span>
                </div>
              ) : vaultAccess.status === "authorized" ? (
                /* ── UNLOCKED FOR VERIFIED OWNER (OR SITE ADMIN) ── */
                <>
                  <p className="text-xs text-white/60 text-center max-w-md mb-7 font-light">
                    {vaultAccess.mode === "admin" ? (
                      <>
                        Unlocked for Administrator preview (<span className="text-[#E3CDA4]">{vaultAccess.email}</span>). Public visitors and other firms cannot access these assets.
                      </>
                    ) : (
                      <>
                        Verified honouree session active (<span className="text-[#E3CDA4]">{vaultAccess.email}</span>). Your official recognition assets are unlocked below.
                      </>
                    )}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
                    <Link
                      href={`${profilePath}/certificate`}
                      className="flex flex-col items-center text-center gap-3.5 py-7 px-5 bg-[#050505] border border-[#C5A059]/35 rounded-[2px] hover:-translate-y-0.5 hover:shadow-[0_16px_35px_rgba(197,160,89,0.16)] hover:border-[#E3CDA4] hover:bg-[#0b0906] transition-all duration-300 group"
                    >
                      <Award className="w-7 h-7 text-[#C5A059] group-hover:text-[#E3CDA4] transition-colors" strokeWidth={1.3} />
                      <div className="flex flex-col gap-1 items-center">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                          Official Certificate
                        </span>
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#C5A059]/80">
                          View &amp; Download PDF
                        </span>
                      </div>
                    </Link>

                    <Link
                      href={`${profilePath}/share`}
                      className="flex flex-col items-center text-center gap-3.5 py-7 px-5 bg-[#050505] border border-[#C5A059]/35 rounded-[2px] hover:-translate-y-0.5 hover:shadow-[0_16px_35px_rgba(197,160,89,0.16)] hover:border-[#E3CDA4] hover:bg-[#0b0906] transition-all duration-300 group"
                    >
                      <Sparkles className="w-7 h-7 text-[#C5A059] group-hover:text-[#E3CDA4] transition-colors" strokeWidth={1.3} />
                      <div className="flex flex-col gap-1 items-center">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                          Recognition Share Card
                        </span>
                        <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#C5A059]/80">
                          Create &amp; Export PNG
                        </span>
                      </div>
                    </Link>
                  </div>
                </>
              ) : (
                /* ── LOCKED FOR PUBLIC & NON-OWNER ACCOUNTS ── */
                <div className="w-full flex flex-col items-center">
                  <p className="text-xs text-white/60 text-center max-w-md mb-6 leading-relaxed font-light">
                    {vaultAccess.status === "unauthenticated" ? (
                      <>
                        Official downloadable <strong className="text-[#E3CDA4] font-medium">Certificates</strong> and{" "}
                        <strong className="text-[#E3CDA4] font-medium">Share Cards</strong> are exclusively restricted to the authorised account registered to{" "}
                        <strong className="text-white font-medium">{record.name}</strong>.
                      </>
                    ) : (
                      <>
                        Signed in as <span className="text-[#E3CDA4]">{vaultAccess.email}</span>. Downloadable credentials for{" "}
                        <strong className="text-white font-medium">{record.name}</strong> are restricted exclusively to its verified record holder.
                      </>
                    )}
                  </p>

                  {/* Locked Asset Preview Tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-6">
                    {[
                      { Icon: Award, title: "Official Certificate", sub: "Protected Honouree PDF" },
                      { Icon: FileText, title: "Recognition Share Card", sub: "Protected Social Suite" },
                    ].map(({ Icon, title, sub }) => (
                      <div
                        key={title}
                        className="relative flex flex-col items-center text-center gap-3 py-6 px-4 bg-[#050505]/80 border border-white/[0.08] rounded-[2px] opacity-80 select-none"
                      >
                        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/30 text-[8.5px] uppercase tracking-[0.18em] text-[#E3CDA4]">
                          <Lock className="w-2.5 h-2.5" />
                          Locked
                        </span>
                        <Icon className="w-6 h-6 text-[#C5A059]/45" strokeWidth={1.3} />
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/70">
                            {title}
                          </span>
                          <span className="text-[9px] uppercase tracking-[0.18em] text-white/35">
                            {sub}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {vaultAccess.status === "unauthenticated" ? (
                    <Link
                      href={`/login?redirect=${encodeURIComponent(profilePath + "#verification-vault")}`}
                      className="jf-btn-primary inline-flex items-center justify-center gap-2.5 px-6 py-3 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Sign In as Authorised Holder</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSwitchAccount}
                      className="jf-btn-outline inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] rounded-[2px] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Switch to Authorised Account</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: CITE THIS RECORD (WORKING 1-CLICK COPY) */}
            <div className="w-full lg:w-[27%] p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-white/[0.07] bg-white/[0.01] flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold block mb-6">
                  Cite This Record
                </span>

                <div className="flex gap-3 items-start">
                  <span className="text-3xl text-[#C5A059]/40 leading-none select-none font-serif">
                    &ldquo;
                  </span>
                  <p className="font-[family-name:var(--font-editorial-serif)] italic text-sm sm:text-[15px] text-white/75 leading-[1.7]">
                    {citationText}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyCitation}
                className={`flex items-center justify-center gap-2.5 w-full py-3.5 px-4 mt-7 border text-[10px] font-semibold uppercase tracking-[0.22em] transition-all rounded-[2px] cursor-pointer ${
                  copiedCitation
                    ? "bg-emerald-500/10 border-emerald-400/50 text-emerald-300"
                    : "bg-white/[0.03] border-white/12 text-white/80 hover:bg-[#C5A059]/12 hover:text-[#E3CDA4] hover:border-[#C5A059]/50"
                }`}
              >
                {copiedCitation ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Citation Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Copy Official Citation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
