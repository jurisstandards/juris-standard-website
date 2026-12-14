"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  ArrowLeft, Download, Briefcase, AtSign, Camera, Phone, 
  Search, Loader2, Link as LinkIcon, Check, ShieldCheck, Sparkles, Share2 
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { RecordVaultGate } from "@/components/recognition/RecordVaultGate";

function getDivisionProfileHref(division: string, id: string) {
  const lower = (division || "").toLowerCase();
  if (lower.startsWith("law firm")) return `/juris-index/law-firms/${id}`;
  if (lower.includes("innovation")) return `/juris-index/legal-innovation/${id}`;
  if (lower.includes("litigation")) return `/juris-index/professionals/litigation-masters/${id}`;
  if (lower.includes("women")) return `/juris-index/professionals/women-leaders/${id}`;
  if (lower.includes("future")) return `/juris-index/professionals/future-leaders/${id}`;
  return `/juris-index/professionals/corporate-elite/${id}`;
}

const FORMATS = [
  { id: 'linkedin', label: 'LinkedIn Post', resolution: '1200 × 628', width: 1200, height: 628, aspect: '1200/628', icon: Briefcase },
  { id: 'twitter', label: 'X (Twitter) Post', resolution: '1200 × 628', width: 1200, height: 628, aspect: '1200/628', icon: AtSign },
  { id: 'ig_post', label: 'Instagram Post', resolution: '1080 × 1080', width: 1080, height: 1080, aspect: '1/1', icon: Camera },
  { id: 'ig_story', label: 'Instagram Story', resolution: '1080 × 1920', width: 1080, height: 1920, aspect: '9/16', icon: Camera },
  { id: 'whatsapp', label: 'WhatsApp / Portrait', resolution: '1080 × 1350', width: 1080, height: 1350, aspect: '4/5', icon: Phone },
];

const getTrophyImage = (division: string) => {
  if (!division) return "/images/trophy_law_firm.jpg";
  const lower = division.toLowerCase();
  if (lower.includes("corporate")) return "/images/trophy_corporate_elite.jpg";
  if (lower.includes("litigation")) return "/images/trophy_litigation_master.jpg";
  if (lower.includes("women")) return "/images/trophy_women_leaders.jpg";
  if (lower.includes("future")) return "/images/trophy_future_leaders.jpg";
  if (lower.includes("innovation")) return "/images/trophy_legal_innovators.jpg";
  return "/images/trophy_law_firm.jpg";
};

const loadImage = (src: string): Promise<HTMLImageElement | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
};

export function RecognitionShareCardStudio({ defaultDivision = "Law Firm Excellence™" }: { defaultDivision?: string }) {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFormat, setSelectedFormat] = useState('linkedin');
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await supabase
          .from("juris_records")
          .select("*")
          .eq("id", id)
          .single();

        if (data) {
          const div = data.division || defaultDivision;
          setRecord({
            id: data.id,
            name: data.name,
            division: div,
            category: data.category || "Principal Record",
            year: data.year || new Date().getFullYear().toString(),
            location: data.location || "",
            jurisdiction: data.jurisdiction || "India",
            firmName: data.firmInfo?.firm_name || data.firmInfo?.size || "",
            designation: data.firmInfo?.designation || "",
            recognitionId: data.recognitionId || `JS-${div.replace(/[^A-Z]/g, '') || 'IDX'}-${data.year || '2027'}-001`,
          });
        }
      } catch (e) {
        console.error("Failed to fetch record", e);
      }
      setLoading(false);
    };
    fetchData();
  }, [id, defaultDivision]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#C5A059] animate-spin" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center font-sans">
        <h1 className="text-2xl font-serif text-[#C5A059] mb-4">Record Not Found</h1>
        <button onClick={() => router.back()} className="text-sm text-white/50 hover:text-white">Return to Vault</button>
      </div>
    );
  }

  const activeFormatObj = FORMATS.find(f => f.id === selectedFormat) || FORMATS[0];
  const trophySrc = getTrophyImage(record.division);
  const isLandscape = activeFormatObj.id === 'linkedin' || activeFormatObj.id === 'twitter';
  const isStory = activeFormatObj.id === 'ig_story';
  const locationText = [record.location, record.jurisdiction].filter(Boolean).join(", ");

  const handleCopyLink = async () => {
    try {
      const shareUrl = window.location.href.replace(/\/share$/, '');
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadImage = async () => {
    setDownloading(true);
    try {
      const W = activeFormatObj.width;
      const H = activeFormatObj.height;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Rich obsidian background
      ctx.fillStyle = "#040404";
      ctx.fillRect(0, 0, W, H);

      // Radial bronze-gold ambient spotlight
      const grad = ctx.createRadialGradient(
        isLandscape ? W * 0.65 : W * 0.5,
        isLandscape ? H * 0.5 : H * 0.36,
        10,
        isLandscape ? W * 0.65 : W * 0.5,
        isLandscape ? H * 0.5 : H * 0.36,
        Math.max(W, H) * 0.55
      );
      grad.addColorStop(0, "rgba(197, 160, 89, 0.20)");
      grad.addColorStop(0.5, "rgba(197, 160, 89, 0.05)");
      grad.addColorStop(1, "rgba(4, 4, 4, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 2. Architectural Double Frame
      const pad = Math.round(Math.min(W, H) * 0.042);
      ctx.strokeStyle = "rgba(197, 160, 89, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

      const innerPad = pad + 8;
      ctx.strokeStyle = "rgba(197, 160, 89, 0.18)";
      ctx.lineWidth = 1;
      ctx.strokeRect(innerPad, innerPad, W - innerPad * 2, H - innerPad * 2);

      // Corner accents
      const cLen = 22;
      ctx.strokeStyle = "#C5A059";
      ctx.lineWidth = 3;
      const corners = [
        [pad, pad, 1, 1],
        [W - pad, pad, -1, 1],
        [pad, H - pad, 1, -1],
        [W - pad, H - pad, -1, -1],
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * cLen);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * cLen, cy);
        ctx.stroke();
      });

      const [trophyImg, sealImg] = await Promise.all([
        loadImage(trophySrc),
        loadImage("/logo/seal main.png"),
      ]);

      if (isLandscape) {
        // LANDSCAPE (1200x628): Left editorial column, Right 3D trophy showcase
        const leftX = innerPad + 48;

        // Top header row
        if (sealImg) {
          ctx.drawImage(sealImg, leftX, innerPad + 34, 46, 46);
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 15px Georgia, serif";
        ctx.fillText("THE JURIS STANDARD™", leftX + (sealImg ? 60 : 0), innerPad + 54);
        ctx.fillStyle = "rgba(197, 160, 89, 0.75)";
        ctx.font = "500 9px Arial, sans-serif";
        ctx.fillText("GLOBAL LEGAL INDEX  ·  OFFICIAL RECORD", leftX + (sealImg ? 60 : 0), innerPad + 72);

        // Verified pill top-right
        const badgeText = `RECOGNISED · ${record.year}`;
        ctx.font = "bold 11px Arial, sans-serif";
        const bw = ctx.measureText(badgeText).width + 32;
        ctx.fillStyle = "rgba(197, 160, 89, 0.12)";
        ctx.strokeStyle = "rgba(197, 160, 89, 0.45)";
        ctx.lineWidth = 1;
        ctx.fillRect(W - innerPad - 48 - bw, innerPad + 38, bw, 32);
        ctx.strokeRect(W - innerPad - 48 - bw, innerPad + 38, bw, 32);
        ctx.fillStyle = "#E3CDA4";
        ctx.fillText(badgeText, W - innerPad - 48 - bw + 16, innerPad + 58);

        // Division label
        ctx.fillStyle = "#C5A059";
        ctx.font = "bold 13px Arial, sans-serif";
        ctx.fillText(record.division.toUpperCase(), leftX, H * 0.40);

        // Honoree Name (auto-scaled)
        const maxTextW = W * 0.52;
        let nameFont = 48;
        ctx.font = `600 ${nameFont}px Georgia, serif`;
        while (ctx.measureText(record.name).width > maxTextW && nameFont > 26) {
          nameFont -= 2;
          ctx.font = `600 ${nameFont}px Georgia, serif`;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(record.name, leftX, H * 0.51);

        // Gold divider bar
        ctx.fillStyle = "#C5A059";
        ctx.fillRect(leftX, H * 0.56, 72, 2);

        // Subtitle / Category & Location
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        ctx.font = "italic 18px Georgia, serif";
        const subLine = [record.category, locationText].filter(Boolean).join("  ·  ");
        ctx.fillText(subLine, leftX, H * 0.63);

        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.font = "12px Arial, sans-serif";
        ctx.fillText("Recognised for enduring professional excellence & legal capability.", leftX, H * 0.69);

        // Trophy on the right
        if (trophyImg) {
          const tSize = 330;
          const tx = W - innerPad - tSize - 45;
          const ty = (H - tSize) / 2 + 8;
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.drawImage(trophyImg, tx, ty, tSize, tSize);
          ctx.restore();
        }

        // Bottom Footer Bar
        const footY = H - innerPad - 34;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftX, footY - 24);
        ctx.lineTo(W - innerPad - 48, footY - 24);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.font = "bold 10px Arial, sans-serif";
        ctx.fillText(`RECORD ID: ${record.recognitionId}`, leftX, footY);

        ctx.fillStyle = "#C5A059";
        ctx.textAlign = "right";
        ctx.fillText("VERIFY AT JURISSTANDARD.COM", W - innerPad - 48, footY);
        ctx.textAlign = "left";
      } else {
        // SQUARE / PORTRAIT / STORY: Centered monument layout
        const centerX = W / 2;
        ctx.textAlign = "center";

        const topY = innerPad + (isStory ? 95 : 55);
        ctx.fillStyle = "#C5A059";
        ctx.font = `bold ${isStory ? 14 : 12}px Arial, sans-serif`;
        ctx.fillText(`OFFICIAL RECOGNITION  ·  ${record.year}`, centerX, topY);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `600 ${isStory ? 26 : 22}px Georgia, serif`;
        ctx.fillText("THE JURIS STANDARD™", centerX, topY + (isStory ? 40 : 32));

        // Trophy in upper-middle
        if (trophyImg) {
          const tSize = isStory ? 480 : 360;
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.drawImage(trophyImg, centerX - tSize / 2, topY + (isStory ? 90 : 55), tSize, tSize);
          ctx.restore();
        }

        const textStartY = isStory ? H * 0.60 : H * 0.61;
        ctx.fillStyle = "#C5A059";
        ctx.font = `bold ${isStory ? 18 : 15}px Arial, sans-serif`;
        ctx.fillText(record.division.toUpperCase(), centerX, textStartY);

        // Name
        const maxW = W - innerPad * 2 - 90;
        let nameSize = isStory ? 64 : 52;
        ctx.font = `600 ${nameSize}px Georgia, serif`;
        while (ctx.measureText(record.name).width > maxW && nameSize > 28) {
          nameSize -= 2;
          ctx.font = `600 ${nameSize}px Georgia, serif`;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(record.name, centerX, textStartY + (isStory ? 75 : 62));

        // Divider
        ctx.fillStyle = "#C5A059";
        ctx.fillRect(centerX - 45, textStartY + (isStory ? 105 : 86), 90, 2);

        // Subtitle
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        ctx.font = `italic ${isStory ? 24 : 20}px Georgia, serif`;
        const subLine = [record.category, locationText].filter(Boolean).join("  ·  ");
        ctx.fillText(subLine, centerX, textStartY + (isStory ? 150 : 122));

        // Footer
        const footY = H - innerPad - (isStory ? 55 : 38);
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.font = `bold ${isStory ? 13 : 11}px Arial, sans-serif`;
        ctx.fillText(`RECORD ID: ${record.recognitionId}   ·   JURISSTANDARD.COM`, centerX, footY);
        ctx.textAlign = "left";
      }

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `Juris_Standard_${record.name.replace(/\s+/g, "_")}_${activeFormatObj.id}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to export share card:", err);
    } finally {
      setDownloading(false);
    }
  };

  const backHref = getDivisionProfileHref(record.division, record.id);

  return (
    <RecordVaultGate
      recordId={record.id}
      recordName={record.name}
      assetLabel="Recognition Share Card Studio"
      backHref={backHref}
    >
      {({ mode }) => (
    <main className="min-h-screen bg-[#060606] font-sans flex flex-col text-white overflow-hidden">
      
      {/* Top Studio Header */}
      <div className="flex items-center justify-between px-6 lg:px-8 py-4 border-b border-white/[0.07] bg-[#040404] z-50 shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => router.push(backHref)}
            className="group flex items-center gap-2.5 text-[0.6rem] uppercase tracking-[0.22em] text-[#C5A059] hover:text-[#E3CDA4] transition-colors bg-[#C5A059]/[0.06] hover:bg-[#C5A059]/[0.12] border border-[#C5A059]/25 px-3.5 py-2 rounded-[2px] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Back to Record
          </button>
          <div className="hidden sm:flex flex-col">
            <h1 className="font-serif text-xs text-white tracking-[0.22em] uppercase">The Juris Standard™</h1>
            <span className="text-[0.42rem] text-white/40 tracking-[0.22em] uppercase mt-0.5">Official Recognition Studio</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {mode === "admin" && (
            <span className="inline-flex items-center gap-1.5 text-[0.52rem] text-amber-300 tracking-[0.2em] uppercase bg-amber-500/10 border border-amber-400/35 px-3 py-1.5 rounded-full">
              Admin Vault Preview
            </span>
          )}
          <span className="hidden md:inline-flex items-center gap-2 text-[0.55rem] text-[#C5A059]/80 tracking-[0.2em] uppercase bg-[#C5A059]/[0.06] border border-[#C5A059]/20 px-3 py-1.5 rounded-full">
            <Sparkles className="w-3 h-3" /> Verified Honouree Asset
          </span>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row w-full h-[calc(100vh-65px)] overflow-hidden">
        
        {/* LEFT SIDEBAR: Asset Overview */}
        <div className="w-full lg:w-[270px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.06] flex flex-col justify-between p-6 lg:p-7 bg-[#040404]">
          <div>
            <div className="inline-flex items-center gap-2 text-[0.5rem] tracking-[0.3em] uppercase text-[#C5A059] font-semibold mb-2">
              <span className="w-4 h-[1px] bg-[#C5A059]" /> Recognition Vault™
            </div>
            <h2 className="font-serif text-2xl text-white tracking-wide leading-snug mb-6">
              Official Share<br />Card Suite
            </h2>

            <div className="space-y-4 p-4 rounded-[3px] bg-white/[0.02] border border-white/[0.06]">
              <div>
                <span className="text-[0.48rem] uppercase tracking-[0.22em] text-white/35 block mb-1">Honoree</span>
                <span className="text-xs text-white/90 font-medium block truncate">{record.name}</span>
              </div>
              <div>
                <span className="text-[0.48rem] uppercase tracking-[0.22em] text-white/35 block mb-1">Division</span>
                <span className="text-xs text-[#C5A059] font-medium block truncate">{record.division}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                <div>
                  <span className="text-[0.45rem] uppercase tracking-[0.2em] text-white/35 block">Record ID</span>
                  <span className="text-[0.65rem] font-mono text-white/75">{record.recognitionId}</span>
                </div>
                <span className="text-[0.5rem] uppercase tracking-widest px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-[2px]">
                  Verified
                </span>
              </div>
            </div>
          </div>

          <p className="hidden lg:block text-[0.68rem] text-white/40 leading-relaxed font-light border-t border-white/[0.06] pt-5">
            Each recognition card is formatted to institutional proportions and carries your unique verification ID for sharing across professional networks.
          </p>
        </div>

        {/* CENTER: Live Luxury Card Preview */}
        <div className="flex-1 bg-[#080808] relative flex flex-col items-center justify-center p-5 lg:p-10 overflow-y-auto">
          {/* Ambient radial stage lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(197,160,89,0.09)_0%,transparent_65%)] pointer-events-none" />

          {/* Format indicator pill above card */}
          <div className="relative z-10 flex items-center gap-3 mb-4 text-[0.55rem] tracking-[0.25em] uppercase text-white/45">
            <span>{activeFormatObj.label}</span>
            <span className="text-[#C5A059]">•</span>
            <span className="text-[#C5A059]/80">{activeFormatObj.resolution} PX</span>
          </div>

          {/* THE LUXURY SHARE CARD */}
          <div 
            id="share-card-preview"
            className="relative bg-[#040404] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_50px_rgba(197,160,89,0.08)] transition-all duration-500 select-none"
            style={{ 
              aspectRatio: activeFormatObj.aspect, 
              width: '100%', 
              maxWidth: isStory ? '350px' : activeFormatObj.id === 'ig_post' ? '500px' : activeFormatObj.id === 'whatsapp' ? '430px' : '820px',
              maxHeight: 'calc(100vh - 175px)'
            }}
          >
            {/* Ambient Spotlights inside the Card */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isLandscape
                  ? 'radial-gradient(circle at 73% 48%, rgba(197,160,89,0.22) 0%, rgba(197,160,89,0.05) 38%, transparent 70%)'
                  : 'radial-gradient(circle at 50% 34%, rgba(197,160,89,0.22) 0%, rgba(197,160,89,0.05) 40%, transparent 72%)'
              }}
            />
            {/* Subtle architectural micro-grid */}
            <div 
              className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage: 'linear-gradient(#C5A059 1px, transparent 1px), linear-gradient(90deg, #C5A059 1px, transparent 1px)',
                backgroundSize: '48px 48px'
              }}
            />

            {/* Outer Bronze-Gold Frame */}
            <div className="absolute inset-3 sm:inset-4 border border-[#C5A059]/55 pointer-events-none">
              {/* Inner Hairline Frame */}
              <div className="absolute inset-1.5 border border-[#C5A059]/20" />
              {/* 4 Corner Ornaments */}
              <span className="absolute -top-[1px] -left-[1px] w-3.5 h-3.5 border-t-2 border-l-2 border-[#E3CDA4]" />
              <span className="absolute -top-[1px] -right-[1px] w-3.5 h-3.5 border-t-2 border-r-2 border-[#E3CDA4]" />
              <span className="absolute -bottom-[1px] -left-[1px] w-3.5 h-3.5 border-b-2 border-l-2 border-[#E3CDA4]" />
              <span className="absolute -bottom-[1px] -right-[1px] w-3.5 h-3.5 border-b-2 border-r-2 border-[#E3CDA4]" />
            </div>

            {isLandscape ? (
              /* ── LANDSCAPE LAYOUT (LinkedIn / X) — Editorial Split ── */
              <div className="relative z-10 w-full h-full flex flex-col justify-between p-7 sm:p-10 lg:p-11">
                
                {/* Top Header Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src="/logo/seal main.png" alt="Seal" className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow-[0_2px_10px_rgba(197,160,89,0.4)]" />
                    <div className="text-left">
                      <p className="font-serif text-[0.65rem] sm:text-xs tracking-[0.25em] uppercase text-white font-semibold">
                        The Juris Standard™
                      </p>
                      <p className="text-[0.42rem] sm:text-[0.46rem] tracking-[0.26em] uppercase text-[#C5A059]/80 mt-0.5">
                        Global Legal Index · Official Record
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C5A059]/12 border border-[#C5A059]/45 rounded-[2px]">
                    <ShieldCheck className="w-3 h-3 text-[#C5A059]" />
                    <span className="text-[0.48rem] sm:text-[0.52rem] tracking-[0.25em] uppercase text-[#E3CDA4] font-bold">
                      Recognised · {record.year}
                    </span>
                  </div>
                </div>

                {/* Center Split: Left Info + Right 3D Trophy */}
                <div className="flex-1 flex items-center justify-between gap-6 my-2">
                  <div className="flex-1 text-left max-w-[60%] pr-2">
                    <div className="inline-flex items-center gap-2.5 mb-2.5">
                      <span className="w-6 h-[1px] bg-[#C5A059]" />
                      <span className="text-[0.55rem] sm:text-[0.62rem] uppercase tracking-[0.32em] text-[#C5A059] font-semibold">
                        {record.division}
                      </span>
                    </div>

                    <h1 className="font-serif text-2xl sm:text-3xl lg:text-[2.35rem] text-white tracking-wide leading-[1.12] mb-3 drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
                      {record.name}
                    </h1>

                    <div className="w-12 h-[1.5px] bg-gradient-to-r from-[#C5A059] to-transparent mb-3" />

                    <p className="font-serif italic text-xs sm:text-sm text-[#E3CDA4]/90 mb-1.5">
                      {[record.category, locationText].filter(Boolean).join("  ·  ")}
                    </p>
                    <p className="text-[0.55rem] sm:text-[0.62rem] text-white/45 font-light leading-relaxed max-w-md hidden sm:block">
                      Recognised for enduring professional excellence, institutional capability, and distinguished standing in the legal profession.
                    </p>
                  </div>

                  {/* Right Trophy Pedestal */}
                  <div className="relative flex items-center justify-center w-[36%] h-full shrink-0">
                    <div className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-[#C5A059]/20 bg-[#C5A059]/[0.03]" />
                    <div className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-dashed border-[#C5A059]/12" />
                    <img 
                      src={trophySrc} 
                      alt="Trophy" 
                      className="w-36 h-36 sm:w-48 sm:h-48 lg:w-56 lg:h-56 object-contain mix-blend-screen filter drop-shadow-[0_10px_35px_rgba(197,160,89,0.35)] relative z-10"
                    />
                  </div>
                </div>

                {/* Bottom Verification Footer */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[0.45rem] sm:text-[0.5rem] tracking-[0.24em] uppercase">
                  <div className="flex items-center gap-4 text-white/55">
                    <span>RECORD ID: <strong className="text-white/90 font-mono">{record.recognitionId}</strong></span>
                    <span className="hidden md:inline text-white/20">|</span>
                    <span className="hidden md:inline text-emerald-400/90">● STATUS: ACTIVE & VERIFIED</span>
                  </div>
                  <span className="text-[#C5A059] font-semibold">
                    JURISSTANDARD.COM
                  </span>
                </div>

              </div>
            ) : (
              /* ── VERTICAL / SQUARE LAYOUT (Instagram / Story / WhatsApp) ── */
              <div className="relative z-10 w-full h-full flex flex-col justify-between items-center text-center p-7 sm:p-9">
                
                {/* Top Crest */}
                <div className="flex flex-col items-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C5A059]/12 border border-[#C5A059]/40 rounded-[2px] mb-2.5">
                    <ShieldCheck className="w-3 h-3 text-[#C5A059]" />
                    <span className="text-[0.46rem] tracking-[0.26em] uppercase text-[#E3CDA4] font-bold">
                      Official Recognition · {record.year}
                    </span>
                  </div>
                  <p className="font-serif text-xs sm:text-sm tracking-[0.28em] uppercase text-white font-semibold">
                    The Juris Standard™
                  </p>
                </div>

                {/* Center Trophy Halo */}
                <div className="relative flex items-center justify-center my-1">
                  <div className={cn(
                    "absolute rounded-full border border-[#C5A059]/25 bg-[#C5A059]/[0.03]",
                    isStory ? "w-40 h-40" : "w-36 h-36 sm:w-44 sm:h-44"
                  )} />
                  <img 
                    src={trophySrc} 
                    alt="Trophy" 
                    className={cn(
                      "object-contain mix-blend-screen filter drop-shadow-[0_10px_35px_rgba(197,160,89,0.4)] relative z-10",
                      isStory ? "w-40 h-40" : "w-36 h-36 sm:w-44 sm:h-44"
                    )}
                  />
                </div>

                {/* Honoree Typography */}
                <div className="flex flex-col items-center max-w-[92%]">
                  <span className="text-[0.52rem] sm:text-[0.58rem] uppercase tracking-[0.34em] text-[#C5A059] font-semibold mb-1.5">
                    {record.division}
                  </span>
                  <h1 className={cn(
                    "font-serif text-white tracking-wide leading-[1.12] mb-2.5",
                    isStory ? "text-xl sm:text-2xl" : "text-xl sm:text-3xl"
                  )}>
                    {record.name}
                  </h1>
                  <div className="w-12 h-[1.5px] bg-gradient-to-r from-transparent via-[#C5A059] to-transparent mb-2.5" />
                  <p className="font-serif italic text-[0.7rem] sm:text-xs text-[#E3CDA4]/85">
                    {[record.category, locationText].filter(Boolean).join("  ·  ")}
                  </p>
                </div>

                {/* Bottom Verification Strip */}
                <div className="w-full pt-2.5 border-t border-white/10 flex items-center justify-between text-[0.42rem] sm:text-[0.46rem] tracking-[0.2em] uppercase text-white/55">
                  <span>ID: <strong className="text-white/85 font-mono">{record.recognitionId}</strong></span>
                  <span className="text-[#C5A059] font-semibold">JURISSTANDARD.COM</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR: Format Selector & Export Actions */}
        <div className="w-full lg:w-[310px] shrink-0 bg-[#040404] border-t lg:border-t-0 lg:border-l border-white/[0.06] flex flex-col justify-between p-6 lg:p-7 overflow-y-auto">
          <div>
            <h3 className="text-[0.55rem] uppercase tracking-[0.25em] text-[#C5A059] font-bold mb-4">
              Select Platform Format
            </h3>
            <div className="flex flex-col gap-2">
              {FORMATS.map(fmt => {
                const active = selectedFormat === fmt.id;
                return (
                  <button 
                    key={fmt.id}
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={cn(
                      "flex items-center gap-3.5 p-3.5 border rounded-[2px] transition-all duration-200 text-left cursor-pointer",
                      active 
                        ? "border-[#C5A059]/60 bg-gradient-to-r from-[#C5A059]/12 to-transparent shadow-[0_0_20px_rgba(197,160,89,0.08)]" 
                        : "border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/15"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-[2px] flex items-center justify-center border transition-colors shrink-0",
                      active ? "bg-[#C5A059]/15 border-[#C5A059]/40 text-[#C5A059]" : "bg-white/[0.03] border-white/10 text-white/40"
                    )}>
                      <fmt.icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        "text-xs font-medium mb-0.5 truncate",
                        active ? "text-white" : "text-white/65"
                      )}>{fmt.label}</div>
                      <div className="text-[0.52rem] text-white/35 tracking-[0.18em] uppercase">{fmt.resolution} PX</div>
                    </div>
                    {active && <div className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.06] flex flex-col gap-2.5 mt-6">
            <button 
              onClick={handleDownloadImage}
              disabled={downloading}
              className="jf-btn-primary w-full flex items-center justify-center gap-2.5 py-3.5 text-[0.62rem] font-bold uppercase tracking-[0.22em] rounded-[2px]"
            >
              {downloading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Rendering PNG...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" /> Download High-Res PNG
                </>
              )}
            </button>

            <button 
              onClick={handleCopyLink}
              className="jf-btn-outline w-full flex items-center justify-center gap-2.5 py-3.5 text-[0.62rem] font-semibold uppercase tracking-[0.22em] rounded-[2px]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Record Link Copied
                </>
              ) : (
                <>
                  <LinkIcon className="w-3.5 h-3.5" /> Copy Record Link
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </main>
      )}
    </RecordVaultGate>
  );
}
