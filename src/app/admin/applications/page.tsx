"use client";

export const dynamic = "force-dynamic";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { authFetch } from "@/lib/authFetch";
import { DIVISIONS, CATEGORIES, normalizeDivision, stripTM } from "@/lib/adminConstants";
import {
  CheckCircle2, XCircle, PauseCircle, ChevronDown, Building2, Mail,
  Phone, Globe, MapPin, Users, Trash2, X, Loader2, RefreshCw, Search, Check,
  FileText, Download, ExternalLink, AlertCircle, Image as ImageIcon,
} from "lucide-react";

interface Application {
  id: string;
  firm_name: string;
  firm_type: string;
  year_established: string;
  headquarters_city: string;
  country: string;
  website_url: string;
  logo_url?: string;
  practice_areas: string[];
  firm_size: string;
  num_partners: string;
  num_lawyers: string;
  offices: string;
  about_firm: string;
  achievements: string;
  key_areas_for_recognition: string;
  applying_for_division: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  contact_designation: string;
  status: string;
  admin_note?: string;
  assigned_division?: string;
  assigned_category?: string;
  assigned_year?: string;
  submitted_at: string;
  reviewed_at?: string;
  documents?: Record<string, { path: string; name: string; size: number; type: string }>;
  document_links?: Record<string, { path: string; name: string; size: number; type: string; url: string }>;
  submission_details?: {
    track?: string | null;
    selected_practice_areas?: string[];
    primary_practice_area?: string | null;
    other_practice_area?: string;
    identity?: Record<string, string>;
    practice?: Record<string, string>;
    biography?: Record<string, string>;
    presence?: Record<string, string>;
  };
}

const STATUS_TABS = ["all", "pending", "approved", "rejected", "on_hold"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  approved: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  rejected: "bg-red-500/15 text-red-300 border border-red-500/30",
  on_hold: "bg-sky-500/15 text-sky-300 border border-sky-500/30",
};

const modalFieldClass =
  "w-full bg-[#050505] border border-[#C5A059]/35 text-white text-xs px-3.5 py-2.5 focus:outline-none focus:border-[#C5A059] placeholder:text-white/35 rounded-[2px]";
const modalLabelClass =
  "text-[10px] uppercase tracking-[0.2em] text-[#C5A059] block mb-1.5 font-semibold";


const DOC_LABELS: Record<string, string> = {
  photo: "Photograph / Logo",
  cv: "Curriculum Vitae",
  work: "Representative Work",
  supp: "Supporting Documents",
};

function humanize(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function DetailSection({ title, rows }: { title: string; rows: [string, string][] }) {
  const filled = rows.filter(([, v]) => v && String(v).trim());
  if (filled.length === 0) return null;
  return (
    <div className="border border-white/[0.08] bg-[#0a0a0a] rounded-[3px] p-4">
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-3 pb-2 border-b border-white/[0.08]">
        {title}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        {filled.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-0.5">{label}</p>
            <p className="text-xs text-white/85 break-words whitespace-pre-wrap leading-relaxed">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApplicationDetails({ app }: { app: Application }) {
  const d = app.submission_details;
  const links = app.document_links || {};
  const isFirm = (app.applying_for_division || "").startsWith("Law Firm");
  const requiredDocs = isFirm ? ["photo"] : ["photo", "cv"];
  const allDocKeys = Array.from(new Set([...requiredDocs, ...Object.keys(links), ...Object.keys(app.documents || {})]));
  const toRows = (obj?: Record<string, string>): [string, string][] =>
    Object.entries(obj || {}).map(([k, v]) => [humanize(k), typeof v === "string" ? v : String(v ?? "")]);

  const photo = links["photo"];
  const missingRequired = requiredDocs.filter((k) => !links[k] && !(app.documents || {})[k]);

  return (
    <div className="flex flex-col gap-4 mb-5">
      {/* Verification checklist summary */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] uppercase tracking-widest text-white/40 mr-1">Quick check</span>
        {[
          ["Contact email", !!app.contact_email],
          ["Phone", !!app.contact_phone],
          ["Practice areas", (app.practice_areas || []).length > 0],
          ["Photograph", !!links["photo"] || !!(app.documents || {})["photo"]],
          ...(isFirm ? [] : [["CV", !!links["cv"] || !!(app.documents || {})["cv"]] as [string, boolean]]),
        ].map(([label, ok]) => (
          <span
            key={String(label)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-wider border ${
              ok ? "text-emerald-300 border-emerald-500/30 bg-emerald-500/10" : "text-red-300 border-red-500/30 bg-red-500/10"
            }`}
          >
            {ok ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
            {label as string}
          </span>
        ))}
      </div>

      {/* Uploaded documents */}
      <div className="border border-[#C5A059]/25 bg-[#0a0a0a] rounded-[3px] p-4">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-3 pb-2 border-b border-white/[0.08] flex items-center gap-2">
          <FileText className="w-3.5 h-3.5" /> Uploaded Photo &amp; Documents
        </p>
        {allDocKeys.length === 0 ? (
          <p className="text-xs text-white/45 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" /> No files were uploaded with this submission.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4">
            {photo && photo.type?.startsWith("image/") && (
              <a href={photo.url} target="_blank" rel="noreferrer" className="block w-36 h-36 rounded-[3px] overflow-hidden border border-[#C5A059]/30 bg-black shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
              </a>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {allDocKeys.map((key) => {
                const f = links[key] || (app.documents || {})[key];
                const url = (links[key] as any)?.url as string | undefined;
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-[3px] border ${
                      f ? "border-emerald-500/25 bg-emerald-500/[0.05]" : "border-red-500/25 bg-red-500/[0.05]"
                    }`}
                  >
                    {key === "photo" ? (
                      <ImageIcon className="w-4 h-4 text-[#C5A059] shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-[#C5A059] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-widest text-white/45">{DOC_LABELS[key] || humanize(key)}</p>
                      <p className="text-xs text-white/85 truncate">{f ? f.name : "Not uploaded"}</p>
                    </div>
                    {url && (
                      <div className="flex items-center gap-1 shrink-0">
                        <a href={url} target="_blank" rel="noreferrer" title="Open" className="p-1.5 text-white/60 hover:text-[#E3CDA4] border border-white/10 hover:border-[#C5A059]/40 rounded-[2px]">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <a href={url} download={f?.name} title="Download" className="p-1.5 text-white/60 hover:text-[#E3CDA4] border border-white/10 hover:border-[#C5A059]/40 rounded-[2px]">
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {missingRequired.length > 0 && (
          <p className="text-[11px] text-amber-300/90 mt-3 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5" /> Missing required: {missingRequired.map((k) => DOC_LABELS[k] || k).join(", ")}
          </p>
        )}
      </div>

      {/* Full submitted details */}
      {d ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <DetailSection
            title="Identity & Contact"
            rows={[
              ["Applying For", stripTM(app.applying_for_division)],
              ...toRows(d.identity),
              ["Submitted By", [app.contact_name, app.contact_designation].filter(Boolean).join(" — ")],
            ]}
          />
          <DetailSection
            title="Practice & Scope"
            rows={[
              ["Primary Designated Area", d.primary_practice_area || ""],
              ["Selected Practice Areas", (d.selected_practice_areas || app.practice_areas || []).join(", ")],
              ["Other (specified)", d.other_practice_area || ""],
              ...toRows(d.practice),
            ]}
          />
          <DetailSection title="Biography / Profile" rows={toRows(d.biography)} />
          <DetailSection title="Online Presence" rows={toRows(d.presence)} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <DetailSection
            title="Applicant Details"
            rows={[
              ["Type", app.firm_type],
              ["Location", [app.headquarters_city, app.country].filter(Boolean).join(", ")],
              ["Year Established", app.year_established],
              ["Website", app.website_url],
              ["Firm Size", app.firm_size],
              ["Partners / Lawyers", app.num_partners || app.num_lawyers ? `${app.num_partners || "—"} / ${app.num_lawyers || "—"}` : ""],
              ["Offices", app.offices],
              ["Practice Areas", (app.practice_areas || []).join(", ")],
            ]}
          />
          <DetailSection
            title="Contact & Narrative"
            rows={[
              ["Contact Name", app.contact_name],
              ["Designation", app.contact_designation],
              ["Email", app.contact_email],
              ["Phone", app.contact_phone],
              ["Biography / About", app.about_firm],
              ["Notable Mandates / Links", app.achievements],
              ["Recognition Rationale", app.key_areas_for_recognition],
            ]}
          />
        </div>
      )}

      {app.admin_note && (
        <div className="p-3 border border-amber-400/20 bg-amber-400/5 rounded-[2px]">
          <p className="text-[10px] uppercase tracking-widest text-amber-300/80 mb-1">Internal Note</p>
          <p className="text-xs text-amber-200/80 font-light">{app.admin_note}</p>
        </div>
      )}
    </div>
  );
}

function AdminApplicationsInner() {
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get("filter") as StatusTab) || "all";

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StatusTab>(
    STATUS_TABS.includes(initialFilter) ? initialFilter : "all"
  );
  const [search, setSearch] = useState("");
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [approveModal, setApproveModal] = useState<Application | null>(null);
  const [placement, setPlacement] = useState({
    division: DIVISIONS[0],
    category: CATEGORIES[DIVISIONS[0]][0],
    year: "2027",
    note: "",
  });
  const [approving, setApproving] = useState(false);
  const [rejectModal, setRejectModal] = useState<Application | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/applications");
      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filtered = applications.filter((a) => {
    if (activeTab !== "all" && a.status !== activeTab) return false;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const hit =
        (a.firm_name || "").toLowerCase().includes(q) ||
        (a.contact_email || "").toLowerCase().includes(q) ||
        (a.headquarters_city || "").toLowerCase().includes(q) ||
        (a.applying_for_division || "").toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const counts = STATUS_TABS.reduce((acc, tab) => {
    acc[tab] =
      tab === "all"
        ? applications.length
        : applications.filter((a) => a.status === tab).length;
    return acc;
  }, {} as Record<StatusTab, number>);

  const handleApprove = async () => {
    if (!approveModal) return;
    setApproving(true);
    try {
      const res = await authFetch("/api/admin/applications/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application_id: approveModal.id,
          assigned_division: placement.division,
          assigned_category: placement.category,
          assigned_year: placement.year,
          admin_note: placement.note,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setApproveModal(null);
      showToast("Application approved & published to Index!");
      fetchApplications();
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
    setApproving(false);
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setRejecting(true);
    try {
      await authFetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rejectModal.id,
          status: "rejected",
          admin_note: rejectNote,
        }),
      });
      setRejectModal(null);
      setRejectNote("");
      showToast("Application marked as rejected.");
      fetchApplications();
    } catch (e: any) {
      showToast("Error: " + (e?.message || String(e)));
    }
    setRejecting(false);
  };

  const handleHold = async (app: Application) => {
    await authFetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: app.id, status: "on_hold" }),
    });
    showToast("Application placed on hold.");
    fetchApplications();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this application permanently?")) return;
    await authFetch(`/api/admin/applications?id=${id}`, { method: "DELETE" });
    showToast("Application deleted.");
    fetchApplications();
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1500px] mx-auto">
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
            Editorial Intake &amp; Evaluation
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Submissions Queue
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            {applications.length} total submissions · {counts.pending} awaiting editorial review
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApplications}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.18em] text-white/75 border border-white/15 hover:border-[#C5A059]/45 hover:text-white rounded-[2px] transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.16em] font-semibold border transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === tab
                  ? "bg-[#C5A059]/18 border-[#C5A059]/60 text-white"
                  : "bg-[#0a0a0a] border-white/10 text-white/55 hover:text-white"
              }`}
            >
              <span>{tab.replace("_", " ")}</span>
              {counts[tab] > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold ${
                    tab === "pending"
                      ? "bg-amber-400/20 text-amber-300"
                      : "bg-white/10 text-white/65"
                  }`}
                >
                  {counts[tab]}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#C5A059]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or city..."
            className="w-full bg-[#0a0a0a] border border-white/12 text-xs text-white pl-9 pr-8 py-2.5 rounded-[2px] focus:outline-none focus:border-[#C5A059]/50"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center border border-white/10 rounded-[3px] bg-[#0a0a0a]">
          <Building2 className="w-8 h-8 text-white/30 mx-auto mb-3" strokeWidth={1.2} />
          <p className="text-white/50 text-sm">No applications found in this view.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="border border-white/10 hover:border-[#C5A059]/30 bg-[#0a0a0a] rounded-[3px] overflow-hidden transition-colors"
            >
              <div
                onClick={() => setExpandedApp(expandedApp === app.id ? null : app.id)}
                className="flex flex-wrap items-center gap-4 px-5 py-4 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-[#E3CDA4]" strokeWidth={1.4} />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <p className="text-sm text-white font-medium truncate">{app.firm_name}</p>
                  <p className="text-[10.5px] uppercase tracking-[0.15em] text-white/45 mt-0.5 truncate">
                    {app.firm_type} · {app.headquarters_city}, {app.country} ·{" "}
                    <span className="text-[#C5A059]">{stripTM(app.applying_for_division)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3 ml-auto">
                  <span
                    className={`px-2.5 py-1 rounded-[2px] text-[10px] uppercase tracking-widest ${
                      statusColors[app.status] || "text-white/60 bg-white/[0.06]"
                    }`}
                  >
                    {app.status.replace("_", " ")}
                  </span>
                  <span className="text-[11px] text-white/40 hidden sm:inline">
                    {new Date(app.submitted_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-white/50 transition-transform ${
                      expandedApp === app.id ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </div>

              {expandedApp === app.id && (
                <div className="border-t border-white/[0.08] px-5 py-5 bg-[#070707]">
                  <ApplicationDetails app={app} />

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
                    {(app.status === "pending" || app.status === "on_hold") && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setApproveModal(app);
                            const div =
                              normalizeDivision(app.applying_for_division) || DIVISIONS[0];
                            setPlacement({
                              division: div,
                              category: CATEGORIES[div][0],
                              year: "2027",
                              note: "",
                            });
                          }}
                          className="jf-btn-primary inline-flex items-center gap-2 px-5 py-2 text-[10.5px] font-bold uppercase tracking-[0.18em] rounded-[2px]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve &amp; Publish</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRejectModal(app)}
                          className="inline-flex items-center gap-2 px-4 py-2 border border-red-500/35 text-red-300 text-[10.5px] uppercase tracking-[0.16em] hover:bg-red-500/10 rounded-[2px] cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>

                        {app.status !== "on_hold" && (
                          <button
                            type="button"
                            onClick={() => handleHold(app)}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-sky-500/35 text-sky-300 text-[10.5px] uppercase tracking-[0.16em] hover:bg-sky-500/10 rounded-[2px] cursor-pointer"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>Put on Hold</span>
                          </button>
                        )}
                      </>
                    )}

                    {app.status === "approved" && app.assigned_division && (
                      <p className="text-xs text-emerald-300/85">
                        Published in{" "}
                        <strong className="text-emerald-300">
                          {stripTM(app.assigned_division)}
                        </strong>{" "}
                        → {stripTM(app.assigned_category)} ({app.assigned_year})
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(app.id)}
                      className="ml-auto p-2 text-white/45 hover:text-red-400 transition-colors cursor-pointer"
                      title="Delete application"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Approve Modal */}
      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b0b0b] border border-[#C5A059]/45 rounded-[3px] w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0e0e0e]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#C5A059]">
                  Approve &amp; Assign Placement
                </p>
                <h2 className="font-serif text-lg text-white">{approveModal.firm_name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setApproveModal(null)}
                className="text-white/55 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className={modalLabelClass}>Target Division *</label>
                <select
                  className={modalFieldClass}
                  value={placement.division}
                  onChange={(e) =>
                    setPlacement((p) => ({
                      ...p,
                      division: e.target.value,
                      category: CATEGORIES[e.target.value]?.[0] || "",
                    }))
                  }
                >
                  {DIVISIONS.map((d) => (
                    <option key={d} value={d}>
                      {stripTM(d)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={modalLabelClass}>Category Band / Tier *</label>
                <select
                  className={modalFieldClass}
                  value={placement.category}
                  onChange={(e) => setPlacement((p) => ({ ...p, category: e.target.value }))}
                >
                  {(CATEGORIES[placement.division] || []).map((c) => (
                    <option key={c} value={c}>
                      {stripTM(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={modalLabelClass}>Recognition Year *</label>
                <select
                  className={modalFieldClass}
                  value={placement.year}
                  onChange={(e) => setPlacement((p) => ({ ...p, year: e.target.value }))}
                >
                  {["2027", "2026", "2025"].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={modalLabelClass}>Internal Editorial Note</label>
                <textarea
                  className={`${modalFieldClass} min-h-[75px] resize-y`}
                  placeholder="Optional internal review note..."
                  value={placement.note}
                  onChange={(e) => setPlacement((p) => ({ ...p, note: e.target.value }))}
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={approving}
                  className="jf-btn-primary flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-[0.2em] rounded-[2px]"
                >
                  {approving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{approving ? "Publishing..." : "Confirm & Publish"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApproveModal(null)}
                  className="px-5 py-3 border border-white/15 text-xs uppercase tracking-[0.16em] text-white/65 hover:text-white rounded-[2px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b0b0b] border border-red-500/35 rounded-[3px] w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-red-400">
                  Decline Submission
                </p>
                <h2 className="font-serif text-lg text-white">{rejectModal.firm_name}</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRejectModal(null);
                  setRejectNote("");
                }}
                className="text-white/55 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-red-300 block mb-1.5">
                  Internal Reason
                </label>
                <textarea
                  className="w-full bg-[#050505] border border-red-500/30 text-white text-xs px-3.5 py-2.5 rounded-[2px] min-h-[90px] focus:outline-none"
                  placeholder="Optional internal note..."
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={rejecting}
                  className="flex-1 py-2.5 bg-red-500/15 border border-red-500/45 text-red-300 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-red-500/25 rounded-[2px] cursor-pointer"
                >
                  {rejecting ? "Saving..." : "Confirm Decline"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectModal(null);
                    setRejectNote("");
                  }}
                  className="px-4 py-2.5 border border-white/15 text-xs uppercase tracking-[0.16em] text-white/65 hover:text-white rounded-[2px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
        </div>
      }
    >
      <AdminApplicationsInner />
    </Suspense>
  );
}
