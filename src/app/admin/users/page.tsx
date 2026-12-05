"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { User, Calendar, Shield, RefreshCw, Search, Loader2, Users, Check, Feather } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { authFetch } from "@/lib/authFetch";

interface Profile {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

const ROLE_OPTIONS = [
  { value: "admin", label: "Administrator" },
  { value: "editor", label: "Authorised Editor" },
  { value: "contributor", label: "Contributor" },
  { value: "user", label: "Member" },
] as const;

const roleBadgeStyle: Record<string, string> = {
  admin: "bg-[#C5A059]/18 text-[#E3CDA4] border border-[#C5A059]/45",
  editor: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35",
  contributor: "bg-sky-500/15 text-sky-300 border border-sky-500/35",
  user: "bg-white/[0.05] text-white/60 border border-white/15",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setUsers(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const changeRole = async (u: Profile, nextRole: string) => {
    if (nextRole === (u.role || "user")) return;
    const roleLabel =
      ROLE_OPTIONS.find((r) => r.value === nextRole)?.label || nextRole;
    if (!confirm(`Assign role "${roleLabel}" to ${u.email}?`)) return;
    setUpdatingId(u.id);
    try {
      const res = await authFetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: u.id, role: nextRole }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x))
        );
        showToast(`${u.email} updated to ${roleLabel}.`);
      } else {
        showToast("Failed to update role.");
      }
    } catch {
      showToast("Failed to update role.");
    }
    setUpdatingId(null);
  };

  const filtered = users.filter(
    (u) => !search || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const admins = users.filter((u) => u.role === "admin").length;
  const editors = users.filter((u) => u.role === "editor").length;
  const contributors = users.filter((u) => u.role === "contributor").length;

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/55 text-[#E3CDA4] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Access &amp; Editorial Permissions
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Members, Editors &amp; Administrators
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            {users.length} accounts &middot; {admins} administrators &middot;{" "}
            {editors} authorised editors &middot; {contributors} contributors
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.18em] text-white/75 border border-white/15 hover:border-[#C5A059]/45 hover:text-white rounded-[2px] transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Role Governance Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-[3px] bg-[#0a0a09] border border-white/[0.08]">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#E3CDA4] font-semibold mb-1">
            Administrator
          </p>
          <p className="text-xs text-white/55 font-light leading-relaxed">
            Complete institutional &amp; editorial authority, user permissions,
            settings and backups.
          </p>
        </div>
        <div className="p-4 rounded-[3px] bg-[#0a0a09] border border-white/[0.08]">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-emerald-300 font-semibold mb-1">
            Authorised Editor
          </p>
          <p className="text-xs text-white/55 font-light leading-relaxed">
            Create and edit drafts, review submissions, approve, schedule and
            publish on Insights &amp; Editorial.
          </p>
        </div>
        <div className="p-4 rounded-[3px] bg-[#0a0a09] border border-white/[0.08]">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-sky-300 font-semibold mb-1">
            Contributor
          </p>
          <p className="text-xs text-white/55 font-light leading-relaxed">
            Submit drafts for editorial review and track status. No direct
            publishing authority.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C5A059]" />
        <input
          className="w-full bg-[#0a0a0a] border border-white/12 text-white text-xs pl-11 pr-4 py-3 focus:outline-none focus:border-[#C5A059]/50 placeholder:text-white/35 rounded-[2px]"
          placeholder="Search accounts by email address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center border border-white/10 rounded-[3px] bg-[#0a0a0a]">
          <Users className="w-8 h-8 text-white/30 mx-auto mb-3" strokeWidth={1.2} />
          <p className="text-white/50 text-sm">
            {search ? "No accounts match your search." : "No accounts registered yet."}
          </p>
        </div>
      ) : (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[1fr_165px_150px_190px] gap-4 px-5 py-3.5 border-b border-white/[0.08] bg-[#0d0d0d]">
              {["Account", "Current Role", "Joined", "Assign Permission"].map((h) => (
                <div
                  key={h}
                  className="text-[10px] uppercase tracking-[0.18em] text-[#C5A059]/85 font-semibold"
                >
                  {h}
                </div>
              ))}
            </div>
            <div className="divide-y divide-white/[0.06]">
              {filtered.map((user) => {
                const currentRole = user.role || "user";
                const roleLabel =
                  ROLE_OPTIONS.find((r) => r.value === currentRole)?.label ||
                  currentRole;

                return (
                  <div
                    key={user.id}
                    className="grid grid-cols-[1fr_165px_150px_190px] gap-4 items-center px-5 py-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          currentRole === "admin"
                            ? "bg-[#C5A059]/15 border border-[#C5A059]/45"
                            : currentRole === "editor"
                            ? "bg-emerald-500/15 border border-emerald-500/35"
                            : "bg-white/[0.05] border border-white/15"
                        }`}
                      >
                        {currentRole === "admin" ? (
                          <Shield className="w-3.5 h-3.5 text-[#E3CDA4]" />
                        ) : currentRole === "editor" || currentRole === "contributor" ? (
                          <Feather className="w-3.5 h-3.5 text-emerald-300" />
                        ) : (
                          <User className="w-3.5 h-3.5 text-white/55" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-white font-medium truncate">
                          {user.email}
                        </p>
                        <p className="text-[10px] font-mono text-white/35 mt-0.5 truncate">
                          {user.id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-widest w-fit ${
                        roleBadgeStyle[currentRole] || roleBadgeStyle.user
                      }`}
                    >
                      {roleLabel}
                    </span>

                    <div className="flex items-center gap-2 text-white/55 text-xs">
                      <Calendar className="w-3.5 h-3.5 text-[#C5A059]/60 shrink-0" />
                      <span>
                        {new Date(user.created_at).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div>
                      <select
                        aria-label={`Assign role for ${user.email}`}
                        disabled={updatingId === user.id}
                        value={currentRole}
                        onChange={(e) => changeRole(user, e.target.value)}
                        className="w-full bg-[#070707] border border-white/15 hover:border-[#C5A059]/55 rounded-[2px] px-3 py-1.5 text-[11px] text-white/85 focus:outline-none cursor-pointer"
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
