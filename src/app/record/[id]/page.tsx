import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

function getRecordPath(r: { id: string; type?: string; division?: string }): string {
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

export default async function RecordLookupRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decoded = decodeURIComponent(id || "").trim();

  if (decoded) {
    const { data: byRecId } = await supabase
      .from("juris_records")
      .select("id, type, division")
      .ilike("recognitionId", decoded)
      .maybeSingle();

    if (byRecId) {
      redirect(getRecordPath(byRecId));
    }

    const { data: bySlug } = await supabase
      .from("juris_records")
      .select("id, type, division")
      .eq("id", decoded)
      .maybeSingle();

    if (bySlug) {
      redirect(getRecordPath(bySlug));
    }
  }

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] font-sans flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="w-14 h-14 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 flex items-center justify-center mb-6">
          <ShieldCheck className="w-6 h-6 text-[#E3CDA4]" />
        </div>
        <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold mb-2">
          Official Registry Verification
        </span>
        <h1 className="font-[family-name:var(--font-display-serif)] text-2xl md:text-3xl text-white uppercase tracking-wider mb-3">
          Record Reference Not Found
        </h1>
        <p className="text-xs sm:text-sm text-white/55 max-w-md mb-8 leading-relaxed">
          No active Juris Standard™ record matched <strong className="font-mono text-[#E3CDA4]">{decoded}</strong>. Explore the live Index below to verify recognised firms and counsel.
        </p>
        <Link
          href="/juris-index"
          className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
        >
          <span>Explore The Juris Standard Index™</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <Footer />
    </main>
  );
}
