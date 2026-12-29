"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  DEFAULT_SITE_CONFIG,
  fetchSiteConfigClient,
  SiteConfig,
} from "@/lib/siteConfig";
import { INDIA_CITIES_AND_CAPITALS } from "@/lib/jurisCities";
import {
  ArrowRight, ShieldCheck, Globe, Landmark, Scale, Users,
  Lock, CheckCircle2, Sparkles, AlertCircle, Loader2, Building2,
} from "lucide-react";

const EMAIL_REGEX =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export default function GlobalNetworkCharterPage() {
  const containerClasses =
    "w-full max-w-[1520px] mx-auto px-6 md:px-12 lg:px-20 xl:px-24";

  const [siteCfg, setSiteCfg] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const registryRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    organisation: "",
    designation: "",
    jurisdiction: "",
    interestType: "Founding Charter Fellowship",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteConfigClient().then((cfg) => setSiteCfg(cfg));
  }, []);

  const scrollToRegistry = () => {
    registryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.fullName.trim() || !form.organisation.trim() || !form.jurisdiction.trim()) {
      setFormError("Please complete your name, institution and primary jurisdiction.");
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setFormError("Please enter a valid institutional email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/network-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to register inquiry.");
      setConfirmationId(data.inquiryId || "NWI-CONFIRMED");
    } catch (err: any) {
      setFormError(err?.message || "Submission failed. Please try again.");
    }
    setSubmitting(false);
  };

  const net = siteCfg.networkPage;

  return (
    <main className="min-h-screen bg-[#040404] selection:bg-[#C5A059]/30 flex flex-col font-sans text-[#FFFFF0] overflow-x-hidden">
      <Navbar />

      {/* ════════════════════════════════════════════════════════════════
          1. ARCHITECTURAL HERO — PRIVATE CHARTER POSITIONING
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[82vh] flex flex-col justify-end bg-[#040404] overflow-hidden pt-32 pb-16 border-b border-[#C5A059]/15">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="/collections/law_firm_excellence_bg.png"
            alt="The Global Legal Network"
            className="w-full h-full object-cover object-[72%_center] lg:object-right opacity-75"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, #040404 0%, rgba(4,4,4,0.95) 40%, rgba(4,4,4,0.65) 68%, rgba(4,4,4,0.3) 100%)",
            }}
          />
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#040404] via-[#040404]/75 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#040404] via-[#040404]/85 to-transparent" />
        </div>

        <div className={`${containerClasses} relative z-10 flex flex-col`}>
          {/* Eyebrow + Charter Pill */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#C5A059]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold">
                {net.eyebrow}
              </span>
            </div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[10px] uppercase tracking-[0.2em] text-[#E3CDA4]">
              <Lock className="w-3 h-3 text-[#C5A059]" />
              {net.charterStatusBadge}
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.65rem] xl:text-[5.15rem] font-normal leading-[1.04] tracking-[0.02em] mb-6 uppercase max-w-3xl">
            <span className="text-white block mb-1.5">{net.headlineTop}</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C5A059] via-[#EBD6A7] to-[#B08A44] inline-block">
              {net.headlineAccent}
              <sup className="text-[0.34em] align-super ml-1 text-[#C5A059] font-sans font-semibold">
                ™
              </sup>
            </span>
          </h1>

          <p className="text-neutral-300/90 text-sm md:text-[15.5px] max-w-2xl mb-10 leading-[1.8] font-light tracking-wide">
            {net.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {net.acceptingInquiries && (
              <button
                type="button"
                onClick={scrollToRegistry}
                className="jf-btn-primary group inline-flex items-center justify-center gap-3 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
              >
                <span>Request Charter Consideration</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            )}

            <Link
              href="/juris-index"
              className="jf-btn-outline inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
            >
              <span>Explore Official Index</span>
            </Link>

            <div className="flex items-center gap-2.5 pl-1">
              <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" strokeWidth={1.6} />
              <span className="text-[10px] uppercase tracking-[0.22em] text-white/55 font-medium">
                Private Governance · Non-Commercial Admission
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. INSTITUTIONAL CHARTER PROTOCOLS (WHY PRIVATE)
      ════════════════════════════════════════════════════════════════ */}
      <section className="w-full border-b border-white/[0.06] bg-[#060606] py-16 md:py-20">
        <div className={containerClasses}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-2">
                Charter Governance
              </span>
              <h2 className="font-serif text-2xl md:text-3xl text-white leading-snug mb-4">
                Designed for Discretion, Trust &amp; Senior Peer Counsel
              </h2>
              <p className="text-xs md:text-sm text-white/55 font-light leading-relaxed">
                Unlike open directories or commercial referral networks, The Juris Standard Global
                Network™ operates as a closed institutional fellowship. Roster access and
                introductions are stewarded directly through our Editorial &amp; Fellowship Desk.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  num: "01",
                  title: "Invitation & Merit",
                  text: "Fellowship is extended selectively to Managing Partners, Senior Counsel and General Counsel recognised within or vetted by The Juris Standard.",
                },
                {
                  num: "02",
                  title: "Confidentiality Protocol",
                  text: "Roundtables, jurisdictional exchanges and peer introductions are conducted under strict institutional discretion without public solicitation.",
                },
                {
                  num: "03",
                  title: "Sovereign Neutrality",
                  text: "Independent of any single firm alliance, enabling conflict-free dialogue across premier law firms, chambers and corporate legal departments.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="p-6 rounded-[2px] bg-[#0a0a0a] border border-white/[0.08] hover:border-[#C5A059]/35 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#C5A059]">{item.num}</span>
                    <span className="w-6 h-[1px] bg-[#C5A059]/40" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg text-white mb-2">{item.title}</h3>
                    <p className="text-xs text-white/50 font-light leading-relaxed">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          3. FOUR PILLARS OF THE NETWORK
      ════════════════════════════════════════════════════════════════ */}
      <section className="w-full border-b border-white/[0.06] bg-[#040404] py-16 md:py-20">
        <div className={containerClasses}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-5 border-b border-white/[0.07]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
                Institutional Architecture
              </span>
              <h2 className="font-serif text-2xl md:text-3xl text-white">
                Four Pillars of the Global Circle
              </h2>
            </div>
            <span className="text-[10.5px] uppercase tracking-[0.2em] text-white/40">
              People · Firms · Ideas · Impact
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Globe,
                tag: "PILLAR I",
                title: "Cross-Border Alignment",
                desc: "Curated peer introductions connecting senior partners and general counsel across multi-jurisdictional transactions and disputes.",
              },
              {
                icon: Users,
                tag: "PILLAR II",
                title: "Leadership Roundtables",
                desc: "Intimate, closed-door executive forums bringing together general counsel, managing partners and regulatory leaders.",
              },
              {
                icon: Landmark,
                tag: "PILLAR III",
                title: "Jurisdictional Briefings",
                desc: "Editorial syntheses on cross-border enforcement, capital markets governance, sovereign risk and AI transformation.",
              },
              {
                icon: Scale,
                tag: "PILLAR IV",
                title: "Annual Fellows Assembly",
                desc: "Private institutional convenings aligned with The Juris Standard annual Index publication and laureate calendar.",
              },
            ].map((pillar) => (
              <div
                key={pillar.tag}
                className="group p-7 rounded-[2px] bg-gradient-to-b from-[#0c0c0c] to-[#060606] border border-white/[0.08] hover:border-[#C5A059]/45 transition-all duration-300 flex flex-col gap-4 relative overflow-hidden"
              >
                <div className="h-[2px] absolute top-0 inset-x-0 bg-gradient-to-r from-[#C5A059]/70 via-[#E3CDA4]/40 to-transparent" />
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/25 flex items-center justify-center">
                    <pillar.icon className="w-4 h-4 text-[#C5A059]" strokeWidth={1.5} />
                  </div>
                  <span className="text-[10px] font-mono tracking-[0.2em] text-[#C5A059]/70">
                    {pillar.tag}
                  </span>
                </div>
                <h3 className="font-serif text-xl text-white mt-1">{pillar.title}</h3>
                <p className="text-xs text-white/50 leading-relaxed font-light">{pillar.desc}</p>
              </div>
            ))}
          </div>

          {/* Charter Jurisdictions Strip */}
          <div className="mt-12 p-6 rounded-[2px] bg-[#080808] border border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 shrink-0">
              <Building2 className="w-4 h-4 text-[#C5A059]" strokeWidth={1.5} />
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#C5A059]">
                Charter Hubs
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/60 tracking-wider uppercase">
              {[
                "Mumbai",
                "New Delhi",
                "Bengaluru",
                "London",
                "Singapore",
                "Dubai",
                "New York",
                "Geneva",
              ].map((hub, idx, arr) => (
                <span key={hub} className="inline-flex items-center gap-5">
                  <span>{hub}</span>
                  {idx < arr.length - 1 && <span className="text-[#C5A059]/40">·</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          4. FOUNDING CHARTER EXPRESSION OF INTEREST REGISTRY
      ════════════════════════════════════════════════════════════════ */}
      {net.acceptingInquiries && (
        <section ref={registryRef} className="w-full py-16 md:py-24 bg-[#050505]">
          <div className={containerClasses}>
            <div className="max-w-4xl mx-auto border border-[#C5A059]/30 bg-gradient-to-b from-[#0b0b0b] to-[#060606] rounded-[3px] p-8 md:p-12 shadow-[0_30px_90px_rgba(0,0,0,0.85)] relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/70 to-transparent" />

              {confirmationId ? (
                <div className="py-8 text-center max-w-xl mx-auto">
                  <div className="w-14 h-14 rounded-full bg-[#C5A059]/12 border border-[#C5A059]/40 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-6 h-6 text-[#E3CDA4]" strokeWidth={1.5} />
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold block mb-2">
                    Charter Desk Acknowledgement · {confirmationId}
                  </span>
                  <h2 className="font-serif text-2xl md:text-3xl text-white mb-4">
                    Expression of Interest Recorded
                  </h2>
                  <p className="text-sm text-white/60 font-light leading-relaxed mb-8">
                    Thank you, <strong className="text-white">{form.fullName}</strong>. Your
                    institutional credentials have been logged with The Juris Standard Fellowship
                    Desk. Shortlisted principals and general counsel are contacted directly during
                    charter onboarding.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationId(null);
                      setForm({
                        fullName: "",
                        email: "",
                        organisation: "",
                        designation: "",
                        jurisdiction: "",
                        interestType: "Founding Charter Fellowship",
                        note: "",
                      });
                    }}
                    className="jf-btn-outline px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] rounded-[2px]"
                  >
                    Register Another Principal
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
                    <div>
                      <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#C5A059] font-semibold mb-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Founding Charter Desk</span>
                      </div>
                      <h2 className="font-serif text-2xl md:text-3xl text-white">
                        Register Institutional Interest
                      </h2>
                      <p className="text-xs text-white/50 font-light mt-1.5 max-w-xl">
                        Managing Partners, Practice Heads, Senior Counsel and General Counsel may
                        submit their credentials for private charter consideration.
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-white/35 shrink-0">
                      Confidential · Direct Desk Review
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="e.g. Senior Partner / General Counsel Name"
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white placeholder:text-white/30 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Institutional Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@firm.com"
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white placeholder:text-white/30 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Law Firm / Chamber / Enterprise *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.organisation}
                        onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                        placeholder="Institution Name"
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white placeholder:text-white/30 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Current Designation
                      </label>
                      <input
                        type="text"
                        value={form.designation}
                        onChange={(e) => setForm({ ...form, designation: e.target.value })}
                        placeholder="Managing Partner / General Counsel"
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white placeholder:text-white/30 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Primary Jurisdiction / City *
                      </label>
                      <input
                        type="text"
                        required
                        list="juris-network-cities"
                        value={form.jurisdiction}
                        onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
                        placeholder="Search or enter city (e.g. New Delhi, Mumbai, London, Singapore)"
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white placeholder:text-white/30 focus:outline-none"
                      />
                      <datalist id="juris-network-cities">
                        {INDIA_CITIES_AND_CAPITALS.map((c) => (
                          <option key={`in-${c}`} value={`${c}, India`} />
                        ))}
                        {[
                          "London, United Kingdom",
                          "New York, United States",
                          "Washington, D.C., United States",
                          "Singapore",
                          "Dubai, United Arab Emirates",
                          "Abu Dhabi, United Arab Emirates",
                          "Paris, France",
                          "Frankfurt, Germany",
                          "Zurich, Switzerland",
                          "Geneva, Switzerland",
                          "Tokyo, Japan",
                          "Central, Hong Kong SAR",
                          "Sydney, Australia",
                          "Toronto, Canada",
                          "Riyadh, Saudi Arabia",
                          "Doha, Qatar",
                        ].map((g) => (
                          <option key={g} value={g} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Charter Track
                      </label>
                      <select
                        value={form.interestType}
                        onChange={(e) => setForm({ ...form, interestType: e.target.value })}
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white focus:outline-none"
                      >
                        <option>Founding Charter Fellowship</option>
                        <option>Law Firm Managing Partner Circle</option>
                        <option>General Counsel Executive Forum</option>
                        <option>Cross-Border Disputes &amp; Arbitration Chapter</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-2 font-semibold">
                        Practice Focus / Brief Note (Optional)
                      </label>
                      <textarea
                        rows={3}
                        value={form.note}
                        onChange={(e) => setForm({ ...form, note: e.target.value })}
                        placeholder="Share your primary practice mandate or cross-border jurisdictions of interest..."
                        className="w-full bg-[#050505] border border-white/15 focus:border-[#C5A059]/65 rounded-[2px] px-4 py-3 text-xs text-white placeholder:text-white/30 focus:outline-none resize-y"
                      />
                    </div>

                    {formError && (
                      <div className="md:col-span-2 flex items-center gap-2 text-red-400 text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="md:col-span-2 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <span className="text-[11px] text-white/40 font-light">
                        Submissions are reviewed privately by The Juris Standard Charter Committee.
                      </span>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="jf-btn-primary inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px] shrink-0"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Recording...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Charter Interest</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
