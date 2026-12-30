"use client";

export const dynamic = "force-dynamic";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { authFetch } from "@/lib/authFetch";
import {
  DEFAULT_SITE_CONFIG,
  fetchSiteConfigClient,
  NetworkInquiry,
  SiteConfig,
} from "@/lib/siteConfig";
import {
  Save, Loader2, Check, Globe, Eye, EyeOff, ArrowUp, ArrowDown,
  Megaphone, ShieldCheck, Mail, Trash2, Copy, ExternalLink,
} from "lucide-react";

type SettingsTab = "navigation" | "portal" | "network";

function SiteSettingsInner() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as SettingsTab) || "navigation";

  const [tab, setTab] = useState<SettingsTab>(
    ["navigation", "portal", "network"].includes(initialTab) ? initialTab : "navigation"
  );
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [inquiries, setInquiries] = useState<NetworkInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cfg, inqRes] = await Promise.all([
        fetchSiteConfigClient(),
        authFetch("/api/network-inquiries"),
      ]);
      setConfig(cfg);
      if (inqRes.ok) {
        const list = await inqRes.json();
        if (Array.isArray(list)) setInquiries(list);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authFetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Save failed");
      const { config: savedCfg } = await res.json();
      setConfig(savedCfg);
      showToast("Website settings saved & published live!");
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
    setSaving(false);
  };

  const moveNavItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.navigation.length) return;
    const next = [...config.navigation];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setConfig((prev) => ({ ...prev, navigation: next }));
  };

  const toggleNavItem = (idx: number) => {
    const next = config.navigation.map((item, i) =>
      i === idx ? { ...item, visible: !item.visible } : item
    );
    setConfig((prev) => ({ ...prev, navigation: next }));
  };

  const updateInquiryStatus = async (id: string, status: NetworkInquiry["status"]) => {
    await authFetch("/api/network-inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    showToast(`Inquiry marked as ${status}.`);
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm("Delete this charter inquiry?")) return;
    await authFetch(`/api/network-inquiries?id=${id}`, { method: "DELETE" });
    setInquiries((prev) => prev.filter((i) => i.id !== id));
    showToast("Inquiry deleted.");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28">
        <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1450px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/55 text-[#E3CDA4] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Global Platform Governance
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Site, Navigation &amp; Network Control
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            Control top menu items, editorial announcement banners, submission cycle intake and Global Network charter inquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="jf-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] self-start sm:self-auto"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? "Saving..." : "Save All Settings"}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-white/[0.08] pb-4">
        {[
          { id: "navigation" as const, label: "Homepage, Navbar & Ribbon" },
          { id: "portal" as const, label: "Submissions & Edition Settings" },
          {
            id: "network" as const,
            label: `Global Network & Charter Leads (${inquiries.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-[2px] text-[11px] uppercase tracking-[0.16em] font-semibold border transition-all cursor-pointer ${
              tab === t.id
                ? "bg-[#C5A059]/18 border-[#C5A059]/60 text-white"
                : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HOMEPAGE, NAVIGATION & ANNOUNCEMENT */}
      {tab === "navigation" && (
        <div className="flex flex-col gap-6">
          {/* Homepage 6-Cards Section ("THE JURIS STANDARD INDEX™") Control */}
          <div className="bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[3px] p-6 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                  Homepage 6-Cards Section (&ldquo;The Juris Standard Index™&rdquo;)
                </h2>
                <p className="text-[11px] text-white/50 mt-1 font-light">
                  Keep this section hidden while collecting initial registrations, and unhide it in one click whenever ready (click &ldquo;Save All Settings&rdquo; above to publish).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    general: {
                      ...prev.general,
                      showHomepageIndexSection: !prev.general.showHomepageIndexSection,
                    },
                  }))
                }
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-[2px] text-[10.5px] font-bold uppercase tracking-[0.18em] border cursor-pointer ${
                  config.general.showHomepageIndexSection
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : "bg-amber-500/15 border-amber-500/40 text-amber-300"
                }`}
              >
                {config.general.showHomepageIndexSection ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Shown on Homepage (Click to Hide)</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hidden on Homepage (Click to Unhide)</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/45 mr-1">
                Individual Cards:
              </span>
              {Object.values(config.divisions)
                .sort((a, b) => (a.homepageOrder || 99) - (b.homepageOrder || 99))
                .map((d) => {
                  const shown = d.visibleOnHomepage !== false;
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          divisions: {
                            ...prev.divisions,
                            [d.slug]: {
                              ...prev.divisions[d.slug],
                              visibleOnHomepage: !shown,
                            },
                          },
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-[10px] uppercase tracking-[0.14em] border cursor-pointer ${
                        shown
                          ? "bg-[#C5A059]/14 border-[#C5A059]/45 text-[#E3CDA4]"
                          : "bg-white/[0.03] border-white/10 text-white/40 line-through"
                      }`}
                    >
                      {shown ? <Eye className="w-3 h-3 text-[#C5A059]" /> : <EyeOff className="w-3 h-3" />}
                      <span>{d.name}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Announcement Ribbon */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div className="flex items-center gap-2.5">
                <Megaphone className="w-4 h-4 text-[#C5A059]" />
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                  Top Editorial Announcement Ribbon
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    announcement: { ...prev.announcement, enabled: !prev.announcement.enabled },
                  }))
                }
                className={`px-3.5 py-1.5 rounded-[2px] text-[10px] font-bold uppercase tracking-[0.18em] border cursor-pointer ${
                  config.announcement.enabled
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : "bg-white/[0.04] border-white/15 text-white/50"
                }`}
              >
                {config.announcement.enabled ? "Enabled (Live)" : "Disabled (Hidden)"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Badge Pill Text
                </label>
                <input
                  type="text"
                  value={config.announcement.badge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, badge: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Action Link Label
                </label>
                <input
                  type="text"
                  value={config.announcement.linkLabel}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, linkLabel: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Announcement Message
                </label>
                <input
                  type="text"
                  value={config.announcement.text}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, text: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Action Link URL
                </label>
                <input
                  type="text"
                  value={config.announcement.linkHref}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      announcement: { ...prev.announcement, linkHref: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60 font-mono"
                />
              </div>
            </div>

            {/* Live Preview */}
            <div className="pt-3 border-t border-white/[0.06]">
              <span className="block text-[9.5px] uppercase tracking-[0.2em] text-white/35 mb-2">
                Ribbon Preview
              </span>
              <div className="w-full bg-[#0e0c08] border border-[#C5A059]/30 py-2 px-3 flex flex-wrap items-center justify-center gap-2.5 rounded-[2px]">
                {config.announcement.badge && (
                  <span className="px-2 py-0.5 bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#E3CDA4] text-[9px] font-bold uppercase tracking-[0.2em]">
                    {config.announcement.badge}
                  </span>
                )}
                <span className="text-[11px] text-white/80">{config.announcement.text}</span>
                {config.announcement.linkLabel && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A059] underline">
                    {config.announcement.linkLabel} →
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Navbar Menu Links Visibility & Order */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] p-6 flex flex-col gap-4">
            <div className="border-b border-white/[0.07] pb-4 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                Top Navbar Menu Links (Order &amp; Visibility)
              </h2>
              <span className="text-[10.5px] text-white/40">
                {config.navigation.filter((n) => n.visible).length} visible
              </span>
            </div>

            <div className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-[2px]">
              {config.navigation.map((item, idx) => (
                <div
                  key={item.href}
                  className="flex items-center justify-between px-4 py-2.5 bg-[#070707]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveNavItem(idx, -1)}
                        className="p-1 text-white/45 hover:text-[#C5A059] disabled:opacity-20 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === config.navigation.length - 1}
                        onClick={() => moveNavItem(idx, 1)}
                        className="p-1 text-white/45 hover:text-[#C5A059] disabled:opacity-20 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white">{item.name}</p>
                      <p className="text-[10px] font-mono text-white/35">{item.href}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleNavItem(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] text-[10px] uppercase tracking-[0.15em] border cursor-pointer ${
                      item.visible
                        ? "bg-emerald-500/12 border-emerald-500/35 text-emerald-300"
                        : "bg-white/[0.04] border-white/10 text-white/45"
                    }`}
                  >
                    {item.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{item.visible ? "Visible" : "Hidden"}</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Right CTA Button Settings */}
            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Navbar Right CTA Label
                </label>
                <input
                  type="text"
                  value={config.general.requestAccessLabel}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      general: { ...prev.general, requestAccessLabel: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    general: {
                      ...prev.general,
                      showRequestAccessCta: !prev.general.showRequestAccessCta,
                    },
                  }))
                }
                className={`px-4 py-2.5 rounded-[2px] text-[10.5px] font-semibold uppercase tracking-[0.16em] border cursor-pointer ${
                  config.general.showRequestAccessCta
                    ? "bg-[#C5A059]/15 border-[#C5A059]/45 text-[#E3CDA4]"
                    : "bg-white/[0.04] border-white/15 text-white/50"
                }`}
              >
                {config.general.showRequestAccessCta ? "CTA Button Shown" : "CTA Button Hidden"}
              </button>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBMISSIONS & PORTAL */}
      {tab === "portal" && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] p-6 md:p-8 max-w-3xl flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                Editorial Cycle &amp; Submissions Gate
              </h2>
            </div>

            <button
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  general: { ...prev.general, submissionsOpen: !prev.general.submissionsOpen },
                }))
              }
              className={`px-4 py-1.5 rounded-[2px] text-[10.5px] font-bold uppercase tracking-[0.16em] border cursor-pointer ${
                config.general.submissionsOpen
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                  : "bg-amber-500/15 border-amber-500/40 text-amber-300"
              }`}
            >
              {config.general.submissionsOpen ? "Submissions Open" : "Submissions Paused"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                Current Index Edition Year
              </label>
              <input
                type="text"
                value={config.general.editionYear}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    general: { ...prev.general, editionYear: e.target.value },
                  }))
                }
                className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                Official Editorial Support Email
              </label>
              <input
                type="email"
                value={config.general.supportEmail}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    general: { ...prev.general, supportEmail: e.target.value },
                  }))
                }
                className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                Message Displayed When Submissions Are Paused
              </label>
              <textarea
                rows={3}
                value={config.general.submissionsClosedMessage}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    general: { ...prev.general, submissionsClosedMessage: e.target.value },
                  }))
                }
                className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NETWORK PAGE & CHARTER INQUIRIES */}
      {tab === "network" && (
        <div className="flex flex-col gap-8">
          {/* Network Page Controls */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#C5A059]" />
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                  Global Legal Network Page (/network) Configuration
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href="/network"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.16em] text-[#C5A059] hover:text-[#E3CDA4]"
                >
                  <span>Preview /network</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      networkPage: {
                        ...prev.networkPage,
                        acceptingInquiries: !prev.networkPage.acceptingInquiries,
                      },
                    }))
                  }
                  className={`px-3.5 py-1.5 rounded-[2px] text-[10px] font-bold uppercase tracking-[0.16em] border cursor-pointer ${
                    config.networkPage.acceptingInquiries
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                      : "bg-white/[0.04] border-white/15 text-white/50"
                  }`}
                >
                  {config.networkPage.acceptingInquiries
                    ? "Charter Registry Active"
                    : "Registry Form Hidden"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Hero Eyebrow
                </label>
                <input
                  type="text"
                  value={config.networkPage.eyebrow}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      networkPage: { ...prev.networkPage, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Charter Status Pill
                </label>
                <input
                  type="text"
                  value={config.networkPage.charterStatusBadge}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      networkPage: { ...prev.networkPage, charterStatusBadge: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#C5A059] mb-1.5">
                  Institutional Description
                </label>
                <textarea
                  rows={2}
                  value={config.networkPage.description}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      networkPage: { ...prev.networkPage, description: e.target.value },
                    }))
                  }
                  className="w-full bg-[#050505] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]/60"
                />
              </div>
            </div>
          </div>

          {/* Charter Inquiries Inbox */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.08] bg-[#0c0c0c] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A059]" />
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                  Founding Charter &amp; Fellowship Inquiries ({inquiries.length})
                </h2>
              </div>
            </div>

            {inquiries.length === 0 ? (
              <div className="py-14 px-6 text-center text-xs text-white/45">
                No charter fellowship expressions of interest received yet. Submissions from{" "}
                <span className="text-[#C5A059] font-mono">/network</span> appear here automatically.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-medium text-white">{inq.fullName}</span>
                        <span className="text-[10px] font-mono text-[#C5A059]">{inq.id}</span>
                        <span className="px-2 py-0.5 text-[9.5px] uppercase tracking-widest bg-[#C5A059]/10 text-[#E3CDA4] border border-[#C5A059]/25 rounded-[2px]">
                          {inq.interestType}
                        </span>
                      </div>
                      <p className="text-xs text-white/65">
                        {[inq.designation, inq.organisation, inq.jurisdiction]
                          .filter(Boolean)
                          .join(" · ")}{" "}
                        — <span className="text-[#E3CDA4]">{inq.email}</span>
                      </p>
                      {inq.note && (
                        <p className="text-xs text-white/45 italic pt-1">&ldquo;{inq.note}&rdquo;</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value as NetworkInquiry["status"])
                        }
                        className="bg-[#050505] border border-white/15 text-xs text-white px-3 py-1.5 rounded-[2px] focus:outline-none focus:border-[#C5A059]"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="invited">Invited</option>
                        <option value="archived">Archived</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(inq.email);
                          showToast("Copied email address.");
                        }}
                        className="p-2 border border-white/10 hover:border-[#C5A059]/45 text-white/60 hover:text-white rounded-[2px] cursor-pointer"
                        title="Copy email"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteInquiry(inq.id)}
                        className="p-2 border border-white/10 hover:border-red-500/40 text-white/50 hover:text-red-400 rounded-[2px] cursor-pointer"
                        title="Delete inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminSiteSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-28">
          <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
        </div>
      }
    >
      <SiteSettingsInner />
    </Suspense>
  );
}
