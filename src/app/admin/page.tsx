"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { authFetch } from "@/lib/authFetch";
import { supabase } from "@/lib/supabase";
import {
  DEFAULT_SITE_CONFIG,
  DivisionSlug,
  fetchSiteConfigClient,
  SiteConfig,
} from "@/lib/siteConfig";
import {
  FileText, ClipboardList, Users, Clock, CheckCircle2,
  AlertCircle, ArrowRight, Building2, RefreshCw, Layers,
  Sliders, ExternalLink, Globe, Sparkles, ToggleLeft, ToggleRight, Check,
} from "lucide-react";

interface Stats {
  totalRecords: number;
  activeRecords: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  totalUsers: number;
  newInquiries: number;
}

interface RecentApp {
  id: string;
  firm_name: string;
  firm_type: string;
  status: string;
  submitted_at: string;
  applying_for_division: string;
}

interface RecentRecord {
  id: string;
  name: string;
  division: string;
  category: string;
  year: string;
  status: string;
  is_visible?: boolean;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  approved: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  rejected: "bg-red-500/15 text-red-300 border border-red-500/30",
  on_hold: "bg-sky-500/15 text-sky-300 border border-sky-500/30",
  active: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  inactive: "bg-white/[0.06] text-white/55 border border-white/15",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalRecords: 0,
    activeRecords: 0,
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    totalUsers: 0,
    newInquiries: 0,
  });
  const [allRecords, setAllRecords] = useState<RecentRecord[]>([]);
  const [recentApps, setRecentApps] = useState<RecentApp[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [recordsRes, appsRes, cfg, inqRes, profilesRes] = await Promise.all([
        fetch("/api/admin/records"),
        authFetch("/api/admin/applications"),
        fetchSiteConfigClient(),
        authFetch("/api/network-inquiries"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
      ]);

      const records = await recordsRes.json();
      const apps = await appsRes.json();
      const inqs = inqRes.ok ? await inqRes.json() : [];

      const safeApps: RecentApp[] = Array.isArray(apps) ? apps : [];
      const safeRecords: RecentRecord[] = Array.isArray(records) ? records : [];
      const safeInqs: any[] = Array.isArray(inqs) ? inqs : [];

      setSiteConfig(cfg);
      setAllRecords(safeRecords);
      setStats({
        totalRecords: safeRecords.length,
        activeRecords: safeRecords.filter((r) => r.status === "active" && r.is_visible !== false).length,
        totalApplications: safeApps.length,
        pendingApplications: safeApps.filter((a) => a.status === "pending").length,
        approvedApplications: safeApps.filter((a) => a.status === "approved").length,
        totalUsers: profilesRes.count ?? 0,
        newInquiries: safeInqs.filter((i) => i.status === "new").length,
      });
      setRecentApps(safeApps.slice(0, 6));
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const quickToggleSetting = async (key: "submissions" | "announcement") => {
    setToggling(key);
    try {
      const next: SiteConfig = structuredClone(siteConfig);
      if (key === "submissions") {
        next.general.submissionsOpen = !next.general.submissionsOpen;
      } else {
        next.announcement.enabled = !next.announcement.enabled;
      }
      const res = await authFetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        const { config } = await res.json();
        setSiteConfig(config);
        showToast(
          key === "submissions"
            ? `Submissions portal ${config.general.submissionsOpen ? "opened" : "paused"}.`
            : `Top announcement banner ${config.announcement.enabled ? "enabled" : "hidden"}.`
        );
      }
    } catch (e) {
      console.error(e);
    }
    setToggling(null);
  };

  const statCards = [
    {
      label: "Published Records",
      sub: `${stats.activeRecords} publicly visible`,
      value: stats.totalRecords,
      icon: FileText,
      link: "/admin/records",
      accent: "border-[#C5A059]/35 hover:border-[#C5A059]/70",
      numColor: "text-[#E3CDA4]",
    },
    {
      label: "Pending Applications",
      sub: stats.pendingApplications > 0 ? "Awaiting editorial decision" : "Queue clear",
      value: stats.pendingApplications,
      icon: Clock,
      link: "/admin/applications",
      accent:
        stats.pendingApplications > 0
          ? "border-amber-400/45 hover:border-amber-400/80"
          : "border-white/10 hover:border-white/25",
      numColor: stats.pendingApplications > 0 ? "text-amber-300" : "text-white",
    },
    {
      label: "Approved Submissions",
      sub: `Out of ${stats.totalApplications} total`,
      value: stats.approvedApplications,
      icon: CheckCircle2,
      link: "/admin/applications",
      accent: "border-emerald-500/30 hover:border-emerald-400/60",
      numColor: "text-emerald-300",
    },
    {
      label: "Network Inquiries",
      sub: "Charter fellowship registry",
      value: stats.newInquiries,
      icon: Globe,
      link: "/admin/settings?tab=network",
      accent: "border-[#C5A059]/25 hover:border-[#C5A059]/60",
      numColor: "text-[#E3CDA4]",
    },
    {
      label: "Registered Accounts",
      sub: "Portal members & admins",
      value: stats.totalUsers,
      icon: Users,
      link: "/admin/users",
      accent: "border-white/10 hover:border-white/30",
      numColor: "text-white",
    },
  ];

  const divisionSlugs = Object.keys(siteConfig.divisions) as DivisionSlug[];

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1600px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/55 text-[#E3CDA4] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.07]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Institutional Operations · {siteConfig.general.editionYear} Cycle
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-normal text-white tracking-wide">
            Executive Command Overview
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            Control division category order, show/hide bands, review submissions and manage live platform settings.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/admin/divisions"
            className="jf-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Manage Division Bands</span>
          </Link>
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.18em] text-white/75 bg-white/[0.03] border border-white/15 hover:border-[#C5A059]/45 hover:text-white transition-all rounded-[2px] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.link}
              className={`group relative p-5 rounded-[3px] border bg-gradient-to-b from-[#0f0f0f] to-[#080808] ${card.accent} transition-all duration-200 hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]`}
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                  {card.label}
                </span>
                <div className="w-8 h-8 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/25 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#C5A059]" strokeWidth={1.6} />
                </div>
              </div>
              <p className={`font-serif text-3xl ${card.numColor} mb-1.5`}>
                {loading ? "—" : card.value}
              </p>
              <div className="flex items-center justify-between text-[11px] text-white/40">
                <span className="truncate">{card.sub}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]/50 group-hover:text-[#E3CDA4] group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Live Platform Switches + Quick Actions Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        {/* Switch 1: Submissions Portal */}
        <div className="p-5 rounded-[3px] bg-[#0b0b0b] border border-white/10 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold block mb-1">
              Submissions Portal
            </span>
            <p className="text-sm text-white font-medium">
              {siteConfig.general.submissionsOpen ? "Accepting Applications" : "Submissions Paused"}
            </p>
            <p className="text-[11px] text-white/40 mt-0.5">
              Controls /enter-the-index intake gate
            </p>
          </div>
          <button
            type="button"
            disabled={toggling === "submissions"}
            onClick={() => quickToggleSetting("submissions")}
            className="text-[#C5A059] hover:text-[#E3CDA4] transition-colors cursor-pointer shrink-0"
            title="Toggle submissions open/paused"
          >
            {siteConfig.general.submissionsOpen ? (
              <ToggleRight className="w-9 h-9 text-emerald-400" strokeWidth={1.5} />
            ) : (
              <ToggleLeft className="w-9 h-9 text-white/35" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Switch 2: Top Announcement Banner */}
        <div className="p-5 rounded-[3px] bg-[#0b0b0b] border border-white/10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold block mb-1">
              Top Editorial Ribbon
            </span>
            <p className="text-sm text-white font-medium">
              {siteConfig.announcement.enabled ? "Live Across Website" : "Currently Hidden"}
            </p>
            <p className="text-[11px] text-white/40 mt-0.5 truncate">
              {siteConfig.announcement.text}
            </p>
          </div>
          <button
            type="button"
            disabled={toggling === "announcement"}
            onClick={() => quickToggleSetting("announcement")}
            className="text-[#C5A059] hover:text-[#E3CDA4] transition-colors cursor-pointer shrink-0"
            title="Toggle announcement ribbon"
          >
            {siteConfig.announcement.enabled ? (
              <ToggleRight className="w-9 h-9 text-[#C5A059]" strokeWidth={1.5} />
            ) : (
              <ToggleLeft className="w-9 h-9 text-white/35" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Customize Site Controls CTA */}
        <Link
          href="/admin/settings"
          className="p-5 rounded-[3px] bg-gradient-to-r from-[#C5A059]/12 to-[#0b0b0b] border border-[#C5A059]/30 hover:border-[#C5A059]/60 flex items-center justify-between gap-4 group transition-all"
        >
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold block mb-1">
              Full Website Control
            </span>
            <p className="text-sm text-white font-medium">
              Navigation, Banner &amp; Network Settings
            </p>
            <p className="text-[11px] text-white/45 mt-0.5">
              Toggle menu links, edit ribbon text &amp; view charter leads
            </p>
          </div>
          <Sliders className="w-5 h-5 text-[#C5A059] group-hover:rotate-12 transition-transform shrink-0" />
        </Link>
      </div>

      {/* 6 Divisions Control Matrix */}
      <div className="mb-8 bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-white/[0.07] bg-[#0c0c0c]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-white">
              Six Index Divisions — Category &amp; Band Control Matrix
            </h2>
          </div>
          <Link
            href="/admin/divisions"
            className="text-[11px] uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#E3CDA4] font-semibold"
          >
            Open Division Layout Studio →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-white/[0.06]">
          {divisionSlugs.map((slug) => {
            const div = siteConfig.divisions[slug];
            const orderedBands = [...div.bands].sort((a, b) => a.order - b.order);
            const visibleCount = orderedBands.filter((b) => b.visible).length;
            const recCount = allRecords.filter((r) =>
              (r.division || "").toLowerCase().startsWith(div.name.replace("™", "").toLowerCase())
            ).length;

            return (
              <div key={slug} className="bg-[#090909] p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-serif text-base text-white">{div.name}</h3>
                      <p className="text-[10.5px] text-white/40 mt-0.5">
                        {recCount} DB records · {visibleCount}/{orderedBands.length} bands visible
                      </p>
                    </div>
                    <a
                      href={div.publicPath}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-white/40 hover:text-[#C5A059] border border-white/[0.07] hover:border-[#C5A059]/40 rounded-[2px] transition-colors"
                      title="Open public page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Current ordered bands preview */}
                  <div className="flex flex-col gap-1.5">
                    {orderedBands.map((b, idx) => (
                      <div
                        key={b.id}
                        className={`flex items-center justify-between px-3 py-1.5 rounded-[2px] text-xs border ${
                          b.visible
                            ? "bg-white/[0.02] border-white/[0.06] text-white/80"
                            : "bg-black/40 border-white/[0.03] text-white/30 line-through"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] font-mono text-[#C5A059]">
                            #{idx + 1}
                          </span>
                          <span className="truncate">{b.title}</span>
                        </div>
                        <span
                          className={`text-[9.5px] uppercase tracking-widest px-1.5 py-0.5 rounded-[2px] ${
                            b.visible
                              ? "text-emerald-400/90 bg-emerald-500/10"
                              : "text-white/30 bg-white/[0.04]"
                          }`}
                        >
                          {b.visible ? "Shown" : "Hidden"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                  <Link
                    href={`/admin/divisions?div=${slug}`}
                    className="text-[10.5px] uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#E3CDA4] font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Reorder / Show-Hide</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link
                    href={`/admin/records?division=${encodeURIComponent(div.divisionDbValue)}`}
                    className="text-[10.5px] uppercase tracking-[0.16em] text-white/45 hover:text-white"
                  >
                    Records →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Split: Recent Submissions + Recent Published Records */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] bg-[#0c0c0c]">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="w-4 h-4 text-[#C5A059]" strokeWidth={1.6} />
              <p className="text-xs uppercase tracking-[0.2em] text-white font-semibold">
                Recent Applications
              </p>
            </div>
            <Link
              href="/admin/applications"
              className="text-[10.5px] uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#E3CDA4]"
            >
              Review Queue →
            </Link>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {loading ? (
              <div className="px-5 py-10 text-center text-white/45 text-xs">Loading submissions...</div>
            ) : recentApps.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Building2 className="w-6 h-6 text-white/30 mx-auto mb-2" strokeWidth={1.2} />
                <p className="text-white/45 text-xs">No applications submitted yet.</p>
              </div>
            ) : (
              recentApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/90 font-medium truncate">{app.firm_name}</p>
                    <p className="text-[10.5px] uppercase tracking-[0.15em] text-white/45 mt-0.5 truncate">
                      {app.applying_for_division}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-[2px] text-[10px] uppercase tracking-widest whitespace-nowrap ${
                      statusColors[app.status] || "text-white/60"
                    }`}
                  >
                    {app.status.replace("_", " ")}
                  </span>
                  <span className="text-[11px] text-white/40 whitespace-nowrap">
                    {new Date(app.submitted_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Records */}
        <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] bg-[#0c0c0c]">
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-[#C5A059]" strokeWidth={1.6} />
              <p className="text-xs uppercase tracking-[0.2em] text-white font-semibold">
                Recently Published Records
              </p>
            </div>
            <Link
              href="/admin/records"
              className="text-[10.5px] uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#E3CDA4]"
            >
              Manage Records →
            </Link>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {loading ? (
              <div className="px-5 py-10 text-center text-white/45 text-xs">Loading records...</div>
            ) : allRecords.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <FileText className="w-6 h-6 text-white/30 mx-auto mb-2" strokeWidth={1.2} />
                <p className="text-white/45 text-xs">No published records yet.</p>
              </div>
            ) : (
              allRecords
                .slice(-6)
                .reverse()
                .map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/90 font-medium truncate">{rec.name}</p>
                      <p className="text-[10.5px] uppercase tracking-[0.15em] text-white/45 mt-0.5 truncate">
                        {rec.division} · {rec.category} · {rec.year}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-[2px] text-[10px] uppercase tracking-widest whitespace-nowrap ${
                        statusColors[rec.status] || "text-white/60"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
