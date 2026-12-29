"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSubmissionStore } from "@/lib/submissionStore";
import { useCountryStore } from "@/lib/countryStore";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import {
  User,
  LogOut,
  LayoutDashboard,
  Globe,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";
import {
  DEFAULT_SITE_CONFIG,
  fetchSiteConfigClient,
  SiteConfig,
} from "@/lib/siteConfig";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "The Index", href: "/enter-the-index" },
  { name: "Intelligence", href: "/intelligence" },
  { name: "Magazine", href: "/magazine" },
  { name: "Network", href: "/network" },
  { name: "Awards", href: "/awards" },
  { name: "Membership", href: "/membership" },
  { name: "Insights", href: "/insights" },
  { name: "About", href: "/about" },
];

const ADMIN_EMAILS = ["jurisstandard@gmail.com"];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { setStage } = useSubmissionStore();

  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [siteCfg, setSiteCfg] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const { selectedCountry, setCountry, hasAutoDetected, setAutoDetected } =
    useCountryStore();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const countryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!hasAutoDetected) {
      fetch("/api/geo")
        .then((res) => res.json())
        .then((data) => {
          if (data.country && data.country !== "Global") {
            const code = data.country.toUpperCase();
            const map: Record<string, string> = {
              IN: "India",
              US: "USA",
              GB: "UK",
              AE: "UAE",
              SG: "Singapore",
            };
            const matched = map[code];
            if (matched) {
              setCountry(matched);
            }
          }
          setAutoDetected(true);
        })
        .catch(() => setAutoDetected(true));
    }
  }, [hasAutoDetected, setCountry, setAutoDetected]);

  useEffect(() => {
    fetchSiteConfigClient().then((cfg) => setSiteCfg(cfg));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const evaluateAdmin = async (currentUser: any) => {
      if (!currentUser) {
        setIsAdmin(false);
        return;
      }
      const email = (currentUser.email ?? "").toLowerCase();
      if (ADMIN_EMAILS.includes(email)) {
        setIsAdmin(true);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .maybeSingle();
      setIsAdmin(profile?.role?.toLowerCase() === "admin");
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      evaluateAdmin(currentUser);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      evaluateAdmin(currentUser);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
      if (
        countryRef.current &&
        !countryRef.current.contains(event.target as Node)
      ) {
        setShowCountryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setShowDropdown(false);
    setMobileMenuOpen(false);
    await supabase.auth.signOut();
    router.refresh();
  };

  const userInitials = user
    ? (user.user_metadata?.full_name || user.email || "U")
        .split(/[@.\s]/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p: string) => p[0]?.toUpperCase() ?? "")
        .join("")
    : "";

  const activeNavLinks = (
    siteCfg.navigation?.length
      ? siteCfg.navigation
      : navLinks.map((l) => ({ ...l, visible: true }))
  ).filter((l) => l.visible !== false);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b border-transparent",
        scrolled || mobileMenuOpen
          ? "bg-black/95 backdrop-blur-xl border-white/10 pb-2.5 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
          : "bg-transparent pb-3.5",
        siteCfg.announcement?.enabled
          ? "pt-0"
          : scrolled || mobileMenuOpen
            ? "pt-2.5"
            : "pt-4"
      )}
    >
      {siteCfg.announcement?.enabled && siteCfg.announcement.text && (
        <div className="w-full bg-[#0e0c08] border-b border-[#C5A059]/25 py-2 px-4 mb-2.5 flex items-center justify-center gap-3 text-center">
          {siteCfg.announcement.badge && (
            <span className="px-2 py-0.5 bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#E3CDA4] text-[0.58rem] font-bold uppercase tracking-[0.2em] rounded-[2px]">
              {siteCfg.announcement.badge}
            </span>
          )}
          <span className="text-xs text-white/80 tracking-wide font-light">
            {siteCfg.announcement.text}
          </span>
          {siteCfg.announcement.linkLabel && siteCfg.announcement.linkHref && (
            <Link
              href={siteCfg.announcement.linkHref}
              className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#C5A059] hover:text-[#E3CDA4] underline underline-offset-4"
            >
              {siteCfg.announcement.linkLabel} →
            </Link>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mx-auto max-w-[1920px] w-full px-5 sm:px-8 lg:px-10 xl:px-16 2xl:px-24 gap-3">
        {/* ── Logo ── */}
        <Link
          href="/"
          className="flex items-center group relative flex-shrink-0"
        >
          <div className="h-10 xl:h-11 w-auto relative flex-shrink-0 transition-transform duration-500 group-hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo/logo-horizontal-stacked.png"
              alt="Juris Standard"
              className="h-full w-auto object-contain drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]"
            />
            <div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{
                maskImage: 'url("/logo/logo-horizontal-stacked.png")',
                maskSize: "contain",
                maskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskImage: 'url("/logo/logo-horizontal-stacked.png")',
                WebkitMaskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
              }}
            >
              <div className="absolute inset-y-0 w-[40%] animate-glass-shine bg-gradient-to-r from-transparent via-white/80 to-transparent -skew-x-[25deg] opacity-90" />
            </div>
          </div>
        </Link>

        {/* ── Desktop Nav (lg and up — fluidly calibrated for all laptop ratios) ── */}
        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 2xl:gap-2.5 flex-shrink-0">
          {activeNavLinks.map((link) => {
            const isIndexLink = link.href === "/enter-the-index";
            const onIndexPage = pathname === "/enter-the-index";
            const isActive = pathname === link.href;

            const linkClasses = cn(
              "relative group whitespace-nowrap px-2 xl:px-2.5 py-1.5 text-[0.78rem] xl:text-[0.82rem] font-normal tracking-wide transition-colors duration-300",
              isActive ? "text-white" : "text-neutral-300 hover:text-white"
            );

            if (isIndexLink && onIndexPage) {
              return (
                <button
                  key={link.name}
                  onClick={() => {
                    setStage("welcome");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={linkClasses}
                >
                  {link.name}
                  <span className="absolute left-0 bottom-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold-500 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center" />
                </button>
              );
            }

            return (
              <Link key={link.name} href={link.href} className={linkClasses}>
                {link.name}
                <span
                  className={cn(
                    "absolute left-0 bottom-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold-500 to-transparent transition-transform duration-500 origin-center",
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </Link>
            );
          })}

          {/* ── Right Actions: Country + User + Request Access ── */}
          <div className="flex items-center gap-2.5 xl:gap-3.5 ml-2 xl:ml-4 flex-shrink-0">
            {/* Country Switcher */}
            <div className="relative" ref={countryRef}>
              <button
                onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#CBAA69]" />
                <span className="text-[0.68rem] font-medium text-white uppercase tracking-widest">
                  {selectedCountry}
                </span>
                <ChevronDown className="w-3 h-3 text-white/50" />
              </button>

              {showCountryDropdown && (
                <div className="absolute right-0 mt-3 w-40 bg-[#0a0a0a] border border-white/10 rounded-[3px] shadow-2xl py-1.5 z-50">
                  {["Global", "India", "USA", "UK", "UAE", "Singapore"].map(
                    (c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setCountry(c);
                          setShowCountryDropdown(false);
                          router.refresh();
                        }}
                        className={cn(
                          "w-full text-left px-4 py-2 text-[0.65rem] uppercase tracking-widest transition-colors cursor-pointer",
                          selectedCountry === c
                            ? "text-[#CBAA69] bg-white/5"
                            : "text-white/70 hover:text-white hover:bg-white/5"
                        )}
                      >
                        {c}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="group w-8 h-8 xl:w-9 xl:h-9 rounded-full bg-[#0a0a0a] border border-white/15 hover:border-[#CBAA69]/50 flex items-center justify-center transition-all shadow-sm hover:shadow-[0_0_15px_rgba(203,170,105,0.2)] relative overflow-hidden flex-shrink-0 cursor-pointer"
                  title={user.email || "My Account"}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#CBAA69]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="text-[0.6rem] font-bold text-white/70 group-hover:text-[#CBAA69] tracking-wider relative z-10 transition-colors">
                    {userInitials}
                  </span>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-3 w-56 bg-[#0a0a0a] border border-white/10 rounded-[3px] shadow-2xl py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-white/5">
                      <p className="text-[0.6rem] uppercase tracking-widest text-white/40">
                        Signed in as
                      </p>
                      <p className="text-xs text-[#CBAA69] tracking-wide font-medium mt-1 truncate">
                        {user.user_metadata?.full_name ||
                          user.email?.split("@")[0] ||
                          "Member"}
                      </p>
                    </div>
                    <Link
                      href="/my-juris"
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-[0.65rem] uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <User className="w-3.5 h-3.5" />
                      My Profile
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-[0.65rem] uppercase tracking-widest text-[#CBAA69]/80 hover:text-[#CBAA69] hover:bg-[#CBAA69]/5 transition-colors border-t border-white/5"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[0.65rem] uppercase tracking-widest text-red-400/80 hover:text-red-400 hover:bg-red-400/5 transition-colors border-t border-white/5 text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="text-[0.78rem] xl:text-[0.82rem] font-normal text-neutral-300 hover:text-white transition-colors tracking-wide whitespace-nowrap"
              >
                Login
              </Link>
            )}

            {siteCfg.general.showRequestAccessCta !== false && (
              <Link
                href="/request-access"
                className="group relative inline-flex items-center justify-center whitespace-nowrap px-3.5 xl:px-4.5 py-2 bg-transparent border border-gold-500/35 text-gold-300 text-[0.65rem] xl:text-[0.68rem] font-semibold uppercase tracking-widest rounded-sm overflow-hidden transition-all duration-300 hover:border-gold-400 hover:text-white hover:bg-gold-500/10"
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  {siteCfg.general.requestAccessLabel || "Request Access"}
                  <span className="transform transition-transform duration-300 group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* ── Mobile & Tablet Controls (< lg) ── */}
        <div className="flex lg:hidden items-center gap-2.5">
          {user ? (
            <Link
              href={isAdmin ? "/admin" : "/my-juris"}
              className="w-8 h-8 rounded-full bg-[#0a0a0a] border border-[#C5A059]/40 flex items-center justify-center text-[0.6rem] font-bold text-[#E3CDA4]"
            >
              {userInitials}
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-3 py-1.5 text-xs text-white/80 hover:text-white border border-white/12 rounded-[2px]"
            >
              Login
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-[2px] border border-white/15 bg-[#080808] text-[#E3CDA4] hover:border-[#C5A059]/55 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* ── Mobile & Tablet Navigation Drawer ── */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-3 border-t border-white/10 bg-[#050505]/98 backdrop-blur-2xl px-6 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {activeNavLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "px-3.5 py-2.5 rounded-[2px] text-xs uppercase tracking-[0.18em] transition-colors flex items-center justify-between",
                    active
                      ? "bg-[#C5A059]/15 border border-[#C5A059]/45 text-[#FFF4D6] font-semibold"
                      : "text-white/75 hover:bg-white/[0.04] hover:text-white"
                  )}
                >
                  <span>{link.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]/70" />
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {["Global", "India", "USA", "UK", "UAE", "Singapore"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCountry(c);
                    setMobileMenuOpen(false);
                    router.refresh();
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-widest border cursor-pointer",
                    selectedCountry === c
                      ? "bg-[#C5A059]/20 border-[#C5A059]/55 text-[#E3CDA4]"
                      : "border-white/10 text-white/55"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            {siteCfg.general.showRequestAccessCta !== false && (
              <Link
                href="/request-access"
                onClick={() => setMobileMenuOpen(false)}
                className="jf-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.18em] rounded-[2px]"
              >
                <span>
                  {siteCfg.general.requestAccessLabel || "Request Access"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {user && (
            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
              <Link
                href="/my-juris"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-widest text-white/75 hover:text-[#E3CDA4]"
              >
                My Profile
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs uppercase tracking-widest text-[#C5A059]"
                >
                  Admin Panel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs uppercase tracking-widest text-red-400 ml-auto cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
