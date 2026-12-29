"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
} from "lucide-react";

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [verifyingSession, setVerifyingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;

    async function resolveRecoverySession() {
      try {
        // 1. Check PKCE ?code= parameter if Supabase sent a code exchange link
        const code = searchParams.get("code");
        if (code) {
          const { data } = await supabase.auth.exchangeCodeForSession(code);
          if (mounted && data?.session) {
            setHasRecoverySession(true);
            setVerifyingSession(false);
            return;
          }
        }

        // 2. Check hash fragment (#access_token=...&refresh_token=...) if present
        if (typeof window !== "undefined" && window.location.hash) {
          const hashParams = new URLSearchParams(
            window.location.hash.replace(/^#/, "")
          );
          const access_token = hashParams.get("access_token");
          const refresh_token = hashParams.get("refresh_token");
          if (access_token && refresh_token) {
            const { data } = await supabase.auth.setSession({
              access_token,
              refresh_token,
            });
            if (mounted && data?.session) {
              setHasRecoverySession(true);
              setVerifyingSession(false);
              return;
            }
          }
        }

        // 3. Fallback to current active session
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (mounted && session) {
          setHasRecoverySession(true);
        }
      } catch {
        // Handled by UI state below
      } finally {
        if (mounted) setVerifyingSession(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (
        (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") &&
        session
      ) {
        setHasRecoverySession(true);
        setVerifyingSession(false);
      }
    });

    resolveRecoverySession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [searchParams]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Please choose a password with at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Both password fields must match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({
        password,
      });

      if (updateErr) {
        setError(updateErr.message);
      } else {
        setSuccess(
          "Your password has been updated securely. Redirecting to your portal..."
        );
        setTimeout(() => router.push("/my-juris"), 1400);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "w-full bg-[#080808] border border-white/12 text-white text-sm px-4 py-3 pr-11 focus:outline-none focus:border-[#C5A059]/70 placeholder:text-white/25 rounded-[2px] transition-colors";
  const labelClass =
    "text-[10px] uppercase tracking-[0.22em] text-[#C5A059]/85 block mb-1.5 font-semibold";

  return (
    <div className="w-full max-w-[440px] flex flex-col">
      <div className="text-center mb-9">
        <div className="flex items-center justify-center gap-3 mb-3.5">
          <div className="w-8 h-[1px] bg-[#C5A059]/60" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-semibold">
            CREDENTIAL SECURITY
          </span>
          <div className="w-8 h-[1px] bg-[#C5A059]/60" />
        </div>
        <h1 className="font-[family-name:var(--font-display-serif)] text-3xl md:text-[2.15rem] text-[#FFFFF0] font-medium tracking-[0.04em] uppercase mb-2.5">
          Reset Password
        </h1>
        <p className="text-xs sm:text-sm text-white/50 font-light max-w-sm mx-auto leading-relaxed">
          Establish a new password for your Juris Standard account.
        </p>
      </div>

      <div className="border border-[#C5A059]/25 bg-[#050505] relative overflow-hidden rounded-[2px] shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/70 to-transparent" />
        <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#C5A059]/55 pointer-events-none" />
        <span className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#C5A059]/55 pointer-events-none" />
        <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#C5A059]/55 pointer-events-none" />
        <span className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#C5A059]/55 pointer-events-none" />

        {verifyingSession ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-3">
            <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">
              Verifying Security Token...
            </p>
          </div>
        ) : !hasRecoverySession ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-11 h-11 rounded-[2px] bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center mx-auto">
              <KeyRound className="w-5 h-5 text-[#E3CDA4]" />
            </div>
            <div>
              <h2 className="font-serif text-lg text-white mb-2">
                Recovery Link Expired or Inactive
              </h2>
              <p className="text-xs text-white/55 leading-relaxed font-light">
                This password reset link is no longer active or has already been used. Please request a fresh recovery link below.
              </p>
            </div>
            <Link
              href="/login?mode=forgot"
              className="jf-btn-primary inline-flex items-center justify-center gap-2 w-full py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
            >
              <span>Request New Recovery Link</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleUpdatePassword}
            className="p-7 sm:p-8 flex flex-col gap-5"
          >
            <div>
              <label className={labelClass}>New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  className={fieldClass}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/35 hover:text-[#E3CDA4] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Confirm New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  className={fieldClass}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 text-red-300 text-xs bg-red-500/10 p-3.5 border border-red-500/25 rounded-[2px]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2.5 text-emerald-300 text-xs bg-emerald-500/10 p-3.5 border border-emerald-500/25 rounded-[2px]">
                <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span className="leading-relaxed">{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="jf-btn-primary mt-1 flex justify-center items-center gap-2.5 w-full py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>UPDATING CREDENTIALS...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Save New Password</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="border-t border-white/[0.08] bg-[#080808] px-6 py-4 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:text-[#E3CDA4] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#030303] selection:bg-[#C5A059]/30 overflow-x-hidden flex flex-col font-sans text-[#FFFFF0]">
      <Navbar />
      <div className="flex-grow flex items-center justify-center py-28 md:py-32 px-6">
        <Suspense
          fallback={
            <div className="w-full max-w-[440px] flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
            </div>
          }
        >
          <ResetPasswordInner />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
