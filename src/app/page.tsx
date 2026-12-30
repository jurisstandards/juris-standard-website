"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LiveTicker } from "@/components/ui/LiveTicker";
import { CTAButton } from "@/components/ui/CTAButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PremiumIndexCard } from "@/components/ui/PremiumIndexCard";
import { IntelligenceCard } from "@/components/ui/IntelligenceCard";
import { AwardCard } from "@/components/ui/AwardCard";
import { InsightCard } from "@/components/ui/InsightCard";
import { MembershipCard } from "@/components/ui/MembershipCard";
import { GlowingWorldMap } from "@/components/ui/GlowingWorldMap";
import { Play, Globe, Menu, ShieldCheck, ArrowRight, Landmark, Users, Star, Award, Scale, Megaphone, Gem, Crown, TrendingUp, Zap, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import {
  DEFAULT_SITE_CONFIG,
  DivisionSlug,
  fetchSiteConfigClient,
  SiteConfig,
} from "@/lib/siteConfig";

const HOMEPAGE_DIVISION_CARD_META: Record<
  DivisionSlug,
  { number: string; topLabel: string; mainLabel: string; imageSrc: string }
> = {
  "law-firms": {
    number: "01",
    topLabel: "LAW FIRM",
    mainLabel: "EXCELLENCE™",
    imageSrc: "/images/trophy_law_firm.jpg?v=2",
  },
  "corporate-elite": {
    number: "02",
    topLabel: "CORPORATE",
    mainLabel: "ELITE™",
    imageSrc: "/images/trophy_corporate_elite.jpg?v=2",
  },
  "litigation-masters": {
    number: "03",
    topLabel: "LITIGATION",
    mainLabel: "MASTERS™",
    imageSrc: "/images/trophy_litigation_master.jpg?v=2",
  },
  "women-leaders": {
    number: "04",
    topLabel: "WOMEN",
    mainLabel: "LEADERS™",
    imageSrc: "/images/trophy_women_leaders.jpg?v=2",
  },
  "future-leaders": {
    number: "05",
    topLabel: "FUTURE",
    mainLabel: "LEADERS™",
    imageSrc: "/images/trophy_future_leaders.jpg?v=2",
  },
  "legal-innovation": {
    number: "06",
    topLabel: "LEGAL",
    mainLabel: "INNOVATORS™",
    imageSrc: "/images/trophy_legal_innovators.jpg?v=2",
  },
};



const FALLBACK_HOME_INSIGHTS = [
  {
    category: "Thought Leadership",
    title: "Independent Counsel Judgement in an Era of Algorithmic Certainty",
    date: "14 October 2026",
    readTime: "4 min read",
    href: "/insights/independent-counsel-judgement-in-an-era-of-algorithmic-certainty",
  },
  {
    category: "Articles",
    title: "Sovereign Considerations in Multi-Jurisdictional Arbitration Enforcement",
    date: "8 October 2026",
    readTime: "3 min read",
    href: "/insights/sovereign-considerations-in-multi-jurisdictional-arbitration-enforcement",
  },
  {
    category: "Commentary",
    title: "The Evolving Stewardship of the Modern General Counsel",
    date: "29 September 2026",
    readTime: "3 min read",
    href: "/insights/the-evolving-constitutional-role-of-the-general-counsel",
  },
  {
    category: "Articles",
    title: "Craft, Candour and Restraint in Appellate Written Advocacy",
    date: "18 September 2026",
    readTime: "3 min read",
    href: "/insights/craft-and-restraint-in-appellate-written-advocacy",
  },
];

export default function Home() {
  const isGlobeLoaded = useAppStore((state) => state.isGlobeLoaded);
  const [siteCfg, setSiteCfg] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [homeInsights, setHomeInsights] = useState(FALLBACK_HOME_INSIGHTS);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [homeMagazine, setHomeMagazine] = useState<{
    show: boolean;
    issueLabel: string;
    title: string;
    coverHeadline: string;
    subtitle: string;
    coverImage: string;
    pageCount: number;
  }>({
    show: true,
    issueLabel: "VOLUME I · ISSUE 01 · 2027 ANNUAL EDITION",
    title: "THE JURIS STANDARD MAGAZINE™",
    coverHeadline: "The New Era of Cross-Border Legal Leadership",
    subtitle:
      "Definitive institutional dossiers, sovereign dispute perspectives, and boardroom counsel insights shaping modern global jurisprudence.",
    coverImage: "/collections/firm_lobby_hero.jpg",
    pageCount: 4,
  });

  useEffect(() => {
    fetchSiteConfigClient()
      .then((cfg) => setSiteCfg(cfg))
      .catch(() => {});

    fetch("/api/magazine")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.edition) {
          setHomeMagazine({
            show: data.edition.showOnHomepage !== false,
            issueLabel: data.edition.issueLabel || "ANNUAL EDITION",
            title: data.edition.title || "THE JURIS STANDARD MAGAZINE™",
            coverHeadline:
              data.edition.coverHeadline ||
              "The New Era of Cross-Border Legal Leadership",
            subtitle: data.edition.subtitle || "",
            coverImage:
              data.edition.coverImage || "/collections/firm_lobby_hero.jpg",
            pageCount: Array.isArray(data.pages) ? data.pages.length : 4,
          });
        }
      })
      .catch(() => {});

    fetch("/api/insights")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.articles) && data.articles.length > 0) {
          setHomeInsights(
            data.articles.slice(0, 4).map((a: any) => ({
              category: a.category,
              title: a.title,
              date: a.publishedAt
                ? new Date(a.publishedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Published",
              readTime: `${a.readingTimeMinutes || 4} min read`,
              href: `/insights/${a.slug}`,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <main className="min-h-screen bg-background selection:bg-gold-500/30 overflow-x-hidden relative">
      {/* Global Ambient Glows Removed for Performance */}

      <Navbar />

      {/* 1. Hero Section & Stats Bar combined for layout precision */}
      <section className="relative min-h-[100vh] flex flex-col justify-center pt-24 pb-8 z-10 bg-[#050505] overflow-hidden">
        
        {/* Background Map Image exactly as originally uploaded */}
        <div className="absolute right-[-10%] md:right-[-5%] lg:right-[0%] top-1/2 -translate-y-1/2 w-[120%] md:w-[70%] lg:w-[65%] h-full flex items-center justify-center opacity-100 z-0 pointer-events-none">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* The Image Wrapper to keep dots aligned */}
            <div className="relative w-full h-auto max-h-[85vh] flex items-center justify-center">
              {/* The Image with a strong mask to eliminate ALL borders */}
              <img 
                src="/images/final-map.png" 
                alt="World Map" 
                className="w-full h-auto object-contain max-h-[85vh] opacity-90"
                style={{
                  maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 75%)', 
                  WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 75%)'
                }}
              />
              
              {/* Live Blinking Dots Overlay - Pixel Perfect Coordinates */}
              <div className="absolute inset-0 w-full h-full pointer-events-none">
                {/* New York */}
                <div className="absolute top-[44.5%] left-[28.2%] flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-6 h-6 bg-gold-400 rounded-full animate-location-ping opacity-20" style={{ animationDelay: '0s' }}></div>
                  <div className="w-1.5 h-1.5 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                </div>
                {/* London */}
                <div className="absolute top-[33.9%] left-[47.6%] flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-6 h-6 bg-gold-400 rounded-full animate-location-ping opacity-20" style={{ animationDelay: '1.5s' }}></div>
                  <div className="w-1.5 h-1.5 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                </div>
                {/* Dubai */}
                <div className="absolute top-[51.2%] left-[61.5%] flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-6 h-6 bg-gold-400 rounded-full animate-location-ping opacity-20" style={{ animationDelay: '0.8s' }}></div>
                  <div className="w-1.5 h-1.5 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                </div>
                {/* Mumbai */}
                <div className="absolute top-[56.6%] left-[69.6%] flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-6 h-6 bg-gold-400 rounded-full animate-location-ping opacity-20" style={{ animationDelay: '2.1s' }}></div>
                  <div className="w-1.5 h-1.5 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                </div>
                {/* Singapore */}
                <div className="absolute top-[65.6%] left-[76.5%] flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-6 h-6 bg-gold-400 rounded-full animate-location-ping opacity-20" style={{ animationDelay: '0.4s' }}></div>
                  <div className="w-1.5 h-1.5 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                </div>
                {/* Sydney */}
                <div className="absolute top-[83.0%] left-[90.5%] flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-6 h-6 bg-gold-400 rounded-full animate-location-ping opacity-20" style={{ animationDelay: '2.5s' }}></div>
                  <div className="w-1.5 h-1.5 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Left Side Shadow Gradient for text legibility */}
        <div className="absolute top-0 left-0 w-full md:w-[60%] h-full bg-gradient-to-r from-[#050505] via-[#050505]/95 to-transparent pointer-events-none z-0" />

        <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32 relative z-10 mt-10">
          <div className="max-w-2xl lg:max-w-3xl">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-8 h-[1px] bg-gold-400" />
                  <span className="text-[0.60rem] uppercase tracking-[0.2em] text-gold-400 font-medium font-sans">
                    THE GLOBAL STANDARD FOR LEGAL EXCELLENCE
                  </span>
                </div>
                
                <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-light leading-[1.05] mb-4 tracking-tight drop-shadow-2xl max-w-[90%]">
                  <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-neutral-100 to-neutral-400 drop-shadow-sm">
                    Excellence is Measured.
                  </span>
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-100 to-gold-500 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] inline-block pb-4 pr-4">
                    Legacy is Earned.
                  </span>
                </h1>
                
                <p className="text-neutral-300 text-sm md:text-base max-w-xl mb-8 leading-[1.6] font-light tracking-wide shadow-sm">
                  An independent institution for legal rankings, intelligence, <br className="hidden md:block" />
                  recognition, and global professional influence.
                </p>
                
                <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-8 mb-6">
                  <CTAButton href="/enter-the-index" variant="primary" showArrow>Enter the Index</CTAButton>
                  <Link href="/methodology" className="flex items-center text-[11px] font-semibold uppercase tracking-[2px] text-neutral-300 hover:text-gold-300 transition-all duration-300 group pb-1 border-b border-transparent hover:border-gold-300/30">
                    View Methodology 
                    <ArrowRight className="ml-2 w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                

                {/* Institutional Trust & Core Pillars Strip */}
                <div className="w-full max-w-3xl mb-12">
                  {/* Trust Eyebrow Header */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center justify-center w-5 h-5 rounded-[2px] bg-gold-500/10 border border-gold-500/30 shadow-[0_0_10px_rgba(212,175,55,0.15)]">
                      <ShieldCheck className="w-3 h-3 text-gold-400" strokeWidth={1.75} />
                    </div>
                    <span className="text-[0.58rem] uppercase tracking-[0.28em] text-gold-300/90 font-medium">
                      INDEPENDENT EDITORIAL RESEARCH &amp; MERIT-BASED RECOGNITION
                    </span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-gold-500/25 via-white/5 to-transparent" />
                  </div>

                  {/* Architectural 4-Pillar Console Bar */}
                  <div className="relative rounded-[2px] bg-gradient-to-b from-[#11100d]/95 via-[#0b0a08]/95 to-[#070706]/95 backdrop-blur-2xl border border-gold-500/20 shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden">
                    {/* Top specular gold hairline */}
                    <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-gold-400/50 to-transparent pointer-events-none" />
                    {/* Subtle ambient gold glow */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.06)_0%,_transparent_70%)] pointer-events-none" />

                    <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07] relative z-10">
                      {[
                        { icon: Scale, code: "01", label: "GOVERNANCE", title: "INDEPENDENT" },
                        { icon: Award, code: "02", label: "METHODOLOGY", title: "MERIT-BASED" },
                        { icon: Globe, code: "03", label: "JURISDICTION", title: "GLOBAL REACH" },
                        { icon: Users, code: "04", label: "AUTHORITY", title: "PEER VALIDATED" },
                      ].map((pillar, i) => (
                        <div
                          key={i}
                          className="group relative flex items-center gap-3 px-3.5 py-3.5 transition-all duration-300 hover:bg-gradient-to-b hover:from-gold-500/[0.08] hover:to-transparent cursor-default"
                        >
                          {/* Hover bottom accent line */}
                          <div className="absolute bottom-0 left-3 right-3 h-[1px] bg-gradient-to-r from-transparent via-gold-400/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          {/* Framed Gold Icon Emblem */}
                          <div className="w-7 h-7 rounded-[2px] bg-gradient-to-br from-gold-500/15 via-gold-500/5 to-transparent border border-gold-500/25 group-hover:border-gold-400/50 flex items-center justify-center flex-shrink-0 shadow-[inset_0_0_8px_rgba(212,175,55,0.08)] transition-all duration-300">
                            <pillar.icon className="w-3.5 h-3.5 text-gold-400 group-hover:text-gold-300 transition-colors" strokeWidth={1.5} />
                          </div>

                          {/* Structured Two-Tier Typography */}
                          <div className="flex flex-col min-w-0">
                            <span className="text-[0.46rem] uppercase tracking-[0.22em] text-gold-400/65 group-hover:text-gold-400/90 transition-colors font-medium leading-none mb-1 whitespace-nowrap">
                              {pillar.code} · {pillar.label}
                            </span>
                            <span className="text-[0.62rem] md:text-[0.65rem] uppercase tracking-[0.16em] text-white/90 group-hover:text-white transition-colors font-semibold leading-none whitespace-nowrap">
                              {pillar.title}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
          </div>
          

        </div>
      </section>

      {/* 3. The Juris Standard Index - Premium 6-Card Layout (Controlled via Admin Panel) */}
      {siteCfg.general.showHomepageIndexSection &&
        Object.values(siteCfg.divisions).some((d) => d.visibleOnHomepage !== false) && (
          <section className="py-24 relative z-10 border-t border-white/[0.06] bg-gradient-to-b from-[#060504] via-[#040404] to-[#050505]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.06)_0%,_transparent_60%)] pointer-events-none" />

            <div className="w-full px-6 md:px-12 lg:px-20 xl:px-24 2xl:px-32 max-w-[2000px] mx-auto relative">
              {/* Header Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-white/10 pb-6 gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-8 h-[1px] bg-gold-400 shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
                    <span className="text-[0.6rem] uppercase tracking-[0.28em] text-gold-400 font-semibold">
                      DEFINITIVE RECOGNITION DIVISIONS · {siteCfg.general.editionYear || "2027"} EDITION
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.6rem] text-white tracking-wide uppercase font-light leading-tight">
                    THE JURIS STANDARD INDEX<sup className="text-[0.45em] ml-1 text-gold-400">™</sup>
                  </h2>
                </div>

                <Link
                  href="/juris-index"
                  className="group inline-flex items-center gap-3 px-6 py-3 rounded-sm bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/35 hover:border-gold-400 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-gold-300 hover:text-gold-200 transition-all duration-300 self-start md:self-auto"
                >
                  EXPLORE THE INDEX
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Premium Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 xl:gap-5 w-full">
                {Object.values(siteCfg.divisions)
                  .filter((d) => d.visibleOnHomepage !== false)
                  .sort((a, b) => (a.homepageOrder || 99) - (b.homepageOrder || 99))
                  .map((div, idx) => {
                    const cardMeta = HOMEPAGE_DIVISION_CARD_META[div.slug];
                    if (!cardMeta) return null;
                    return (
                      <PremiumIndexCard
                        key={div.slug}
                        number={String(idx + 1).padStart(2, "0")}
                        topLabel={cardMeta.topLabel}
                        mainLabel={cardMeta.mainLabel}
                        subtitle={div.homepageSubtitle || "Official Division"}
                        href={div.publicPath}
                        imageSrc={cardMeta.imageSrc}
                      />
                    );
                  })}
              </div>

              {/* Footer Badge */}
              <div className="mt-14 flex items-center justify-center gap-3 opacity-80">
                <ShieldCheck className="w-4 h-4 text-gold-400" strokeWidth={1.5} />
                <span className="text-[0.62rem] md:text-xs uppercase tracking-[0.28em] font-medium text-neutral-300">
                  INDEPENDENTLY ASSESSED · NON-COMMERCIAL MERIT RECOGNITION
                </span>
              </div>
            </div>
          </section>
        )}

      {/* 4. Legal Intelligence */}
      <section className="py-20 relative bg-charcoal-900/40 border-y border-white/5 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-10">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[radial-gradient(ellipse_at_right,_rgba(197,160,89,0.03)_0%,_transparent_70%)] pointer-events-none" />
        <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32 relative">
          <SectionHeader 
            title="Legal Intelligence" 
            actionText="Explore Intelligence"
            actionHref="/intelligence"
            icon={<Globe className="w-6 h-6 text-gold-400" strokeWidth={1.5} />}
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 p-10 md:p-14 rounded-xl bg-[#0f0f0f]/90 backdrop-blur-3xl border border-white/[0.05] shadow-lg transition-all duration-200 relative overflow-hidden group hover:border-gold-500/20 flex flex-col justify-between">
               
               {/* Premium Financial Terminal Background Graph */}
               <div className="absolute bottom-0 right-0 w-[110%] h-[80%] opacity-60 group-hover:opacity-80 transition-all duration-200 pointer-events-none z-0 translate-x-[2%] translate-y-[5%] group-hover:translate-y-[4%]">
                  <svg className="w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
                     <defs>
                       <linearGradient id="large-graph-area" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.3" />
                         <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.0" />
                       </linearGradient>
                       <linearGradient id="large-graph-line" x1="0" y1="0" x2="1" y2="0">
                         <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.1" />
                         <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.8" />
                         <stop offset="100%" stopColor="#FFDF73" stopOpacity="1" />
                       </linearGradient>
                       <filter id="glow-large" x="-20%" y="-20%" width="140%" height="140%">
                         <feGaussianBlur stdDeviation="2" result="blur" />
                         <feComposite in="SourceGraphic" in2="blur" operator="over" />
                       </filter>
                     </defs>
                     
                     {/* Strict Terminal X/Y Grid Background */}
                     <path d="M0 20 L200 20 M0 40 L200 40 M0 60 L200 60 M0 80 L200 80" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
                     <path d="M40 0 L40 100 M80 0 L80 100 M120 0 L120 100 M160 0 L160 100" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />

                     {/* Filled Gradient Area */}
                     <path d="M0 100 L0 80 C 40 75, 60 85, 100 60 C 140 35, 160 40, 200 10 L 200 100 Z" fill="url(#large-graph-area)" />
                     
                     {/* Glowing Main Solid Line */}
                     <path d="M0 80 C 40 75, 60 85, 100 60 C 140 35, 160 40, 200 10" stroke="url(#large-graph-line)" strokeWidth="1.5" fill="none" filter="url(#glow-large)" />
                     
                     {/* Pulsing End Node */}
                     <circle cx="200" cy="10" r="3" fill="#FFDF73" filter="url(#glow-large)" />
                     <circle cx="200" cy="10" r="8" fill="none" stroke="#FFDF73" strokeWidth="1" strokeOpacity="0.5" className="animate-pulse" />
                  </svg>
               </div>
               
               <div className="relative z-10 flex flex-col h-full justify-between">
                 <div>
                   <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full mb-10">
                     <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                     <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-white/70">
                       Editorial Research
                     </span>
                   </div>
                   
                   <h3 className="font-light text-4xl md:text-5xl text-white tracking-tight leading-[1.1] mb-6 max-w-md group-hover:text-gold-100 transition-all duration-200">
                     Legal Market <br/>
                     <span className="font-serif italic text-gold-400">Perspectives</span>
                   </h3>
                   <p className="text-white/50 mb-12 max-w-sm text-sm leading-relaxed tracking-wide font-light">
                     Independent research on legal markets, transactions, disputes, regulatory evolution, and professional growth.
                   </p>
                 </div>
                 
                 <Link href="/intelligence" className="group/btn inline-flex items-center mt-8 md:mt-0 px-5 py-2 text-[14px] font-normal text-gold-300 border border-gold-500/40 bg-transparent hover:bg-gold-500/10 hover:text-gold-200 transition-colors duration-200 rounded-[1px] self-start">
                    <span>Explore Intelligence</span>
                    <span className="ml-2 transform transition-transform duration-200 group-hover/btn:translate-x-1 font-light">&rarr;</span>
                 </Link>
               </div>
            </div>
            
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <IntelligenceCard category="M&A Legal Advisory" value="Perspective" subtitle="Corporate & Capital" />
              <IntelligenceCard category="Dispute Resolution" value="Briefing" subtitle="Litigation & Arbitration" />
              <IntelligenceCard category="Cross-Border Practice" value="Insights" subtitle="Regulatory Evolution" />
              <IntelligenceCard category="Legal Innovation" value="Analysis" subtitle="Practice Technology" />
            </div>
          </div>
        </div>
      </section>

      {/* 5 & 6. Network & Membership */}
      <section className="py-20 relative z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(197,160,89,0.06)_0%,_transparent_60%)] pointer-events-none" />
        <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Global Legal Network */}
            <div className="p-6 md:p-8 bg-gradient-to-br from-charcoal-900 to-black border border-white/10 shadow-xl relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(197,160,89,0.15)_0%,_transparent_70%)] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
              <div className="relative z-10">
                <span className="text-[0.65rem] uppercase tracking-[0.2em] text-gold-400 mb-3 block drop-shadow-[0_0_8px_rgba(197,160,89,0.4)]">
                  The World's Most
                </span>
                <h2 className="font-serif text-3xl md:text-4xl text-white uppercase leading-tight mb-4">
                  Influential Legal<br />Network
                </h2>
                <p className="text-white/60 mb-6 max-w-sm text-sm leading-relaxed">
                  Connect, collaborate, and build influence within a verified global legal community.
                </p>
                <div className="grid grid-cols-2 gap-y-6 gap-x-6 mb-8">
                  <div>
                    <div className="font-serif text-xl md:text-2xl text-gold-400 mb-1 drop-shadow-[0_0_10px_rgba(197,160,89,0.3)]">Verified</div>
                    <div className="text-[0.6rem] uppercase tracking-widest text-white/50">Legal Professionals</div>
                  </div>
                  <div>
                    <div className="font-serif text-xl md:text-2xl text-gold-400 mb-1 drop-shadow-[0_0_10px_rgba(197,160,89,0.3)]">Curated</div>
                    <div className="text-[0.6rem] uppercase tracking-widest text-white/50">Top-Tier Law Firms</div>
                  </div>
                  <div>
                    <div className="font-serif text-xl md:text-2xl text-gold-400 mb-1 drop-shadow-[0_0_10px_rgba(197,160,89,0.3)]">Exclusive</div>
                    <div className="text-[0.6rem] uppercase tracking-widest text-white/50">General Counsel</div>
                  </div>
                  <div>
                    <div className="font-serif text-xl md:text-2xl text-gold-400 mb-1 drop-shadow-[0_0_10px_rgba(197,160,89,0.3)]">Global</div>
                    <div className="text-[0.6rem] uppercase tracking-widest text-white/50">Cross-Border Reach</div>
                  </div>
                </div>
              </div>
              <div className="relative z-10 mt-auto">
                <CTAButton href="/network" variant="outline" showArrow>Explore Network</CTAButton>
              </div>
            </div>

            {/* Membership */}
            <div className="p-6 md:p-8 bg-gradient-to-br from-black via-charcoal-900 to-black border border-white/5 shadow-xl relative overflow-hidden flex flex-col xl:flex-row gap-8 items-center justify-between">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(197,160,89,0.08)_0%,_transparent_80%)] pointer-events-none" />
               <div className="flex-1 relative z-10 w-full">
                 <h2 className="font-serif text-3xl md:text-4xl text-white uppercase leading-tight mb-2">
                   Juris Standard<br />
                   <span className="text-gold-400 drop-shadow-[0_0_15px_rgba(197,160,89,0.5)] block mt-1">Black</span>
                 </h2>
                 <p className="text-[0.65rem] uppercase tracking-[0.25em] text-white/40 mb-6">Private Membership</p>
                 
                 <ul className="space-y-3 mb-8">
                   {['Exclusive Rankings Access', 'Private Intelligence Reports', 'Global Events & Summits', 'Members-Only Network', 'VIP Recognition', 'Early Access to Research'].map((feature, i) => (
                     <li key={i} className="flex items-center text-sm text-white/70">
                       <div className="w-1.5 h-1.5 rounded-full bg-gold-400 shadow-[0_0_8px_rgba(197,160,89,0.8)] mr-4" />
                       {feature}
                     </li>
                   ))}
                 </ul>
                 <div className="relative z-10 mt-auto">
                   <CTAButton href="/request-access" variant="outline" showArrow>Request Access</CTAButton>
                 </div>
               </div>
               
               <div className="flex-1 w-full flex justify-center xl:justify-end relative z-10 animate-float">
                 <MembershipCard />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Recognition of Excellence */}
      <section className="py-20 bg-charcoal-900/50 border-t border-white/5 relative z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(197,160,89,0.04)_0%,_transparent_60%)] pointer-events-none" />
        <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32 relative">
          <SectionHeader 
            title="Recognition of Excellence" 
            actionText="View All Awards"
            actionHref="/awards"
            icon={<Star className="w-6 h-6 text-gold-400" strokeWidth={1.5} />}
          />
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <AwardCard title="Lawyer of the Year" imageUrl="/trophies/trophy_lawyer.png" />
            <AwardCard title="Law Firm of the Year" imageUrl="/trophies/trophy_lawfirm.png" />
            <AwardCard title="40 Under 40 Rising Stars" imageUrl="/trophies/trophy_40under40.png" />
            <AwardCard title="Women Leaders in Law" imageUrl="/trophies/trophy_women.png" />
            <AwardCard title="Lifetime Achievement" imageUrl="/trophies/trophy_lifetime.png" />
            <AwardCard title="Legal Innovator" imageUrl="/trophies/trophy_innovator.png" />
          </div>
        </div>
      </section>

      {/* 7B. Flagship Digital Magazine Spotlight (Synced from Admin Magazine Manager) */}
      {homeMagazine.show && (
        <section className="py-20 border-t border-white/[0.06] bg-[#040404] relative z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(197,160,89,0.08)_0%,transparent_65%)] pointer-events-none" />
          <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center p-8 sm:p-10 lg:p-12 rounded-[3px] border border-[#C5A059]/30 bg-gradient-to-br from-[#0d0b08] via-[#070707] to-[#040404] shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/40 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4]">
                      <BookOpen className="w-3.5 h-3.5" />
                      {homeMagazine.title}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.22em] text-white/45">
                      {homeMagazine.issueLabel}
                    </span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] text-white leading-tight tracking-wide mb-4">
                    {homeMagazine.coverHeadline}
                  </h2>

                  <p className="text-sm sm:text-base text-white/65 font-light leading-relaxed max-w-2xl mb-8">
                    {homeMagazine.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/magazine"
                    className="jf-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
                  >
                    <span>Read Digital Edition</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059]/85">
                    {homeMagazine.pageCount} Curated Feature Dossiers · Interactive Spread &amp; PDF
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <Link
                  href="/magazine"
                  className="group relative w-full max-w-[300px] aspect-[3/4] rounded-[3px] border border-[#C5A059]/50 bg-[#080705] shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col justify-between p-6 hover:-translate-y-1 transition-transform duration-500"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={homeMagazine.coverImage}
                    alt={homeMagazine.coverHeadline}
                    className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/30 to-black/95" />
                  <div className="absolute inset-3 border border-[#C5A059]/40 pointer-events-none" />

                  <div className="relative z-10 text-center pb-2.5 border-b border-[#C5A059]/35">
                    <span className="block text-[7.5px] uppercase tracking-[0.26em] text-[#E3CDA4]/85">
                      Annual Flagship Volume
                    </span>
                    <span className="font-serif text-base tracking-[0.2em] text-white uppercase block mt-0.5">
                      The Juris Standard™
                    </span>
                  </div>

                  <div className="relative z-10 mt-auto">
                    <h3 className="font-serif text-lg text-white leading-snug mb-2">
                      {homeMagazine.coverHeadline}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.22em] text-[#E3CDA4]">
                      <span>Open Interactive Folio</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Insights & Editorial */}
      <section className="py-20 relative z-10">
        <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32">
          <SectionHeader 
            title="Insights & Editorial" 
            actionText="View All Publications"
            actionHref="/insights"
            icon={<Megaphone className="w-6 h-6 text-gold-400" strokeWidth={1.5} />}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {homeInsights.map((item) => (
              <InsightCard
                key={item.href}
                category={item.category}
                title={item.title}
                date={item.date}
                readTime={item.readTime}
                href={item.href}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9. Newsletter Section */}
      <section className="py-20 border-t border-white/5 relative overflow-hidden z-10">
         <div className="absolute inset-0 bg-gradient-to-br from-charcoal-900 to-black pointer-events-none" />
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_rgba(197,160,89,0.1)_0%,_transparent_60%)] pointer-events-none" />
         
         <div className="w-full px-8 md:px-16 lg:px-24 xl:px-32 relative z-10 flex flex-col lg:flex-row items-center justify-between">
           <div className="max-w-2xl mb-12 lg:mb-0 text-center lg:text-left">
             <h2 className="font-serif text-4xl md:text-5xl text-white uppercase tracking-wide mb-4 drop-shadow-sm font-light">
               Stay Ahead.<br />Stay Influential.
             </h2>
             <p className="text-neutral-400 font-light text-base max-w-md mx-auto lg:mx-0">
               Subscribe to our exclusive intelligence updates and gain the competitive edge.
             </p>
           </div>
           
           <form
             onSubmit={(e) => {
               e.preventDefault();
               if (newsletterEmail.trim().includes("@")) {
                 setNewsletterSubscribed(true);
                 setNewsletterEmail("");
               }
             }}
             className="w-full lg:w-auto flex-1 max-w-lg flex flex-col sm:flex-row gap-0 rounded-[1px] bg-transparent border border-white/10 overflow-hidden transition-all duration-200 hover:border-gold-500/30 focus-within:border-gold-500/50"
           >
             <input 
               type="email" 
               required
               value={newsletterEmail}
               onChange={(e) => {
                 setNewsletterEmail(e.target.value);
                 if (newsletterSubscribed) setNewsletterSubscribed(false);
               }}
               placeholder={
                 newsletterSubscribed
                   ? "Thank you — you are subscribed to editorial dispatches."
                   : "Enter your email address"
               }
               className="flex-1 bg-transparent border-none px-4 py-3 text-sm text-white placeholder-white/45 focus:outline-none transition-all"
               suppressHydrationWarning
             />
             <button 
               type="submit"
               className="bg-gold-500/10 text-gold-300 font-normal text-[13px] px-8 py-3 hover:bg-gold-500/20 hover:text-gold-200 transition-colors border-l border-white/10 cursor-pointer"
               suppressHydrationWarning
             >
               {newsletterSubscribed ? "Subscribed ✓" : "Subscribe"}
             </button>
           </form>
         </div>
      </section>

      <Footer />
    </main>
  );
}
