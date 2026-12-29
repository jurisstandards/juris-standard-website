"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  buildFormalInvitationText,
  DIRECT_DIVISION_APPLY_LINKS,
  DirectDivisionApplyMeta,
} from "@/lib/directApplyLinks";
import {
  ArrowRight,
  Check,
  Copy,
  Landmark,
  Share2,
  ShieldCheck,
} from "lucide-react";

export default function DirectApplyDirectoryPage() {
  const container =
    "w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const copyLink = async (
    meta: DirectDivisionApplyMeta,
    withMessage: boolean
  ) => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://jurisstandard.com";
    const text = withMessage
      ? buildFormalInvitationText(meta, origin)
      : `${origin}${meta.applyPath}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSlug(`${meta.slug}-${withMessage ? "msg" : "url"}`);
      setTimeout(() => setCopiedSlug(null), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 flex flex-col overflow-x-clip font-sans">
      <Navbar />

      <section className="flex-grow pt-28 md:pt-32 pb-20 bg-[#030303]">
        <div className={container}>
          <div className="max-w-3xl mb-10">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4] mb-4">
              <Landmark className="w-3.5 h-3.5 text-[#C5A059]" />
              Direct Division Portals · 2027 Edition
            </span>
            <h1 className="font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl text-[#FFFFF0] uppercase tracking-[0.05em] leading-tight mb-3">
              Direct{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
                Application Links
              </span>
            </h1>
            <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg text-[#E3CDA4]/85">
              Select any division below to open its dedicated application form directly—or copy its direct link to forward to candidates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DIRECT_DIVISION_APPLY_LINKS.map((item) => {
              const urlCopied = copiedSlug === `${item.slug}-url`;
              const msgCopied = copiedSlug === `${item.slug}-msg`;
              return (
                <div
                  key={item.slug}
                  className="p-6 rounded-[2px] bg-gradient-to-b from-[#0e0c08] to-[#060606] border border-[#C5A059]/30 hover:border-[#C5A059]/60 transition-all flex flex-col justify-between shadow-[0_20px_55px_rgba(0,0,0,0.85)]"
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.07]">
                      <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
                        Division {item.num}
                      </span>
                      <span className="text-[9.5px] font-mono text-white/45">
                        {item.applyPath}
                      </span>
                    </div>

                    <h2 className="font-serif text-xl text-white mb-1.5">
                      {item.title}
                    </h2>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E3CDA4]/80 mb-3">
                      {item.applicantKind}
                    </span>
                    <p className="text-xs text-white/65 font-light leading-relaxed mb-6">
                      {item.tagline}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                    <Link
                      href={item.applyPath}
                      className="jf-btn-primary w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
                    >
                      <span>Open Direct Form</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => copyLink(item, false)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/12 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.16em] text-white/75 hover:text-[#E3CDA4] transition-colors cursor-pointer"
                      >
                        {urlCopied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied Link</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-[#C5A059]" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyLink(item, true)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[2px] bg-white/[0.03] hover:bg-[#C5A059]/15 border border-white/12 hover:border-[#C5A059]/45 text-[9.5px] uppercase tracking-[0.16em] text-white/75 hover:text-[#E3CDA4] transition-colors cursor-pointer"
                      >
                        {msgCopied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied Invite</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3 h-3 text-[#C5A059]" />
                            <span>Copy Invite</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 p-5 rounded-[2px] border border-white/10 bg-[#080808] flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
            <p className="text-xs text-white/65 font-light leading-relaxed">
              Every direct link includes an embedded 10-second applicant verification gate on the same page—so forwarded recipients can create credentials or sign in and enter their pre-selected division form without losing their place.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
