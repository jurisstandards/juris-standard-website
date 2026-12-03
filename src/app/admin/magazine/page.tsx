"use client";

import { useState, useEffect } from "react";
import { authFetch } from "@/lib/authFetch";
import { Plus, Trash2, Edit3, Save, RefreshCw, BookOpen, Check, ExternalLink } from "lucide-react";

type MagazinePage = {
  id?: string;
  page_number: number;
  heading: string;
  content: string;
};

export default function AdminMagazine() {
  const [pages, setPages] = useState<MagazinePage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<MagazinePage | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/magazine");
      const data = await res.json();
      setPages(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await authFetch("/api/admin/magazine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (!res.ok) throw new Error("Failed to save");
      setEditing(null);
      showToast("Magazine spread saved.");
      fetchPages();
    } catch (e) {
      showToast("Error: " + String(e));
    }
    setSaving(false);
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm("Delete this magazine page?")) return;
    try {
      await authFetch(`/api/admin/magazine?id=${id}`, { method: "DELETE" });
      showToast("Page deleted.");
      fetchPages();
    } catch (e) {
      showToast("Error: " + String(e));
    }
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/55 text-[#E3CDA4] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Editorial Publication
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Digital Magazine Manager
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            Curate editorial pages and spreads for The Juris Standard Digital Edition.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <a
            href="/magazine"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-white/15 hover:border-[#C5A059]/45 text-[10.5px] uppercase tracking-[0.18em] text-white/70 hover:text-white rounded-[2px]"
          >
            <span>Open Reader</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
          </a>
          <button
            type="button"
            onClick={fetchPages}
            className="p-2.5 border border-white/15 hover:border-[#C5A059]/45 text-white/70 hover:text-white rounded-[2px] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing({ page_number: pages.length + 1, heading: "", content: "" })
            }
            className="jf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] rounded-[2px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Page</span>
          </button>
        </div>
      </div>

      {editing && (
        <div className="mb-8 p-6 bg-[#0a0a0a] border border-[#C5A059]/40 rounded-[3px]">
          <h2 className="text-lg font-serif text-[#E3CDA4] mb-5">
            {editing.id ? "Edit Magazine Page" : "Create Magazine Page"}
          </h2>

          <div className="grid gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold">
                  Page Number
                </label>
                <input
                  type="number"
                  value={editing.page_number}
                  onChange={(e) =>
                    setEditing({ ...editing, page_number: parseInt(e.target.value) || 0 })
                  }
                  className="w-full bg-[#050505] border border-white/15 px-3.5 py-2.5 text-xs text-white rounded-[2px] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold">
                  Editorial Heading
                </label>
                <input
                  type="text"
                  value={editing.heading}
                  onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
                  className="w-full bg-[#050505] border border-white/15 px-3.5 py-2.5 text-xs text-white rounded-[2px] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-1.5 font-semibold">
                Body Copy (Markdown Supported)
              </label>
              <textarea
                rows={9}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="w-full bg-[#050505] border border-white/15 p-3.5 text-xs text-white rounded-[2px] focus:outline-none focus:border-[#C5A059] font-mono"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-white/15 text-xs uppercase tracking-widest text-white/65 hover:text-white rounded-[2px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="jf-btn-primary inline-flex items-center gap-2 px-6 py-2 text-xs font-bold uppercase tracking-widest rounded-[2px]"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Page</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-3">
        {pages.length === 0 && !loading && (
          <div className="py-16 px-6 text-center border border-white/10 rounded-[3px] bg-[#0a0a0a]">
            <BookOpen className="w-8 h-8 text-white/30 mx-auto mb-3" strokeWidth={1.2} />
            <p className="text-xs text-white/45">
              No magazine pages published yet. Click &ldquo;Add Page&rdquo; above to compose your first editorial spread.
            </p>
          </div>
        )}
        {pages.map((page) => (
          <div
            key={page.id || page.page_number}
            className="p-5 bg-[#0a0a0a] border border-white/10 rounded-[3px] flex items-start justify-between hover:border-[#C5A059]/35 transition-colors"
          >
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold block mb-1">
                Page {String(page.page_number).padStart(2, "0")}
              </span>
              <h3 className="text-base font-serif text-white mb-1.5">{page.heading}</h3>
              <p className="text-xs text-white/45 line-clamp-2 max-w-2xl font-light">
                {page.content}
              </p>
            </div>
            <div className="flex gap-2 ml-4 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(page)}
                className="p-2 bg-white/[0.03] border border-white/10 hover:border-[#C5A059]/45 text-white/65 hover:text-white rounded-[2px] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(page.id)}
                className="p-2 bg-red-500/10 border border-red-500/25 hover:border-red-500/50 text-red-300 rounded-[2px] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
