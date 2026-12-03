"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { User, Calendar, Shield, RefreshCw, Search, Loader2, Users, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { authFetch } from "@/lib/authFetch";

interface Profile {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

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

  const toggleRole = async (u: Profile) => {
    const nextRole = u.role === "admin" ? "user" : "admin";
    if (!confirm(`Change role for ${u.email} to "${nextRole}"?`)) return;
    setUpdatingId(u.id);
    try {
      const res = await authFetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: u.id, role: nextRole }),
      });
      if (res.ok) {
        setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x)));
        showToast(`${u.email} is now ${nextRole}.`);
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
  const regular = users.length - admins;

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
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
            Access &amp; Permissions
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Members &amp; Administrators
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            {users.length} registered accounts · {admins} administrators · {regular} members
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
          <div className="min-w-[680px]">
            <div className="grid grid-cols-[1fr_140px_160px_140px] gap-4 px-5 py-3.5 border-b border-white/[0.08] bg-[#0d0d0d]">
              {["Account", "Current Role", "Joined", "Role Control"].map((h) => (
                <div
                  key={h}
                  className="text-[10px] uppercase tracking-[0.18em] text-[#C5A059]/85 font-semibold"
                >
                  {h}
                </div>
              ))}
            </div>
            <div className="divide-y divide-white/[0.06]">
              {filtered.map((user) => (
                <div
                  key={user.id}
                  className="grid grid-cols-[1fr_140px_160px_140px] gap-4 items-center px-5 py-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        user.role === "admin"
                          ? "bg-[#C5A059]/15 border border-[#C5A059]/45"
                          : "bg-white/[0.05] border border-white/15"
                      }`}
                    >
                      {user.role === "admin" ? (
                        <Shield className="w-3.5 h-3.5 text-[#E3CDA4]" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-white/55" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-white font-medium truncate">{user.email}</p>
                      <p className="text-[10px] font-mono text-white/35 mt-0.5 truncate">
                        {user.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-widest w-fit ${
                      user.role === "admin"
                        ? "bg-[#C5A059]/15 text-[#E3CDA4] border border-[#C5A059]/40"
                        : "bg-white/[0.05] text-white/60 border border-white/15"
                    }`}
                  >
                    {user.role || "member"}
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
                    <button
                      type="button"
                      disabled={updatingId === user.id}
                      onClick={() => toggleRole(user)}
                      className="px-3 py-1.5 border border-white/15 hover:border-[#C5A059]/55 text-[10px] uppercase tracking-[0.15em] text-white/75 hover:text-[#E3CDA4] rounded-[2px] transition-colors cursor-pointer"
                    >
                      {updatingId === user.id
                        ? "Updating..."
                        : user.role === "admin"
                        ? "Set Member"
                        : "Grant Admin"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
