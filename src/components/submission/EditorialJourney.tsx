"use client";

import { useSubmissionStore } from "@/lib/submissionStore";
import { AnimatePresence, motion } from "framer-motion";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { WelcomeExperience } from "./stages/WelcomeExperience";
import { TrackSelection } from "./stages/TrackSelection";
import { ProgrammeSelection } from "./stages/ProgrammeSelection";
import { EditorialProfile } from "./stages/EditorialProfile";
import { ReviewSubmission } from "./stages/ReviewSubmission";
import { ConfirmationScreen } from "./stages/ConfirmationScreen";
import { SidebarStepper } from "./SidebarStepper";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Landmark,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DEFAULT_SITE_CONFIG, fetchSiteConfigClient } from "@/lib/siteConfig";
import {
  DirectDivisionApplyMeta,
  resolveDirectDivision,
} from "@/lib/directApplyLinks";

interface EditorialJourneyProps {
  /** Optional direct division slug from `/apply/[division]` */
  initialDivisionSlug?: string;
}

type InlineAuthTab = "register" | "login" | "forgot";

function EditorialJourneyInner({ initialDivisionSlug }: EditorialJourneyProps) {
  const searchParams = useSearchParams();
  const queryTrack =
    searchParams.get("track") || searchParams.get("division") || undefined;

  const directDivision: DirectDivisionApplyMeta | null = resolveDirectDivision(
    initialDivisionSlug || queryTrack
  );

  const {
    currentStage,
    selectedTrack,
    setTrack,
    setStage,
    updateProfileData,
    profileData,
    reset,
  } = useSubmissionStore();

  const [authChecked, setAuthChecked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [submissionsOpen, setSubmissionsOpen] = useState(true);
  const [closedMessage, setClosedMessage] = useState(
    DEFAULT_SITE_CONFIG.general.submissionsClosedMessage
  );

  // Inline Auth Gate State (for seamless 1-step registration/login right on forwarded links!)
  const [authTab, setAuthTab] = useState<InlineAuthTab>(
    directDivision ? "register" : "login"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Sync pre-selected division whenever arriving via `/apply/[division]` or `?track=...`
  useEffect(() => {
    if (!directDivision) return;
    const state = useSubmissionStore.getState();

    // If user previously completed a different submission, clear first
    if (state.currentStage === "confirmation") {
      useSubmissionStore.persist.clearStorage();
      reset();
    }

    const latest = useSubmissionStore.getState();
    if (latest.selectedTrack !== directDivision.track) {
      setTrack(directDivision.track);
      setStage("programme_selection");
    } else if (
      latest.currentStage === "welcome" ||
      latest.currentStage === "track_selection"
    ) {
      setStage("programme_selection");
    }
  }, [directDivision, reset, setStage, setTrack]);

  // Pre-fill applicant email (and full name if provided) into form store once authenticated
  const syncUserIntoDossier = (userObj: any, fallbackName?: string) => {
    if (!userObj) return;
    const currentIdentity = useSubmissionStore.getState().profileData.identity;
    const patch: Record<string, string> = {};
    if (!currentIdentity.email && userObj.email) {
      patch.email = userObj.email;
    }
    const resolvedName =
      fallbackName || userObj.user_metadata?.full_name || "";
    if (!currentIdentity.fullName && resolvedName) {
      patch.fullName = resolvedName;
    }
    if (Object.keys(patch).length > 0) {
      updateProfileData("identity", patch);
    }
  };

  useEffect(() => {
    fetchSiteConfigClient().then((cfg) => {
      setSubmissionsOpen(cfg.general.submissionsOpen !== false);
      if (cfg.general.submissionsClosedMessage) {
        setClosedMessage(cfg.general.submissionsClosedMessage);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      const logged = !!session?.user;
      setIsLoggedIn(logged);
      if (session?.user) {
        syncUserIntoDossier(session.user);
      }
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const logged = !!session?.user;
      setIsLoggedIn(logged);
      if (session?.user) {
        syncUserIntoDossier(session.user);
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (
      isLoggedIn &&
      !directDivision &&
      useSubmissionStore.getState().currentStage === "confirmation"
    ) {
      useSubmissionStore.persist.clearStorage();
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const handleInlineAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setAuthBusy(true);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    try {
      if (authTab === "forgot") {
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          { redirectTo: `${origin}/reset-password` }
        );
        if (resetErr) {
          setAuthError(resetErr.message);
        } else {
          setAuthSuccess(
            "Password reset link sent to your email. Once updated, sign in here to continue directly into your form."
          );
        }
        setAuthBusy(false);
        return;
      }

      if (authTab === "login") {
        const { data, error: signInErr } =
          await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });

        if (signInErr) {
          setAuthError(signInErr.message);
        } else if (data?.user) {
          syncUserIntoDossier(data.user);
          if (directDivision) {
            setTrack(directDivision.track);
            setStage("programme_selection");
          }
          setIsLoggedIn(true);
        }
      } else {
        // Inline 1-Step Account Creation -> Instant Form Unlock!
        if (password.length < 6) {
          setAuthError("Please choose a password of at least 6 characters.");
          setAuthBusy(false);
          return;
        }

        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: trimmedName
            ? { data: { full_name: trimmedName } }
            : undefined,
        });

        if (signUpErr) {
          // Helpful hint if they already have an account
          if (
            signUpErr.message.toLowerCase().includes("already registered") ||
            signUpErr.message.toLowerCase().includes("already exists")
          ) {
            setAuthTab("login");
            setAuthError(
              "This email already has an account. Please enter your password below to sign in (or click Forgot Password)."
            );
          } else {
            setAuthError(signUpErr.message);
          }
          setAuthBusy(false);
          return;
        }

        if (data?.user) {
          try {
            await supabase.from("profiles").insert({
              id: data.user.id,
              email: data.user.email,
              role: "user",
            });
          } catch {
            // Ignore duplicate profile insert
          }
        }

        if (data?.session) {
          syncUserIntoDossier(data.user, trimmedName);
          if (directDivision) {
            setTrack(directDivision.track);
            setStage("programme_selection");
          }
          setIsLoggedIn(true);
        } else {
          // Attempt immediate sign-in (succeeds automatically when email confirmation is off)
          const { data: loginData } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });
          if (loginData?.session) {
            syncUserIntoDossier(loginData.user, trimmedName);
            if (directDivision) {
              setTrack(directDivision.track);
              setStage("programme_selection");
            }
            setIsLoggedIn(true);
          } else {
            setAuthSuccess(
              "Account created! Please verify the confirmation link sent to your email, then click Sign In to continue."
            );
            setAuthTab("login");
          }
        }
      }
    } catch (err: any) {
      setAuthError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const showSidebar =
    currentStage !== "welcome" && currentStage !== "confirmation";

  if (!authChecked) {
    return (
      <div className="juris-form min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Submissions paused by Admin
  if (!submissionsOpen) {
    return (
      <div className="juris-form min-h-screen flex items-center justify-center px-6 relative z-10">
        <div className="w-full max-w-md bg-gradient-to-b from-[#110e09] to-[#060605] border border-[#C5A059]/30 rounded-[2px] p-10 shadow-[0_30px_80px_rgba(0,0,0,0.85)] text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/70 to-transparent" />
          <div className="w-14 h-14 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-6 h-6 text-[#E3CDA4]" strokeWidth={1.5} />
          </div>
          <h2 className="font-[family-name:var(--font-display-serif)] text-2xl text-white mb-3 tracking-wide uppercase">
            Editorial Cycle Paused
          </h2>
          <p className="text-white/60 text-sm font-light leading-relaxed mb-8">
            {closedMessage}
          </p>
          <Link
            href="/juris-index"
            className="jf-btn-primary inline-flex items-center justify-center gap-3 w-full py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] rounded-[2px]"
          >
            Explore The Index <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PROFESSIONAL INLINE CREDENTIAL & INVITATION GATE (ZERO REDIRECT FRICTION!)
  // ══════════════════════════════════════════════════════════════════════════
  if (!isLoggedIn) {
    const targetTitle = directDivision
      ? directDivision.title
      : "The Juris Standard Index™";
    const fieldClass =
      "w-full bg-[#070707] border border-white/15 focus:border-[#C5A059] text-white text-sm px-4 py-3 rounded-[2px] placeholder:text-white/25 focus:outline-none transition-colors";
    const labelClass =
      "block text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold mb-1.5";

    return (
      <div className="juris-form min-h-screen flex items-center justify-center pt-28 pb-16 px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 rounded-[3px] border border-[#C5A059]/35 bg-gradient-to-b from-[#0e0c08]/98 via-[#070706]/98 to-[#040404]/98 shadow-[0_35px_100px_rgba(0,0,0,0.92)] overflow-hidden relative"
        >
          <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/80 to-transparent pointer-events-none" />
          <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C5A059]/65 pointer-events-none" />
          <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C5A059]/65 pointer-events-none" />
          <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C5A059]/65 pointer-events-none" />
          <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C5A059]/65 pointer-events-none" />

          {/* LEFT 6 COLUMNS: Official Division Invitation Context */}
          <div className="lg:col-span-6 p-7 sm:p-10 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-between bg-[radial-gradient(ellipse_at_top_left,rgba(197,160,89,0.10)_0%,transparent_70%)]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#C5A059]/14 border border-[#C5A059]/35 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3CDA4] mb-5">
                <Landmark className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>
                  {directDivision
                    ? `Division ${directDivision.num} · Direct Portal`
                    : "Official Submission Portal"}
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl text-[#FFFFF0] uppercase tracking-[0.04em] leading-snug mb-3">
                {targetTitle}
              </h1>

              <p className="font-[family-name:var(--font-editorial-serif)] italic text-base sm:text-lg text-[#E3CDA4]/85 mb-5">
                {directDivision
                  ? directDivision.tagline
                  : "Official recognition dossier intake for law firms, practitioners, and legal innovators."}
              </p>

              <p className="text-xs sm:text-[13px] text-white/65 font-light leading-relaxed mb-7">
                To safeguard confidentiality and link your recognition credentials exclusively to you, complete a 10-second account verification on the right. Your{" "}
                <strong className="text-white font-medium">
                  {targetTitle}
                </strong>{" "}
                application form opens immediately on this page.
              </p>

              <div className="space-y-3">
                {[
                  {
                    title: "Direct Form Unlock (No Re-Navigation)",
                    desc: directDivision
                      ? `Pre-selected for ${directDivision.title} — opens directly at your practice & profile form.`
                      : "Instant access to the 4-stage editorial submission studio.",
                  },
                  {
                    title: "Auto-Saved Progress & Encrypted Uploads",
                    desc: "Resume your dossier anytime and securely attach photographs, logos, or CVs.",
                  },
                  {
                    title: "Owner-Locked Certificate & Share Card",
                    desc: "Upon approval, only your verified account can download your Official Certificate.",
                  },
                ].map((b, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-[2px] bg-white/[0.02] border border-white/[0.06]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-xs font-medium text-white">
                        {b.title}
                      </span>
                      <span className="block text-[11px] text-white/55 font-light mt-0.5 leading-relaxed">
                        {b.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/[0.07] flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/45">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-[#C5A059]" />
                Confidential Intake
              </span>
              <Link
                href="/methodology"
                className="text-[#E3CDA4] hover:text-white transition-colors"
              >
                Methodology →
              </Link>
            </div>
          </div>

          {/* RIGHT 6 COLUMNS: Instant Inline Register / Sign In / Forgot Password */}
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-[#050505]">
            {/* Mode Switcher Tabs */}
            {authTab !== "forgot" && (
              <div className="grid grid-cols-2 rounded-[2px] border border-white/12 bg-[#0a0a0a] p-1 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("register");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className={cn(
                    "py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] rounded-[2px] transition-all cursor-pointer",
                    authTab === "register"
                      ? "bg-[#C5A059]/20 text-[#FFF4D6] border border-[#C5A059]/50"
                      : "text-white/50 hover:text-white"
                  )}
                >
                  New Applicant
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className={cn(
                    "py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] rounded-[2px] transition-all cursor-pointer",
                    authTab === "login"
                      ? "bg-[#C5A059]/20 text-[#FFF4D6] border border-[#C5A059]/50"
                      : "text-white/50 hover:text-white"
                  )}
                >
                  Existing Account
                </button>
              </div>
            )}

            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.22em] text-[#C5A059] mb-1">
                <Sparkles className="w-3 h-3" />
                {authTab === "register"
                  ? "Step 1 · Quick Applicant Verification"
                  : authTab === "login"
                    ? "Member & Applicant Sign In"
                    : "Password Recovery"}
              </span>
              <h2 className="font-serif text-xl sm:text-2xl text-white">
                {authTab === "register"
                  ? "Create Credentials & Begin Form"
                  : authTab === "login"
                    ? "Sign In to Open Your Form"
                    : "Reset Your Password"}
              </h2>
            </div>

            <form onSubmit={handleInlineAuth} className="space-y-4">
              {authTab === "register" && (
                <div>
                  <label className={labelClass}>
                    Your Name / Primary Contact
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adv. Rajesh Sharma / Managing Partner"
                    className={fieldClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>Official Email Address *</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@firm.com"
                    className={`${fieldClass} pr-10`}
                  />
                  <Mail className="w-4 h-4 text-white/25 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {authTab !== "forgot" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
                      {authTab === "register"
                        ? "Create Password *"
                        : "Password *"}
                    </label>
                    {authTab === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab("forgot");
                          setAuthError("");
                          setAuthSuccess("");
                        }}
                        className="text-[9.5px] uppercase tracking-[0.16em] text-[#E3CDA4]/80 hover:text-white cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        authTab === "register"
                          ? "Minimum 6 characters"
                          : "••••••••"
                      }
                      className={`${fieldClass} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/35 hover:text-[#E3CDA4] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {authError && (
                <div className="flex items-start gap-2.5 text-red-300 text-xs bg-red-500/10 p-3.5 border border-red-500/25 rounded-[2px]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span className="leading-relaxed">{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="flex items-start gap-2.5 text-emerald-300 text-xs bg-emerald-500/10 p-3.5 border border-emerald-500/25 rounded-[2px]">
                  <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  <span className="leading-relaxed">{authSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="jf-btn-primary w-full flex items-center justify-center gap-2.5 py-4 px-6 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] mt-2"
              >
                {authBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying &amp; Opening Form...</span>
                  </>
                ) : authTab === "forgot" ? (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Send Recovery Link</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>
                      {directDivision
                        ? `Continue to ${directDivision.shortTitle} Form`
                        : "Continue to Application Form"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {authTab === "forgot" && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("login");
                      setAuthError("");
                      setAuthSuccess("");
                    }}
                    className="text-[10px] uppercase tracking-[0.18em] text-white/55 hover:text-[#E3CDA4] cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                </div>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="juris-form flex-1 w-full flex flex-col relative">
      {/* Sidebar Stepper */}
      <SidebarStepper />

      {/* Main Content Area */}
      <div
        className={cn(
          "flex-1 flex flex-col w-full relative",
          showSidebar ? "lg:pl-[280px] xl:pl-[320px]" : ""
        )}
      >
        {/* Active Direct-Link Division Indicator Strip when inside Form */}
        {directDivision && showSidebar && (
          <div className="w-full pt-20 lg:pt-24 px-6 lg:px-12 max-w-[1400px] mx-auto -mb-16 relative z-20">
            <div className="inline-flex flex-wrap items-center gap-3 px-3.5 py-1.5 rounded-[2px] bg-[#C5A059]/12 border border-[#C5A059]/35 text-[10px] uppercase tracking-[0.2em] text-[#E3CDA4]">
              <Sparkles className="w-3 h-3 text-[#C5A059]" />
              <span>
                Direct Portal: <strong>{directDivision.title}</strong>
              </span>
              {profileData.identity.email && (
                <span className="text-white/50 hidden sm:inline">
                  · Signed in as {profileData.identity.email}
                </span>
              )}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {currentStage === "welcome" && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="w-full flex-1 flex flex-col"
            >
              <WelcomeExperience />
            </motion.div>
          )}

          {currentStage === "track_selection" && (
            <motion.div
              key="track"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="w-full min-h-screen"
            >
              <TrackSelection />
            </motion.div>
          )}

          {currentStage === "programme_selection" && (
            <motion.div
              key="programme"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="w-full min-h-screen"
            >
              <ProgrammeSelection />
            </motion.div>
          )}

          {currentStage === "editorial_profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="w-full min-h-screen"
            >
              <EditorialProfile />
            </motion.div>
          )}

          {currentStage === "review" && (
            <motion.div
              key="review"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="w-full min-h-screen"
            >
              <ReviewSubmission />
            </motion.div>
          )}

          {currentStage === "confirmation" && (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="w-full min-h-screen"
            >
              <ConfirmationScreen />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function EditorialJourney(props: EditorialJourneyProps) {
  return (
    <Suspense
      fallback={
        <div className="juris-form min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <EditorialJourneyInner {...props} />
    </Suspense>
  );
}
