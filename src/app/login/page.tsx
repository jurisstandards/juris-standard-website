"use client";

import { Suspense, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Check,
  Loader2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

type AuthMode = "login" | "register" | "forgot";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/my-juris";
  const initialMode =
    searchParams.get("mode") === "forgot"
      ? "forgot"
      : searchParams.get("mode") === "register"
        ? "register"
        : "login";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim();

    if (mode === "forgot") {
      try {
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          {
            redirectTo: `${origin}/reset-password`,
          }
        );

        if (resetErr) {
          setError(resetErr.message);
        } else {
          setSuccess(
            "Password recovery link dispatched. Please check your inbox (and spam folder) to set a new password."
          );
        }
      } catch (err: any) {
        setError(err?.message || "Unable to send recovery email right now.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === "login") {
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
      } else {
        setSuccess("Authentication verified. Redirecting...");
        setTimeout(() => router.push(redirectTo), 800);
      }
    } else {
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        setLoading(false);
        return;
      }

      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
      });

      if (signUpErr) {
        setError(signUpErr.message);
      } else {
        if (data?.user) {
          await supabase.from("profiles").insert({
            id: data.user.id,
            email: data.user.email,
            role: "user",
          });
        }

        setSuccess("Account registered successfully. You may now sign in.");
        setTimeout(() => switchMode("login"), 1800);
      }
    }

    setLoading(false);
  };

  const fieldClass =
    "w-full bg-[#080808] border border-white/12 text-white text-sm px-4 py-3 focus:outline-none focus:border-[#C5A059]/70 placeholder:text-white/25 rounded-[2px] transition-colors";
  const labelClass =
    "text-[10px] uppercase tracking-[0.22em] text-[#C5A059]/85 block font-semibold";

  return (
    <div className="w-full max-w-[440px] flex flex-col">
      {/* Header */}
      <div className="text-center mb-9">
        <div className="flex items-center justify-center gap-3 mb-3.5">
          <div className="w-8 h-[1px] bg-[#C5A059]/60" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-semibold">
            {mode === "forgot" ? "CREDENTIAL RECOVERY" : "MEMBER PORTAL"}
          </span>
          <div className="w-8 h-[1px] bg-[#C5A059]/60" />
        </div>
        <h1 className="font-[family-name:var(--font-display-serif)] text-3xl md:text-[2.15rem] text-[#FFFFF0] font-medium tracking-[0.04em] uppercase mb-2.5">
          {mode === "login"
            ? "Sign In"
            : mode === "register"
              ? "Create Account"
              : "Forgot Password"}
        </h1>
        <p className="text-xs sm:text-sm text-white/50 font-light max-w-sm mx-auto leading-relaxed">
          {mode === "forgot"
            ? "Enter your registered email address to receive a secure password reset link."
            : "Secure institutional access for Juris Standard applicants and members."}
        </p>
      </div>

      {/* Form Box */}
      <div className="border border-[#C5A059]/25 bg-[#050505] relative overflow-hidden rounded-[2px] shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E3CDA4]/70 to-transparent" />
        <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#C5A059]/55 pointer-events-none" />
        <span className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#C5A059]/55 pointer-events-none" />
        <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#C5A059]/55 pointer-events-none" />
        <span className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#C5A059]/55 pointer-events-none" />

        <form onSubmit={handleSubmit} className="p-7 sm:p-8 flex flex-col gap-5">
          <div>
            <label className={`${labelClass} mb-1.5`}>Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                className={`${fieldClass} pr-10`}
                placeholder="name@firm.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Mail className="w-4 h-4 text-white/25 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {mode !== "forgot" && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelClass}>Password</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-[10px] uppercase tracking-[0.16em] text-[#E3CDA4]/80 hover:text-[#FFF4D6] transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className={`${fieldClass} pr-11`}
                  placeholder="••••••••"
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
          )}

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
                <span>
                  {mode === "forgot" ? "DISPATCHING LINK..." : "AUTHENTICATING..."}
                </span>
              </>
            ) : mode === "forgot" ? (
              <>
                <KeyRound className="w-3.5 h-3.5" />
                <span>Send Recovery Link</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>
                  {mode === "login" ? "Secure Sign In" : "Register Account"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Bottom Mode Switcher */}
        <div className="border-t border-white/[0.08] bg-[#080808] px-6 py-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
          {mode === "forgot" ? (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/60 hover:text-[#E3CDA4] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Return to Sign In</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                switchMode(mode === "login" ? "register" : "login")
              }
              className="text-[10px] uppercase tracking-[0.18em] text-white/50 hover:text-[#E3CDA4] transition-colors cursor-pointer"
            >
              {mode === "login"
                ? "Don't have an account? Register"
                : "Already have an account? Sign In"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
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
          <LoginForm />
        </Suspense>
      </div>

      <Footer />
    </main>
  );
}
