"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, ShieldCheck, ArrowLeft, ArrowRight, Loader2, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";

export type VaultAccessState =
  | { status: "loading" }
  | { status: "authorized"; mode: "owner" | "admin"; email: string }
  | { status: "unauthenticated" }
  | { status: "forbidden"; email: string };

export function useRecordVaultAccess(recordId: string | undefined): VaultAccessState {
  const [access, setAccess] = useState<VaultAccessState>({ status: "loading" });

  const evaluate = useCallback(async () => {
    if (!recordId) return;
    setAccess({ status: "loading" });
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setAccess({ status: "unauthenticated" });
        return;
      }

      const res = await fetch(`/api/record-access?id=${encodeURIComponent(recordId)}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (!res.ok) {
        setAccess({
          status: "forbidden",
          email: session.user?.email || "",
        });
        return;
      }

      const json = await res.json();
      if (json.authorized) {
        setAccess({
          status: "authorized",
          mode: json.mode === "admin" ? "admin" : "owner",
          email: json.email || session.user?.email || "",
        });
      } else if (json.reason === "unauthenticated") {
        setAccess({ status: "unauthenticated" });
      } else {
        setAccess({
          status: "forbidden",
          email: json.email || session.user?.email || "",
        });
      }
    } catch {
      setAccess({ status: "unauthenticated" });
    }
  }, [recordId]);

  useEffect(() => {
    evaluate();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      evaluate();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [evaluate]);

  return access;
}

export function RecordVaultGate({
  recordId,
  recordName,
  assetLabel,
  backHref,
  children,
}: {
  recordId: string;
  recordName?: string;
  assetLabel: string;
  backHref: string;
  children: (ctx: { mode: "owner" | "admin"; email: string }) => React.ReactNode;
}) {
  const pathname = usePathname();
  const access = useRecordVaultAccess(recordId);

  if (access.status === "loading") {
    return (
      <div className="min-h-screen bg-[#040404] flex flex-col items-center justify-center gap-3 text-[#FFFFF0] font-sans">
        <Loader2 className="w-8 h-8 text-[#C5A059] animate-spin" />
        <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#C5A059]/80">
          Verifying Honouree Vault Credentials...
        </span>
      </div>
    );
  }

  if (access.status === "authorized") {
    return <>{children({ mode: access.mode, email: access.email })}</>;
  }

  const loginHref = `/login?redirect=${encodeURIComponent(pathname || backHref)}`;

  const handleSwitchAccount = async () => {
    await supabase.auth.signOut();
    window.location.href = loginHref;
  };

  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle Architectural Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.12)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 w-full max-w-xl bg-[#080808] border border-[#C5A059]/40 rounded-[3px] shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#8D6E35] via-[#E3CDA4] to-[#8D6E35]" />

        <div className="p-8 md:p-10 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-full border border-[#C5A059]/45 bg-[#C5A059]/10 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(197,160,89,0.18)]">
            <Lock className="w-6 h-6 text-[#E3CDA4]" strokeWidth={1.5} />
          </div>

          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold mb-2">
            The Recognition Vault™ · Restricted Credential
          </span>

          <h1 className="font-[family-name:var(--font-display-serif)] text-2xl md:text-3xl text-white uppercase tracking-[0.06em] mb-3">
            {access.status === "unauthenticated"
              ? "Honouree Sign-In Required"
              : "Restricted to Record Holder"}
          </h1>

          <p className="text-xs sm:text-sm text-white/65 leading-relaxed font-light max-w-md mb-6">
            {access.status === "unauthenticated" ? (
              <>
                The <strong className="text-[#E3CDA4] font-medium">{assetLabel}</strong>
                {recordName ? (
                  <>
                    {" "}for <strong className="text-white font-medium">{recordName}</strong>
                  </>
                ) : null}{" "}
                is exclusively accessible to its verified registered representative. Please sign in with the authorised account linked to this recognition.
              </>
            ) : (
              <>
                You are currently signed in as{" "}
                <strong className="text-[#E3CDA4] font-medium">{access.email}</strong>. To protect institutional authenticity, the{" "}
                <strong className="text-white font-medium">{assetLabel}</strong>
                {recordName ? (
                  <>
                    {" "}for <strong className="text-white font-medium">{recordName}</strong>
                  </>
                ) : null}{" "}
                can only be viewed or downloaded by its authorised record holder.
              </>
            )}
          </p>

          <div className="w-full p-4 bg-white/[0.02] border border-white/[0.07] rounded-[2px] flex items-start gap-3 text-left mb-7">
            <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
            <p className="text-[11px] text-white/50 leading-relaxed font-light">
              Public registry verification, recognition status, and official record citations remain openly accessible on the public dossier page.
            </p>
          </div>

          <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            {access.status === "unauthenticated" ? (
              <Link
                href={loginHref}
                className="jf-btn-primary flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
              >
                <span>Sign In as Record Holder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleSwitchAccount}
                className="jf-btn-primary flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign In with Authorised Account</span>
              </button>
            )}

            <Link
              href={backHref}
              className="jf-btn-outline inline-flex items-center justify-center gap-2 px-5 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] rounded-[2px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Official Record</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
