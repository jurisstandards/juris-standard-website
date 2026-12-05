"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { authFetch } from "@/lib/authFetch";
import AdminNavLinks, { NavItem } from "@/components/admin/AdminNavLinks";
import {
  LayoutDashboard,
  FileText,
  ClipboardList,
  Users,
  ArrowLeft,
  Shield,
  Loader2,
  Layers,
  Sliders,
  BookOpen,
  ExternalLink,
  Menu,
  X,
  LogOut,
  Feather,
} from "lucide-react";

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

type StaffRole = "admin" | "editor" | "contributor";

type AuthState =
  | { status: "loading" }
  | { status: "denied" }
  | { status: "ok"; email: string; role: StaffRole };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [inquiryCount, setInquiryCount] = useState(0);
  const [editorialReviewCount, setEditorialReviewCount] = useState(0);

  const loadBadges = useCallback(async (role: StaffRole) => {
    try {
      const edRes = await authFetch("/api/admin/insights");
      if (edRes.ok) {
        const edData = await edRes.json();
        if (Array.isArray(edData.articles)) {
          setEditorialReviewCount(
            edData.articles.filter((a: any) => a.status === "review").length
          );
        }
      }

      if (role !== "admin") return;

      const [appsRes, inqRes] = await Promise.all([
        authFetch("/api/admin/applications"),
        authFetch("/api/network-inquiries"),
      ]);
      if (appsRes.ok) {
        const apps = await appsRes.json();
        if (Array.isArray(apps)) {
          setPendingCount(apps.filter((a: any) => a.status === "pending").length);
        }
      }
      if (inqRes.ok) {
        const inqs = await inqRes.json();
        if (Array.isArray(inqs)) {
          setInquiryCount(inqs.filter((i: any) => i.status === "new").length);
        }
      }
    } catch {
      // Ignore badge fetch errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user;

      if (!user) {
        router.replace("/login?redirect=/admin");
        return;
      }

      const email = user.email ?? "";
      let resolvedRole: StaffRole | null = ADMIN_EMAILS.includes(email.toLowerCase())
        ? "admin"
        : null;

      if (!resolvedRole) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();
        const r = profile?.role?.toLowerCase();
        if (r === "admin" || r === "editor" || r === "contributor") {
          resolvedRole = r;
        }
      }

      if (cancelled) return;
      if (resolvedRole) {
        setAuth({ status: "ok", email, role: resolvedRole });
        loadBadges(resolvedRole);
      } else {
        setAuth({ status: "denied" });
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [router, loadBadges]);

  // Redirect editors/contributors strictly to /admin/insights if they open another admin page
  useEffect(() => {
    if (
      auth.status === "ok" &&
      auth.role !== "admin" &&
      pathname &&
      !pathname.startsWith("/admin/insights")
    ) {
      router.replace("/admin/insights");
    }
  }, [auth, pathname, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (auth.status === "loading") {
    return (
      <div className="min-h-screen bg-[#040404] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
        <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059]/75">
          Authenticating Command Console
        </span>
      </div>
    );
  }

  if (auth.status === "denied") {
    return (
      <div className="min-h-screen bg-[#040404] text-white flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-md p-10 bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[3px] shadow-2xl">
          <Shield className="w-10 h-10 text-[#C5A059] mx-auto mb-4" strokeWidth={1.4} />
          <h1 className="text-2xl font-serif text-white mb-2">Administrative Access Required</h1>
          <p className="text-sm text-white/55 mb-8 leading-relaxed">
            Your account does not currently hold institutional administrator or editorial privileges.
          </p>
          <Link
            href="/"
            className="jf-btn-primary inline-flex items-center justify-center px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] rounded-[2px]"
          >
            Return to Website
          </Link>
        </div>
      </div>
    );
  }

  const allNavItems: NavItem[] = [
    {
      group: "Command",
      href: "/admin",
      label: "Executive Overview",
      sublabel: "KPIs, health & quick switches",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      group: "Index & Editorial",
      href: "/admin/insights",
      label: "Insights & Editorial",
      sublabel: "Articles, selection & publishing",
      icon: Feather,
      badge: editorialReviewCount,
    },
    {
      group: "Index & Editorial",
      href: "/admin/divisions",
      label: "Divisions & Categories",
      sublabel: "Order 1st/2nd/3rd & show/hide",
      icon: Layers,
    },
    {
      group: "Index & Editorial",
      href: "/admin/records",
      label: "Index Records",
      sublabel: "Publish, edit & rank entries",
      icon: FileText,
    },
    {
      group: "Index & Editorial",
      href: "/admin/applications",
      label: "Submissions Queue",
      sublabel: "Review & approve applicants",
      icon: ClipboardList,
      badge: pendingCount,
    },
    {
      group: "Website & Governance",
      href: "/admin/settings",
      label: "Site & Network Control",
      sublabel: "Navbar, banner & charter leads",
      icon: Sliders,
      badge: inquiryCount,
    },
    {
      group: "Website & Governance",
      href: "/admin/magazine",
      label: "Digital Magazine",
      sublabel: "Editorial spreads & pages",
      icon: BookOpen,
    },
    {
      group: "Website & Governance",
      href: "/admin/users",
      label: "Members & Roles",
      sublabel: "Admin, editor & contributor access",
      icon: Users,
    },
  ];

  const navItems =
    auth.role === "admin"
      ? allNavItems
      : allNavItems.filter((item) => item.href === "/admin/insights");

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans selection:bg-[#C5A059]/30">
      {/* Top Command Header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#070707]/95 backdrop-blur-xl border-b border-[#C5A059]/20 flex items-center px-5 lg:px-8 gap-4">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-white/70 hover:text-[#C5A059] border border-white/10 rounded-[2px]"
          aria-label="Toggle admin menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        <Link
          href={auth.role === "admin" ? "/admin" : "/admin/insights"}
          className="flex items-center gap-3.5"
        >
          <div className="w-[3px] h-7 bg-gradient-to-b from-[#E3CDA4] via-[#C5A059] to-[#7a6030] rounded-full" />
          <div className="flex flex-col">
            <span className="font-serif text-sm tracking-[0.22em] uppercase text-white">
              The Juris Standard™
            </span>
            <span className="text-[9.5px] uppercase tracking-[0.26em] text-[#C5A059]">
              {auth.role === "admin"
                ? "Executive Command Console"
                : "Editorial Management System"}
            </span>
          </div>
        </Link>

        {/* Quick Live Preview Links (Desktop) */}
        <div className="hidden xl:flex items-center gap-1 ml-8 pl-8 border-l border-white/10">
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/35 mr-2">
            Live View:
          </span>
          {[
            { label: "Homepage", href: "/" },
            { label: "Insights", href: "/insights" },
            { label: "About", href: "/about" },
            { label: "Law Firms", href: "/juris-index/law-firms" },
            { label: "Network", href: "/network" },
          ].map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-white/55 hover:text-[#E3CDA4] hover:bg-white/[0.04] rounded-[2px] transition-colors"
            >
              <span>{l.label}</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[10px] uppercase tracking-[0.16em] text-[#E3CDA4]">
            <Shield className="w-3 h-3 text-[#C5A059]" />
            <span className="max-w-[180px] truncate">{auth.email}</span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/10 hover:border-[#C5A059]/45 text-[10px] uppercase tracking-[0.18em] text-white/70 hover:text-white rounded-[2px] transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span className="hidden sm:inline">Live Site</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="p-2 border border-white/10 hover:border-red-500/40 text-white/50 hover:text-red-400 rounded-[2px] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 pt-16">
        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/75 z-30 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-16 left-0 bottom-0 w-68 bg-[#070707] border-r border-white/[0.08] flex flex-col z-40 transition-transform duration-200 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="flex-1 py-6 px-3.5 overflow-y-auto">
            <AdminNavLinks items={navItems} onNavigate={() => setMobileMenuOpen(false)} />
          </nav>

          <div className="p-4 border-t border-white/[0.07] bg-[#050505]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
                  Institutional CMS
                </p>
                <p className="text-[10px] text-white/40 mt-0.5">
                  Real-time Index &amp; Editorial Engine
                </p>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 lg:ml-68 min-h-[calc(100vh-64px)] bg-gradient-to-b from-[#080808] to-[#050505] relative">
          <div className="absolute top-0 right-0 w-[500px] h-[350px] bg-[radial-gradient(ellipse_at_top_right,rgba(197,160,89,0.05)_0%,transparent_70%)] pointer-events-none" />
          <div className="relative z-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
