"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { INDIA_CITIES_AND_CAPITALS } from "@/lib/jurisCities";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  Feather,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";

const EMAIL_REGEX =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export default function RequestAccessPage() {
  const container =
    "w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 lg:px-20";

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    organisation: "",
    designation: "",
    jurisdiction: "",
    interestType: "Index Recognition Dossier Access",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.fullName.trim() || !form.organisation.trim() || !form.jurisdiction.trim()) {
      setError("Please complete your full name, institution, and primary city / jurisdiction.");
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError("Please enter a valid professional email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/network-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Unable to submit request.");
      setReceipt(json.inquiryId || "JS-REQ-CONFIRMED");
    } catch (err: any) {
      setError(err?.message || "Unable to submit access request.");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full bg-[#050505] border border-white/15 focus:border-[#C5A059] text-white text-xs sm:text-sm px-4 py-3 rounded-[2px] placeholder:text-white/30 focus:outline-none transition-colors";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold mb-1.5";

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 overflow-x-hidden flex flex-col font-sans">
      <Navbar />

      <section className="relative flex-grow pt-28 md:pt-32 pb-20 bg-[#030303]">
        <div className={`${container} relative z-10`}>
          <div className="max-w-3xl mb-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                <Lock className="w-3 h-3" />
                Institutional Access Desk
              </span>
            </div>
            <h1 className="font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl text-[#FFFFF0] uppercase tracking-[0.05em] leading-tight mb-3">
              Request{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DFC286] via-[#FFF4D6] to-[#B69049]">
                Institutional Access
              </span>
            </h1>
            <p className="font-[family-name:var(--font-editorial-serif)] italic text-lg text-[#E3CDA4]/85">
              Direct pathways for Index submissions, editorial contributions, private briefings, and network credentials.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 Cols: Immediate Self-Service Portals */}
            <div className="lg:col-span-5 space-y-4">
              {[
                {
                  icon: Landmark,
                  tag: "DIRECT SUBMISSION",
                  title: "Enter The Juris Standard Index™",
                  desc: "Submit a formal recognition dossier for your law firm, individual practice, or legal technology organisation.",
                  href: "/enter-the-index",
                  cta: "Begin Dossier Submission",
                },
                {
                  icon: Feather,
                  tag: "OPEN EDITORIAL",
                  title: "Contribute an Insight or Article",
                  desc: "Publish doctrinal commentary, executive summaries, and legal perspectives through our editorial review desk.",
                  href: "/insights#submit-insight",
                  cta: "Open Insight Studio",
                },
                {
                  icon: Users,
                  tag: "MEMBER PORTAL",
                  title: "Applicant & Member Sign In",
                  desc: "Access your saved records, active recognition applications, and official credentials.",
                  href: "/login",
                  cta: "Sign In or Create Account",
                },
              ].map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group block p-6 rounded-[2px] bg-[#080808] border border-white/10 hover:border-[#C5A059]/55 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059]">
                      {card.tag}
                    </span>
                    <card.icon className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.5} />
                  </div>
                  <h2 className="font-serif text-lg text-white group-hover:text-[#FFF4D6] mb-1.5">
                    {card.title}
                  </h2>
                  <p className="text-xs text-white/60 font-light leading-relaxed mb-4">
                    {card.desc}
                  </p>
                  <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                    <span>{card.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>

            {/* Right 7 Cols: Private Credential & Invitation Request */}
            <div className="lg:col-span-7">
              <div className="relative rounded-[2px] border border-[#C5A059]/35 bg-gradient-to-b from-[#0d0b08] to-[#060606] p-6 sm:p-8 shadow-[0_25px_75px_rgba(0,0,0,0.88)]">
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/75 to-transparent" />
                {receipt ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/12 border border-emerald-500/35 flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span className="block text-[10px] font-mono uppercase tracking-[0.24em] text-[#C5A059]">
                      Reference · {receipt}
                    </span>
                    <h2 className="font-[family-name:var(--font-display-serif)] text-2xl text-white uppercase">
                      Access Request Registered
                    </h2>
                    <p className="text-xs sm:text-sm text-white/65 max-w-md mx-auto font-light leading-relaxed">
                      Our Secretariat has recorded your credentials and will respond via your institutional email address.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6 pb-4 border-b border-white/[0.08]">
                      <span className="text-[9.5px] font-mono uppercase tracking-[0.24em] text-[#C5A059] block mb-1">
                        Secretariat Desk
                      </span>
                      <h2 className="font-serif text-xl text-white">
                        Register for Private Membership, Forums or Intelligence Briefings
                      </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Full Name *</label>
                        <input
                          type="text"
                          required
                          value={form.fullName}
                          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                          placeholder="Full Name"
                          className={fieldClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Professional Email *</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="name@firm.com"
                          className={fieldClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Institution / Firm *</label>
                        <input
                          type="text"
                          required
                          value={form.organisation}
                          onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                          placeholder="Law Firm / Chamber / Company"
                          className={fieldClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Designation</label>
                        <input
                          type="text"
                          value={form.designation}
                          onChange={(e) => setForm({ ...form, designation: e.target.value })}
                          placeholder="Partner / Advocate / General Counsel"
                          className={fieldClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>City / Jurisdiction *</label>
                        <input
                          type="text"
                          required
                          list="req-access-cities"
                          value={form.jurisdiction}
                          onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
                          placeholder="Search or enter city"
                          className={fieldClass}
                        />
                        <datalist id="req-access-cities">
                          {INDIA_CITIES_AND_CAPITALS.map((c) => (
                            <option key={c} value={`${c}, India`} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label className={labelClass}>Programme of Interest *</label>
                        <select
                          value={form.interestType}
                          onChange={(e) => setForm({ ...form, interestType: e.target.value })}
                          className={fieldClass}
                        >
                          <option value="Index Recognition Dossier Access">
                            Index Recognition Dossier Access
                          </option>
                          <option value="Juris Standard Black Private Membership">
                            Juris Standard Black Private Membership
                          </option>
                          <option value="Legal Intelligence & Research Briefings">
                            Legal Intelligence &amp; Research Briefings
                          </option>
                          <option value="Global Legal Network & Roundtables">
                            Global Legal Network &amp; Roundtables
                          </option>
                          <option value="Awards & Editorial Nominations">
                            Awards &amp; Editorial Nominations
                          </option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Additional Context</label>
                        <textarea
                          rows={3}
                          value={form.note}
                          onChange={(e) => setForm({ ...form, note: e.target.value })}
                          placeholder="Optional note for our editorial and institutional team..."
                          className={fieldClass}
                        />
                      </div>
                      {error && (
                        <div className="sm:col-span-2 flex items-center gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/30 p-3 rounded-[2px]">
                          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                          <span>{error}</span>
                        </div>
                      )}
                      <div className="sm:col-span-2 pt-1">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="jf-btn-primary w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Submitting Request...</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-4 h-4" />
                              <span>Submit Institutional Request</span>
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
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
