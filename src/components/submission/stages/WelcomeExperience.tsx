"use client";

import { useSubmissionStore } from "@/lib/submissionStore";
import { motion } from "framer-motion";
import {
  Scale,
  Milestone,
  BookOpen,
  ChevronRight,
  Award,
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { NumberedIndexCard } from "@/components/ui/NumberedIndexCard";

export function WelcomeExperience() {
  const { setStage, isNavigatingBack } = useSubmissionStore();
  const router = useRouter();
  const [showIndex, setShowIndex] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(false);
  const indexRef = useRef<HTMLDivElement>(null);

  const handleContinueJourney = async () => {
    setCheckingAuth(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    setCheckingAuth(false);
    if (!session) {
      router.push("/login?redirect=/enter-the-index");
      return;
    }
    setStage("track_selection");
  };

  const handleExploreIndex = () => {
    setShowIndex(true);
    setTimeout(() => {
      if (indexRef.current) {
        const top =
          indexRef.current.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }, 10);
  };

  const pillars = [
    {
      num: "01",
      tag: "MERIT-BASED EVALUATION",
      title: "Editorial Independence",
      icon: Scale,
      desc: "Every submission is independently assessed by our research board against published editorial standards—free from commercial influence.",
    },
    {
      num: "02",
      tag: "4-STAGE VERIFICATION",
      title: "Recognition Journey",
      icon: Milestone,
      desc: "Your dossier progresses through structured editorial screening, peer analysis, and institutional deliberation before any recognition decision.",
    },
    {
      num: "03",
      tag: "PERMANENT VAULT ID",
      title: "Institutional Record",
      icon: BookOpen,
      desc: "Recognised firms and practitioners are enshrined in the permanent Juris Standard Index with an official verifiable Record ID.",
    },
  ];

  const journeySteps = [
    { num: "01", label: "Recognition Track" },
    { num: "02", label: "Practice Areas" },
    { num: "03", label: "Editorial Dossier" },
    { num: "04", label: "Review & Submit" },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-screen relative z-10">
      {/* ── HERO SECTION ─────────────────────────────────── */}
      <div className="w-full flex-1 flex items-center px-6 md:px-12 lg:px-20 xl:px-28 pt-24 pb-12 relative">
        <div className="w-full max-w-[1650px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-center">
          {/* ── LEFT COLUMN (7 Cols): Editorial Welcome & Actions ─────────────────── */}
          <motion.div
            initial={isNavigatingBack ? false : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-7 text-left flex flex-col justify-center"
          >
            {/* Eyebrow Line + Label */}
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-8 h-[1px] bg-gold-400 shadow-[0_0_8px_rgba(197,160,89,0.8)]" />
              <span className="text-[0.62rem] uppercase tracking-[0.28em] text-gold-400 font-semibold">
                OFFICIAL EDITORIAL SUBMISSION PORTAL · 2026 EDITION
              </span>
            </div>

            {/* Telemetry Metadata Strip */}
            <div className="inline-flex flex-wrap items-center gap-2 mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md">
                <Clock className="w-3 h-3 text-gold-400" strokeWidth={1.75} />
                <span className="text-[0.58rem] uppercase tracking-[0.2em] text-neutral-300 font-medium">
                  Est. Time: 5–7 Mins
                </span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md">
                <Sparkles className="w-3 h-3 text-gold-400" strokeWidth={1.75} />
                <span className="text-[0.58rem] uppercase tracking-[0.2em] text-neutral-300 font-medium">
                  Auto-Saved Dossier
                </span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gold-500/[0.07] border border-gold-500/25 backdrop-blur-md">
                <Lock className="w-3 h-3 text-gold-400" strokeWidth={1.75} />
                <span className="text-[0.58rem] uppercase tracking-[0.2em] text-gold-300 font-medium">
                  Private &amp; Confidential
                </span>
              </div>
            </div>

            {/* Grand Editorial Heading */}
            <div className="relative mb-6">
              <div className="absolute -inset-x-6 -inset-y-4 bg-black/40 blur-2xl rounded-full z-0 pointer-events-none" />
              <h1 className="relative z-10 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-[4.1rem] font-light leading-[1.06] tracking-tight drop-shadow-2xl">
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-neutral-100 to-neutral-400 block">
                  Welcome to the
                </span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-100 to-gold-500 drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] inline-block mt-1 pb-1">
                  Juris Standard Index<sup className="text-[0.38em] ml-1.5 text-gold-400">™</sup>
                </span>
              </h1>
            </div>

            {/* Description with Signature Left Gold Border */}
            <p className="text-neutral-300 text-sm md:text-[0.95rem] font-light leading-[1.7] mb-8 max-w-2xl border-l-[2px] border-gold-500/80 pl-5">
              The Juris Standard Index is an independent editorial institution dedicated to recognising
              excellence across the global legal profession. This structured portal has been crafted to
              document your professional credentials, landmark matters, and institutional standing.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
              {/* PRIMARY: Continue Journey */}
              <button
                onClick={handleContinueJourney}
                disabled={checkingAuth}
                className="jf-btn-primary group relative inline-flex items-center justify-center px-9 py-4 text-[0.68rem] font-bold uppercase tracking-[0.26em] rounded-[2px] disabled:cursor-wait overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out pointer-events-none" />
                {checkingAuth ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-[#050505] border-t-transparent rounded-full animate-spin mr-2.5" />
                    <span>Verifying Session...</span>
                  </>
                ) : (
                  <>
                    <span className="relative z-10">Continue Journey</span>
                    <ChevronRight className="w-4 h-4 ml-2.5 relative z-10 group-hover:translate-x-1 transition-transform stroke-[2.2]" />
                  </>
                )}
              </button>

              {/* SECONDARY: Explore the Index */}
              <button
                onClick={handleExploreIndex}
                className="jf-btn-outline group relative inline-flex items-center justify-center px-8 py-4 text-[0.68rem] font-semibold uppercase tracking-[0.24em] rounded-[2px] backdrop-blur-md"
              >
                <span>Explore the Index</span>
                <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform text-gold-400/80" />
              </button>
            </div>

            {/* Connected 4-Stage Submission Architecture Strip */}
            <div className="pt-6 border-t border-white/10 max-w-2xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[0.55rem] uppercase tracking-[0.28em] text-neutral-400 font-semibold">
                  4-Stage Submission Architecture
                </span>
                <Link
                  href="/methodology"
                  className="text-[0.55rem] uppercase tracking-[0.22em] text-gold-400/80 hover:text-gold-300 transition-colors flex items-center gap-1"
                >
                  View Methodology <ArrowRight className="w-2.5 h-2.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {journeySteps.map((step, idx) => (
                  <div
                    key={step.num}
                    className="relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-md bg-[#0d0d0d]/90 border border-white/[0.07] hover:border-gold-500/30 transition-colors group"
                  >
                    <span className="text-[0.6rem] font-serif text-gold-400 font-semibold tracking-wider px-1.5 py-0.5 rounded bg-gold-500/10 border border-gold-500/20">
                      {step.num}
                    </span>
                    <span className="text-[0.62rem] text-neutral-300 font-medium tracking-wide truncate">
                      {step.label}
                    </span>
                    {idx < journeySteps.length - 1 && (
                      <ChevronRight className="w-3 h-3 text-white/15 ml-auto hidden sm:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ── RIGHT COLUMN (5 Cols): Unified Institutional Charter Panel ─────────────── */}
          <motion.div
            initial={isNavigatingBack ? false : { opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="relative rounded-xl bg-[#0b0b0b]/85 backdrop-blur-2xl border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden">
              {/* Top Metallic Gold Accent Line */}
              <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />

              {/* Subtle Golden Scales Watermark inside Panel */}
              <div
                className="absolute right-[-15%] bottom-[-10%] w-[320px] h-[320px] bg-contain bg-no-repeat bg-center opacity-[0.06] pointer-events-none"
                style={{ backgroundImage: "url('/index_welcome_hero.png')" }}
              />

              {/* Panel Top Header Bar with Live Status & Integrated Go Back */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-white/[0.015]">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-gold-400 shadow-[0_0_8px_rgba(197,160,89,0.9)] animate-pulse" />
                  <span className="text-[0.6rem] uppercase tracking-[0.25em] text-gold-300 font-semibold">
                    Institutional Charter
                  </span>
                </div>

                <Link
                  href="/"
                  className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white/[0.03] hover:bg-gold-500/10 border border-white/10 hover:border-gold-500/30 text-neutral-300 hover:text-gold-300 text-[0.58rem] uppercase tracking-[0.2em] font-semibold transition-all duration-200"
                >
                  <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform text-gold-400/80" />
                  Go Back
                </Link>
              </div>

              {/* Connected 3 Institutional Pillars */}
              <div className="divide-y divide-white/[0.07] relative z-10">
                {pillars.map((pillar) => (
                  <div
                    key={pillar.num}
                    className="group relative p-6 lg:px-7 lg:py-6 hover:bg-gradient-to-r hover:from-gold-500/[0.05] hover:to-transparent transition-all duration-300"
                  >
                    {/* Left hover accent bar */}
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gold-400 scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center" />

                    <div className="flex items-start gap-4">
                      {/* Luxury Gold Icon Medallion */}
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-b from-[#1a1710] to-[#0d0d0d] border border-gold-500/25 group-hover:border-gold-400/60 flex items-center justify-center shadow-[0_4px_20px_rgba(197,160,89,0.1)] group-hover:shadow-[0_0_25px_rgba(197,160,89,0.22)] transition-all duration-300">
                        <pillar.icon
                          className="w-5 h-5 text-gold-400 group-hover:text-gold-300 transition-colors"
                          strokeWidth={1.5}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[0.52rem] uppercase tracking-[0.25em] text-gold-400/80 font-semibold">
                            Pillar {pillar.num} · {pillar.tag}
                          </span>
                        </div>
                        <h3 className="text-base lg:text-[1.05rem] font-serif text-white group-hover:text-gold-100 transition-colors leading-snug mb-1.5">
                          {pillar.title}
                        </h3>
                        <p className="text-neutral-400 group-hover:text-neutral-300 text-xs leading-relaxed font-light transition-colors">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Panel Footer Assurance Bar */}
              <div className="px-6 py-3.5 bg-[#070707]/90 border-t border-white/[0.08] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-400" strokeWidth={1.75} />
                  <span className="text-[0.56rem] uppercase tracking-[0.22em] text-neutral-400 font-medium">
                    Verified Research Protocol · Encrypted Vault
                  </span>
                </div>
                <span className="text-[0.55rem] uppercase tracking-[0.2em] text-gold-500/80 font-serif">
                  JS-2026
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── EXPLORE THE INDEX SECTION ─────────────────────────────────── */}
      <div
        ref={indexRef}
        aria-hidden={!showIndex}
        style={{ display: showIndex ? "block" : "none" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={showIndex ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full px-6 md:px-12 lg:px-20 xl:px-28 py-14 relative border-t border-white/10 bg-[#050505]/90 backdrop-blur-xl"
        >
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold-500/35 to-transparent" />

          <div className="w-full max-w-[1650px] mx-auto">
            {/* Section header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-6">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <Award className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                  <span className="text-[0.6rem] uppercase tracking-[0.3em] text-gold-400 font-semibold">
                    6 Official Recognition Tracks
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-serif text-white uppercase tracking-wide leading-tight">
                  The Juris Standard Index<sup className="text-[0.45em] ml-1 text-gold-400">™</sup>
                </h3>
                <p className="text-neutral-400 text-xs md:text-sm mt-1.5 font-light">
                  Explore the six definitive categories of global legal excellence.
                </p>
              </div>
              <Link
                href="/juris-index"
                className="jf-btn-outline flex-shrink-0 group inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] font-semibold px-5 py-3 rounded-[2px]"
              >
                Open Full Index Directory
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {/* 6 Official Collections Grid — Single Row on Desktop matching /juris-index */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 xl:gap-4">
              <NumberedIndexCard
                number="01"
                topLabel="LAW FIRM"
                mainLabel="EXCELLENCE™"
                href="/juris-index/law-firms"
                imageSrc="/collections/icon_law_firm.jpg?v=2"
              />
              <NumberedIndexCard
                number="02"
                topLabel="CORPORATE"
                mainLabel="ELITE™"
                href="/juris-index/professionals/corporate-elite"
                imageSrc="/collections/icon_corporate.jpg?v=2"
              />
              <NumberedIndexCard
                number="03"
                topLabel="LITIGATION"
                mainLabel="MASTERS™"
                href="/juris-index/professionals/litigation-masters"
                imageSrc="/collections/icon_litigation.jpg?v=2"
              />
              <NumberedIndexCard
                number="04"
                topLabel="WOMEN"
                mainLabel="LEADERS™"
                href="/juris-index/professionals/women-leaders"
                imageSrc="/collections/icon_women.jpg?v=2"
              />
              <NumberedIndexCard
                number="05"
                topLabel="FUTURE"
                mainLabel="LEADERS™"
                href="/juris-index/professionals/future-leaders"
                imageSrc="/collections/icon_future.jpg?v=2"
              />
              <NumberedIndexCard
                number="06"
                topLabel="LEGAL"
                mainLabel="INNOVATION EXCELLENCE™"
                href="/juris-index/legal-innovation"
                imageSrc="/collections/icon_innovators.jpg?v=2"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
