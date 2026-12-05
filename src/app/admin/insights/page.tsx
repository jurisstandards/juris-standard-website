"use client";

export const dynamic = "force-dynamic";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authFetch } from "@/lib/authFetch";
import {
  calculateReadingTime,
  computeSeoMetadata,
  EDITORIAL_CATEGORIES,
  EditorialActivityItem,
  EditorialArticle,
  EditorialCategory,
  EditorialNotificationSettings,
  EditorialRole,
  EditorialStatus,
  extractTableOfContents,
  formatEditorialDate,
  slugifyTitle,
  STATUS_LABELS,
} from "@/lib/editorialTypes";
import { ArticleBodyRenderer } from "@/components/insights/ArticleBodyRenderer";
import {
  Plus,
  Check,
  Clock,
  Star,
  Archive,
  RotateCcw,
  Eye,
  Edit3,
  Send,
  Calendar,
  Upload,
  Search,
  ExternalLink,
  AlertTriangle,
  Bell,
  History,
  Download,
  X,
  Loader2,
  BookOpen,
  Sparkles,
  Trash2,
} from "lucide-react";

const AUTOSAVE_KEY = "juris_editorial_autosave_v1";

const COVER_PRESETS = [
  { label: "Grand Counsel Hall", url: "/collections/firm_lobby_hero.jpg" },
  { label: "Classical Pillars", url: "/collections/firm_pillars_monument_new.jpg" },
  { label: "Corporate Monument", url: "/collections/corporate_elite_monument.jpg" },
  { label: "Chamber Rotunda", url: "/collections/hero_hall.jpg" },
];

interface EditorDraftForm {
  id?: string;
  slug: string;
  slugEditedManually: boolean;
  title: string;
  introduction: string;
  body: string;
  category: EditorialCategory;
  coverImage: string;
  authorName: string;
  authorDesignation: string;
  authorAffiliation: string;
  authorBio: string;
  conflictDisclosure: string;
  referencesText: string;
  scheduledAt: string;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_FORM: EditorDraftForm = {
  slug: "",
  slugEditedManually: false,
  title: "",
  introduction: "",
  body: "",
  category: "Articles",
  coverImage: "/collections/firm_lobby_hero.jpg",
  authorName: "",
  authorDesignation: "",
  authorAffiliation: "",
  authorBio: "",
  conflictDisclosure: "",
  referencesText: "",
  scheduledAt: "",
  isFeatured: false,
  seoTitle: "",
  seoDescription: "",
};

const statusBadgeStyles: Record<EditorialStatus, string> = {
  published: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35",
  scheduled: "bg-sky-500/15 text-sky-300 border border-sky-500/35",
  approved: "bg-[#C5A059]/18 text-[#E6C989] border border-[#C5A059]/45",
  review: "bg-amber-500/15 text-amber-300 border border-amber-500/35",
  draft: "bg-white/[0.06] text-white/65 border border-white/15",
  archived: "bg-neutral-800/80 text-white/40 border border-white/10",
};

interface BackupSummary {
  id: string;
  createdAt: string;
  reason: string;
  articleCount: number;
}

export default function AdminInsightsEditorialPage() {
  const [role, setRole] = useState<EditorialRole>("admin");
  const [articles, setArticles] = useState<EditorialArticle[]>([]);
  const [activity, setActivity] = useState<EditorialActivityItem[]>([]);
  const [notifications, setNotifications] =
    useState<EditorialNotificationSettings | null>(null);
  const [backups, setBackups] = useState<BackupSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<"all" | EditorialStatus | "featured">(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState<"All" | EditorialCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Workspace modes: "dashboard" | "editor" | "settings"
  const [mode, setMode] = useState<"dashboard" | "editor" | "settings">("dashboard");
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [showSeoOverrides, setShowSeoOverrides] = useState(false);

  const [form, setForm] = useState<EditorDraftForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [recoveredDraft, setRecoveredDraft] = useState<EditorDraftForm | null>(null);
  const [lastAutosavedAt, setLastAutosavedAt] = useState<string | null>(null);

  // Quick preview modal & quick schedule modal
  const [previewArticle, setPreviewArticle] = useState<EditorialArticle | null>(null);
  const [scheduleTarget, setScheduleTarget] = useState<EditorialArticle | null>(null);
  const [scheduleInput, setScheduleInput] = useState("");

  const [toast, setToast] = useState<{
    message: string;
    undoAction?: () => void;
  } | null>(null);

  const showToast = (message: string, undoAction?: () => void) => {
    setToast({ message, undoAction });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const fetchConsole = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/insights");
      if (res.ok) {
        const data = await res.json();
        setRole(data.actor?.role || "admin");
        setArticles(Array.isArray(data.articles) ? data.articles : []);
        setActivity(Array.isArray(data.activity) ? data.activity : []);
        if (data.notifications) setNotifications(data.notifications);
        if (Array.isArray(data.backups)) setBackups(data.backups);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchConsole();
  }, [fetchConsole]);

  // Check for unsaved local draft recovery
  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as EditorDraftForm;
        if (parsed && (parsed.title?.trim() || parsed.body?.trim())) {
          setRecoveredDraft(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Auto-save working draft while in editor mode
  useEffect(() => {
    if (mode !== "editor") return;
    if (!form.title.trim() && !form.body.trim()) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(form));
        setLastAutosavedAt(
          new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      } catch {
        // Ignore
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [form, mode]);

  const clearAutosave = () => {
    try {
      localStorage.removeItem(AUTOSAVE_KEY);
    } catch {
      // Ignore
    }
    setRecoveredDraft(null);
    setLastAutosavedAt(null);
  };

  const canPublishOrApprove = role === "admin" || role === "editor";

  const counts = useMemo(() => {
    return {
      published: articles.filter((a) => a.status === "published").length,
      drafts: articles.filter((a) => a.status === "draft").length,
      pending: articles.filter((a) => a.status === "review").length,
      scheduled: articles.filter((a) => a.status === "scheduled").length,
      archived: articles.filter((a) => a.status === "archived").length,
    };
  }, [articles]);

  const failedScheduledArticles = useMemo(
    () => articles.filter((a) => Boolean(a.failedScheduleError)),
    [articles]
  );

  const featuredArticle = useMemo(
    () =>
      articles.find((a) => a.status === "published" && a.isFeatured) ||
      articles.find((a) => a.status === "published") ||
      null,
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter === "featured") {
        if (a.status !== "published") return false;
      } else if (statusFilter !== "all" && a.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "All" && a.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return [a.title, a.authorName, a.category, a.introduction]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [articles, statusFilter, categoryFilter, searchQuery]);

  const openNewArticle = () => {
    setForm(EMPTY_FORM);
    setEditorTab("write");
    setShowSeoOverrides(false);
    setMode("editor");
  };

  const openEditArticle = (article: EditorialArticle) => {
    setForm({
      id: article.id,
      slug: article.slug,
      slugEditedManually: true,
      title: article.title,
      introduction: article.introduction,
      body: article.body,
      category: article.category,
      coverImage: article.coverImage || "/collections/firm_lobby_hero.jpg",
      authorName: article.authorName,
      authorDesignation: article.authorDesignation || "",
      authorAffiliation: article.authorAffiliation || "",
      authorBio: article.authorBio || "",
      conflictDisclosure: article.conflictDisclosure || "",
      referencesText: (article.references || []).join("\n"),
      scheduledAt: article.scheduledAt
        ? new Date(article.scheduledAt).toISOString().slice(0, 16)
        : "",
      isFeatured: Boolean(article.isFeatured),
      seoTitle: article.seoTitle || "",
      seoDescription: article.seoDescription || "",
    });
    setEditorTab("write");
    setMode("editor");
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await authFetch("/api/insights/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cover upload failed");
      setForm((prev) => ({ ...prev, coverImage: data.url }));
      showToast("Cover image uploaded.");
    } catch (err: any) {
      alert(err?.message || "Cover upload failed.");
    }
    setUploadingCover(false);
    e.target.value = "";
  };

  const saveArticleWithStatus = async (targetStatus: EditorialStatus) => {
    if (!form.title.trim()) {
      alert("Please enter an article title.");
      return;
    }
    if (
      (targetStatus === "published" || targetStatus === "scheduled") &&
      (!form.introduction.trim() || !form.body.trim())
    ) {
      alert("Please enter both a short introduction and the article body before publishing.");
      return;
    }
    if (targetStatus === "scheduled" && !form.scheduledAt) {
      alert("Please choose a scheduled publication date and time.");
      return;
    }

    setSaving(true);
    try {
      const res = await authFetch("/api/admin/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          slug: form.slug || slugifyTitle(form.title),
          title: form.title,
          introduction: form.introduction,
          body: form.body,
          category: form.category,
          coverImage: form.coverImage,
          authorName: form.authorName,
          authorDesignation: form.authorDesignation,
          authorAffiliation: form.authorAffiliation,
          authorBio: form.authorBio,
          conflictDisclosure: form.conflictDisclosure,
          references: form.referencesText
            .split(/\r?\n/)
            .map((r) => r.trim())
            .filter(Boolean),
          status: targetStatus,
          scheduledAt:
            targetStatus === "scheduled" && form.scheduledAt
              ? new Date(form.scheduledAt).toISOString()
              : null,
          isFeatured: form.isFeatured,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save publication");

      clearAutosave();
      await fetchConsole();
      setMode("dashboard");
      showToast(
        targetStatus === "published"
          ? "Publication is now live on Insights & Editorial."
          : targetStatus === "scheduled"
          ? "Publication scheduled."
          : targetStatus === "review"
          ? "Submitted for editorial review."
          : targetStatus === "approved"
          ? "Article approved."
          : "Draft saved."
      );
    } catch (err: any) {
      alert(err?.message || "Save failed.");
    }
    setSaving(false);
  };

  const runQuickAction = async (
    article: EditorialArticle,
    action: string,
    extra?: Record<string, any>,
    confirmMessage?: string
  ) => {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    try {
      const res = await authFetch("/api/admin/insights", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: article.id, action, ...(extra || {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      if (Array.isArray(data.articles)) setArticles(data.articles);
      if (Array.isArray(data.activity)) setActivity(data.activity);

      if (action === "archive") {
        showToast(`Archived "${article.title}".`, () => {
          runQuickAction(article, "restore");
        });
      } else if (action === "feature") {
        showToast(`"${article.title}" set as Editor's Selection.`, () => {
          runQuickAction(article, "unfeature");
        });
      } else {
        const labels: Record<string, string> = {
          publish: "Article published live.",
          approve: "Article approved.",
          unfeature: "Removed from Editor's Selection.",
          restore: "Article restored from archive.",
          schedule: "Publication scheduled.",
          submit_review: "Moved to Editorial Review.",
        };
        showToast(labels[action] || "Updated.");
      }
    } catch (err: any) {
      alert(err?.message || "Operation failed.");
    }
  };

  const handlePermanentDelete = async (article: EditorialArticle) => {
    if (
      !window.confirm(
        `Permanently delete "${article.title}"? An automatic backup snapshot will be saved before deletion.`
      )
    ) {
      return;
    }
    try {
      const res = await authFetch(
        `/api/admin/insights?id=${encodeURIComponent(article.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      await fetchConsole();
      showToast("Publication deleted (recovery snapshot saved).");
    } catch (err: any) {
      alert(err?.message || "Delete failed");
    }
  };

  const saveNotificationSettings = async () => {
    if (!notifications) return;
    try {
      const res = await authFetch("/api/admin/insights", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_notifications",
          notifications,
        }),
      });
      if (!res.ok) throw new Error("Failed to save notification settings");
      showToast("Editorial notification preferences saved.");
    } catch (err: any) {
      alert(err?.message || "Failed to save settings");
    }
  };

  const restoreBackupSnapshot = async (bkp: BackupSummary) => {
    if (
      !window.confirm(
        `Restore editorial snapshot from ${new Date(bkp.createdAt).toLocaleString(
          "en-GB"
        )} (${bkp.articleCount} articles)?`
      )
    ) {
      return;
    }
    try {
      const res = await authFetch("/api/admin/insights", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore_backup", backupId: bkp.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Restore failed");
      await fetchConsole();
      showToast("Backup snapshot restored.");
    } catch (err: any) {
      alert(err?.message || "Restore failed");
    }
  };

  const exportArticlesJson = () => {
    const blob = new Blob([JSON.stringify(articles, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `juris-editorial-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const appendFormatting = (snippet: string) => {
    setForm((prev) => ({
      ...prev,
      body: prev.body ? `${prev.body}\n\n${snippet}` : snippet,
    }));
  };

  const computedSeo = computeSeoMetadata({
    title: form.title || "Untitled Publication",
    introduction: form.introduction || "",
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
  });

  const liveReadingTime = calculateReadingTime(form.body, form.introduction);
  const liveToc = extractTableOfContents(form.body);

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1560px] mx-auto">
      {/* Toast with optional 1-click Undo */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#0e0c08] border border-[#C5A059]/60 text-[#E6C989] text-xs rounded-[2px] shadow-2xl">
          <Check className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              type="button"
              onClick={() => {
                const fn = toast.undoAction;
                setToast(null);
                fn?.();
              }}
              className="ml-2 px-2 py-0.5 border border-[#C5A059]/50 rounded-[2px] text-[10px] uppercase tracking-widest text-white hover:bg-[#C5A059]/20 cursor-pointer"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Top Editorial Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059] font-semibold block mb-1.5">
            Editorial Management System &middot;{" "}
            {role === "admin"
              ? "Administrator"
              : role === "editor"
              ? "Authorised Editor"
              : "Contributor"}
          </span>
          <h1 className="text-2xl md:text-3xl font-serif text-white tracking-wide">
            Insights &amp; Editorial Desk
          </h1>
          <p className="text-xs text-white/50 mt-1 font-light">
            Independent Perspectives. Informed Voices. Ideas That Matter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {mode !== "dashboard" && (
            <button
              type="button"
              onClick={() => setMode("dashboard")}
              className="px-4 py-2.5 rounded-[2px] border border-white/15 hover:border-white/35 text-[10.5px] uppercase tracking-[0.18em] text-white/80 cursor-pointer"
            >
              &larr; Editorial Overview
            </button>
          )}

          {role === "admin" && (
            <button
              type="button"
              onClick={() =>
                setMode(mode === "settings" ? "dashboard" : "settings")
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border text-[10.5px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                mode === "settings"
                  ? "border-[#C5A059]/60 bg-[#C5A059]/15 text-[#E6C989]"
                  : "border-white/15 text-white/75 hover:border-[#C5A059]/45 hover:text-white"
              }`}
            >
              <Bell className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Notifications &amp; Backups</span>
            </button>
          )}

          <a
            href="/insights"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] border border-white/15 hover:border-[#C5A059]/45 text-[10.5px] uppercase tracking-[0.18em] text-white/75 hover:text-white transition-colors"
          >
            <span>Public Page</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={openNewArticle}
            className="jf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Article</span>
          </button>
        </div>
      </div>

      {/* Unsaved Draft Recovery Banner */}
      {recoveredDraft && mode === "dashboard" && (
        <div className="mb-6 p-4 rounded-[3px] bg-[#14110a] border border-[#C5A059]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <History className="w-4 h-4 text-[#C5A059] shrink-0" />
            <p className="text-xs text-white/85">
              Unsaved editorial work detected:{" "}
              <strong className="text-[#E6C989]">
                {recoveredDraft.title || "Untitled Draft"}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setForm(recoveredDraft);
                setRecoveredDraft(null);
                setMode("editor");
              }}
              className="px-3.5 py-1.5 rounded-[2px] bg-[#C5A059]/20 border border-[#C5A059]/50 text-[10.5px] uppercase tracking-widest text-[#E6C989] cursor-pointer"
            >
              Recover Draft
            </button>
            <button
              type="button"
              onClick={clearAutosave}
              className="px-3 py-1.5 rounded-[2px] border border-white/15 text-[10.5px] uppercase tracking-widest text-white/55 hover:text-white cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Failed Scheduled Publication Alert */}
      {failedScheduledArticles.length > 0 && (
        <div className="mb-6 p-4 rounded-[3px] bg-red-950/30 border border-red-500/40 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs text-red-200 space-y-1">
            <p className="font-semibold uppercase tracking-wider">
              Scheduled Publication Requires Attention
            </p>
            {failedScheduledArticles.map((fa) => (
              <p key={fa.id} className="text-red-200/80">
                &ldquo;{fa.title}&rdquo; — {fa.failedScheduleError}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          MODE 1: MAIN EDITORIAL DASHBOARD & PUBLICATIONS TABLE
      ════════════════════════════════════════════════════════════════ */}
      {mode === "dashboard" && (
        <>
          {/* Overview KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              {
                label: "Published Articles",
                value: counts.published,
                filter: "published" as const,
                accent: "border-emerald-500/30 hover:border-emerald-400/60",
                valueColor: "text-emerald-300",
              },
              {
                label: "Drafts",
                value: counts.drafts,
                filter: "draft" as const,
                accent: "border-white/12 hover:border-white/30",
                valueColor: "text-white",
              },
              {
                label: "Pending Approvals",
                value: counts.pending,
                filter: "review" as const,
                accent:
                  counts.pending > 0
                    ? "border-amber-400/45 hover:border-amber-400/75"
                    : "border-white/12 hover:border-white/30",
                valueColor: counts.pending > 0 ? "text-amber-300" : "text-white",
              },
              {
                label: "Scheduled Publications",
                value: counts.scheduled,
                filter: "scheduled" as const,
                accent: "border-sky-500/30 hover:border-sky-400/60",
                valueColor: "text-sky-300",
              },
            ].map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onClick={() => setStatusFilter(kpi.filter)}
                className={`text-left p-5 rounded-[3px] bg-gradient-to-b from-[#0f0f0f] to-[#080808] border ${kpi.accent} transition-colors cursor-pointer`}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/55 font-semibold block mb-2">
                  {kpi.label}
                </span>
                <p className={`font-serif text-3xl ${kpi.valueColor}`}>
                  {loading ? "—" : kpi.value}
                </p>
              </button>
            ))}
          </div>

          {/* Shortcuts + Active Editor's Selection Strip */}
          {canPublishOrApprove && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
              <div className="lg:col-span-7 p-5 rounded-[3px] bg-[#0b0a08] border border-[#C5A059]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A059] font-semibold">
                      Current Editor&apos;s Selection
                    </span>
                  </div>
                  {featuredArticle ? (
                    <>
                      <p className="font-serif text-base text-white truncate">
                        {featuredArticle.title}
                      </p>
                      <p className="text-[11px] text-white/45 mt-0.5">
                        {featuredArticle.category} &middot;{" "}
                        {featuredArticle.authorName}
                        {!featuredArticle.isFeatured && " (Auto-selected latest)"}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-white/45">
                      No published articles yet.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setStatusFilter("featured")}
                  className="px-3.5 py-2 rounded-[2px] border border-[#C5A059]/40 hover:border-[#C5A059] text-[10px] uppercase tracking-[0.2em] text-[#E6C989] shrink-0 cursor-pointer"
                >
                  Manage Selection
                </button>
              </div>

              <div className="lg:col-span-5 grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={openNewArticle}
                  className="p-3.5 rounded-[3px] bg-[#0b0b0b] border border-white/10 hover:border-[#C5A059]/45 text-left transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#C5A059] mb-2" />
                  <p className="text-[10.5px] uppercase tracking-[0.16em] text-white font-semibold">
                    New Article
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter("review")}
                  className="p-3.5 rounded-[3px] bg-[#0b0b0b] border border-white/10 hover:border-[#C5A059]/45 text-left transition-colors cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-amber-300 mb-2" />
                  <p className="text-[10.5px] uppercase tracking-[0.16em] text-white font-semibold">
                    Review ({counts.pending})
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className="p-3.5 rounded-[3px] bg-[#0b0b0b] border border-white/10 hover:border-[#C5A059]/45 text-left transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#C5A059] mb-2" />
                  <p className="text-[10.5px] uppercase tracking-[0.16em] text-white font-semibold">
                    All ({articles.length})
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Main Grid: Publications Manager + Recent Publishing Activity */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-9 bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
              {/* Filter & Search Toolbar */}
              <div className="p-4 border-b border-white/[0.07] bg-[#0d0d0d] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { key: "all", label: "All" },
                      { key: "published", label: "Published" },
                      { key: "draft", label: "Drafts" },
                      { key: "review", label: "Review" },
                      { key: "approved", label: "Approved" },
                      { key: "scheduled", label: "Scheduled" },
                      { key: "archived", label: "Archived" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setStatusFilter(t.key)}
                      className={`px-3 py-1.5 rounded-[2px] text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                        statusFilter === t.key
                          ? "bg-[#C5A059]/20 border border-[#C5A059]/55 text-[#E6C989] font-semibold"
                          : "border border-white/[0.08] text-white/55 hover:text-white"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as "All" | EditorialCategory)
                    }
                    className="bg-[#060606] border border-white/12 rounded-[2px] px-3 py-1.5 text-[10.5px] uppercase tracking-wider text-white/75 focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    {EDITORIAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#C5A059] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter articles..."
                      className="bg-[#060606] border border-white/12 focus:border-[#C5A059]/50 rounded-[2px] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:outline-none w-48"
                    />
                  </div>
                </div>
              </div>

              {/* Publications Rows */}
              {loading ? (
                <div className="py-20 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-[#C5A059] animate-spin" />
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="py-16 text-center px-6">
                  <p className="text-sm text-white/50 mb-3">
                    No publications in this view.
                  </p>
                  <button
                    type="button"
                    onClick={openNewArticle}
                    className="text-xs uppercase tracking-[0.2em] text-[#C5A059] hover:text-[#E6C989] cursor-pointer"
                  >
                    + Create New Article
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {filteredArticles.map((article) => (
                    <div
                      key={article.id}
                      className="p-5 hover:bg-white/[0.015] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-[2px] text-[9.5px] uppercase tracking-widest font-semibold ${
                              statusBadgeStyles[article.status]
                            }`}
                          >
                            {STATUS_LABELS[article.status]}
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.18em] text-[#C5A059]">
                            {article.category}
                          </span>
                          {article.isFeatured && article.status === "published" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#C5A059]/20 border border-[#C5A059]/50 text-[9.5px] uppercase tracking-widest text-[#F0DFB8]">
                              <Star className="w-2.5 h-2.5 fill-[#E6C989] text-[#E6C989]" />
                              Editor&apos;s Selection
                            </span>
                          )}
                        </div>

                        <h3 className="font-serif text-lg text-white font-light leading-snug mb-1">
                          {article.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/45">
                          <span>{article.authorName}</span>
                          <span>&middot;</span>
                          <span>{article.readingTimeMinutes} min read</span>
                          {article.status === "published" && article.publishedAt && (
                            <>
                              <span>&middot;</span>
                              <span>
                                Published {formatEditorialDate(article.publishedAt)}
                              </span>
                            </>
                          )}
                          {article.status === "scheduled" && article.scheduledAt && (
                            <>
                              <span>&middot;</span>
                              <span className="text-sky-300">
                                Scheduled:{" "}
                                {new Date(article.scheduledAt).toLocaleString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* One-Click Administrative Actions */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditArticle(article)}
                          title="Edit article"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-white/12 hover:border-[#C5A059]/50 text-[10px] uppercase tracking-wider text-white/80 hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-[#C5A059]" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewArticle(article)}
                          title="Preview article"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-white/12 hover:border-[#C5A059]/50 text-[10px] uppercase tracking-wider text-white/75 hover:text-white cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Preview</span>
                        </button>

                        {article.status === "published" && (
                          <Link
                            href={`/insights/${article.slug}`}
                            target="_blank"
                            title="Open permanent URL"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-white/12 hover:border-[#C5A059]/50 text-[10px] uppercase tracking-wider text-white/70 hover:text-[#E6C989]"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        )}

                        {canPublishOrApprove && (
                          <>
                            {(article.status === "draft" ||
                              article.status === "review") && (
                              <button
                                type="button"
                                onClick={() => runQuickAction(article, "approve")}
                                className="px-2.5 py-1.5 rounded-[2px] border border-[#C5A059]/40 hover:bg-[#C5A059]/15 text-[10px] uppercase tracking-wider text-[#E6C989] cursor-pointer"
                              >
                                Approve
                              </button>
                            )}

                            {article.status !== "published" &&
                              article.status !== "archived" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setScheduleTarget(article);
                                      setScheduleInput(
                                        article.scheduledAt
                                          ? new Date(article.scheduledAt)
                                              .toISOString()
                                              .slice(0, 16)
                                          : ""
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-sky-500/35 hover:bg-sky-500/15 text-[10px] uppercase tracking-wider text-sky-300 cursor-pointer"
                                  >
                                    <Calendar className="w-3 h-3" />
                                    <span>Schedule</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      runQuickAction(
                                        article,
                                        "publish",
                                        undefined,
                                        `Publish "${article.title}" live to Insights & Editorial?`
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-[2px] bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-[10px] uppercase tracking-wider text-emerald-300 font-semibold cursor-pointer"
                                  >
                                    Publish
                                  </button>
                                </>
                              )}

                            {article.status === "published" && (
                              <button
                                type="button"
                                onClick={() =>
                                  runQuickAction(
                                    article,
                                    article.isFeatured ? "unfeature" : "feature"
                                  )
                                }
                                title={
                                  article.isFeatured
                                    ? "Remove from Editor's Selection"
                                    : "Set as Editor's Selection"
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border text-[10px] uppercase tracking-wider cursor-pointer ${
                                  article.isFeatured
                                    ? "bg-[#C5A059]/20 border-[#C5A059]/60 text-[#F0DFB8]"
                                    : "border-white/15 text-white/65 hover:border-[#C5A059]/50 hover:text-[#E6C989]"
                                }`}
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    article.isFeatured ? "fill-[#E6C989]" : ""
                                  }`}
                                />
                                <span>
                                  {article.isFeatured ? "Unfeature" : "Feature"}
                                </span>
                              </button>
                            )}

                            {article.status !== "archived" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  runQuickAction(
                                    article,
                                    "archive",
                                    undefined,
                                    `Archive "${article.title}"? It will be hidden from the public publication library.`
                                  )
                                }
                                title="Archive article"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-white/12 hover:border-amber-400/40 text-[10px] uppercase tracking-wider text-white/50 hover:text-amber-300 cursor-pointer"
                              >
                                <Archive className="w-3 h-3" />
                                <span>Archive</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => runQuickAction(article, "restore")}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-[#C5A059]/40 text-[10px] uppercase tracking-wider text-[#E6C989] cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>Restore</span>
                                </button>
                                {role === "admin" && (
                                  <button
                                    type="button"
                                    onClick={() => handlePermanentDelete(article)}
                                    title="Delete permanently"
                                    className="p-1.5 rounded-[2px] border border-white/10 hover:border-red-500/45 text-white/40 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Publishing Activity Feed */}
            <div className="xl:col-span-3 bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.07] bg-[#0d0d0d]">
                <h2 className="text-[10.5px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
                  Recent Publishing Activity
                </h2>
              </div>
              <div className="divide-y divide-white/[0.06] max-h-[540px] overflow-y-auto">
                {activity.length === 0 ? (
                  <p className="p-5 text-xs text-white/40">No recent activity.</p>
                ) : (
                  activity.slice(0, 12).map((act) => (
                    <div key={act.id} className="px-5 py-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-[#E6C989] font-medium">
                        {act.action}
                      </p>
                      <p className="text-xs text-white/85 truncate mt-0.5">
                        {act.articleTitle}
                      </p>
                      <p className="text-[10.5px] text-white/40 mt-1">
                        {new Date(act.timestamp).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ════════════════════════════════════════════════════════════════
          MODE 2: SIMPLE ARTICLE EDITOR + LIVE PREVIEW
      ════════════════════════════════════════════════════════════════ */}
      {mode === "editor" && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-[3px] overflow-hidden">
          {/* Editor Header */}
          <div className="px-6 py-4 border-b border-white/[0.08] bg-[#0d0d0d] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditorTab("write")}
                className={`px-4 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.2em] cursor-pointer ${
                  editorTab === "write"
                    ? "bg-[#C5A059]/20 border border-[#C5A059]/55 text-[#E6C989] font-semibold"
                    : "border border-white/10 text-white/60 hover:text-white"
                }`}
              >
                1. Write &amp; Configure
              </button>
              <button
                type="button"
                onClick={() => setEditorTab("preview")}
                className={`px-4 py-2 rounded-[2px] text-[10.5px] uppercase tracking-[0.2em] cursor-pointer ${
                  editorTab === "preview"
                    ? "bg-[#C5A059]/20 border border-[#C5A059]/55 text-[#E6C989] font-semibold"
                    : "border border-white/10 text-white/60 hover:text-white"
                }`}
              >
                2. Live Article Preview
              </button>
              {lastAutosavedAt && (
                <span className="text-[11px] text-white/40 ml-2">
                  Auto-saved locally at {lastAutosavedAt}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveArticleWithStatus("draft")}
                className="px-4 py-2 rounded-[2px] border border-white/15 hover:border-white/35 text-[10.5px] uppercase tracking-[0.18em] text-white/80 cursor-pointer"
              >
                Save Draft
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveArticleWithStatus("review")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-amber-400/40 hover:bg-amber-500/15 text-[10.5px] uppercase tracking-[0.18em] text-amber-300 cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>Submit for Review</span>
              </button>

              {canPublishOrApprove && (
                <>
                  {form.scheduledAt && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveArticleWithStatus("scheduled")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-sky-400/45 bg-sky-500/15 text-[10.5px] uppercase tracking-[0.18em] text-sky-300 cursor-pointer"
                    >
                      <Calendar className="w-3 h-3" />
                      <span>Schedule</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveArticleWithStatus("published")}
                    className="jf-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>Publish Article</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {editorTab === "write" ? (
            <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Title, Intro, Body, References */}
              <div className="lg:col-span-8 space-y-6">
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-2">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: prev.slugEditedManually
                          ? prev.slug
                          : slugifyTitle(nextTitle),
                      }));
                    }}
                    placeholder="Enter the publication headline..."
                    className="w-full bg-[#060606] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-4 py-3 font-serif text-xl text-white placeholder:text-white/30 focus:outline-none"
                  />
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-white/45">
                    <span>Permanent URL:</span>
                    <span className="text-white/65 font-mono">
                      /insights/{form.slug || slugifyTitle(form.title) || "article-slug"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-2">
                    Short Introduction *
                  </label>
                  <textarea
                    rows={3}
                    value={form.introduction}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, introduction: e.target.value }))
                    }
                    placeholder="A concise standfirst introducing the central thesis of the publication..."
                    className="w-full bg-[#060606] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-4 py-3 text-sm leading-relaxed text-white placeholder:text-white/30 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                      Article Body * ({liveReadingTime} min read)
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => appendFormatting("## Section Heading")}
                        className="px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/10 hover:border-[#C5A059]/40 text-[10px] uppercase tracking-wider text-white/70 cursor-pointer"
                      >
                        + Heading
                      </button>
                      <button
                        type="button"
                        onClick={() => appendFormatting("### Subheading")}
                        className="px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/10 hover:border-[#C5A059]/40 text-[10px] uppercase tracking-wider text-white/70 cursor-pointer"
                      >
                        + Subheading
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          appendFormatting("> Key editorial observation or pullquote.")
                        }
                        className="px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/10 hover:border-[#C5A059]/40 text-[10px] uppercase tracking-wider text-white/70 cursor-pointer"
                      >
                        + Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => appendFormatting("- Key point one\n- Key point two")}
                        className="px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/10 hover:border-[#C5A059]/40 text-[10px] uppercase tracking-wider text-white/70 cursor-pointer"
                      >
                        + List
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={16}
                    value={form.body}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, body: e.target.value }))
                    }
                    placeholder="Write or paste the full article text. Separate paragraphs with a blank line. Use '## Heading' to generate automatic Table of Contents sections..."
                    className="w-full bg-[#060606] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-4 py-3.5 text-[14.5px] leading-[1.8] text-white placeholder:text-white/30 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-2">
                    References &amp; Citations (Optional — one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.referencesText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, referencesText: e.target.value }))
                    }
                    placeholder="e.g. United Nations Convention on the Recognition and Enforcement of Foreign Arbitral Awards (1958)."
                    className="w-full bg-[#060606] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-4 py-3 text-xs leading-relaxed text-white placeholder:text-white/30 focus:outline-none"
                  />
                </div>
              </div>

              {/* Right Column: Category, Cover, Author, Schedule, SEO */}
              <div className="lg:col-span-4 space-y-6">
                <div className="p-5 rounded-[3px] bg-[#070706] border border-white/10 space-y-4">
                  <div>
                    <label className="block text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold mb-2">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value as EditorialCategory,
                        }))
                      }
                      className="w-full bg-[#0c0c0c] border border-white/15 focus:border-[#C5A059]/60 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    >
                      {EDITORIAL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {canPublishOrApprove && (
                    <>
                      <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isFeatured}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              isFeatured: e.target.checked,
                            }))
                          }
                          className="accent-[#C5A059]"
                        />
                        <span className="text-xs text-white/85">
                          Feature as <strong>Editor&apos;s Selection</strong> upon
                          publication
                        </span>
                      </label>

                      <div className="pt-2 border-t border-white/[0.06]">
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-white/55 mb-1.5">
                          Schedule Publication (Optional)
                        </label>
                        <input
                          type="datetime-local"
                          value={form.scheduledAt}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              scheduledAt: e.target.value,
                            }))
                          }
                          className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Cover Image Upload & Presets */}
                <div className="p-5 rounded-[3px] bg-[#070706] border border-white/10 space-y-3">
                  <label className="block text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                    Cover Image
                  </label>

                  {form.coverImage && (
                    <div className="aspect-[16/9] rounded-[2px] overflow-hidden border border-white/10 bg-black">
                      <img
                        src={form.coverImage}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <label className="inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-[2px] border border-[#C5A059]/45 hover:bg-[#C5A059]/15 text-[10.5px] uppercase tracking-[0.18em] text-[#E6C989] cursor-pointer">
                    {uploadingCover ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {uploadingCover ? "Uploading..." : "Upload Cover Image"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {COVER_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, coverImage: preset.url }))
                        }
                        className={`px-2 py-1.5 rounded-[2px] border text-[9.5px] uppercase tracking-wider truncate cursor-pointer ${
                          form.coverImage === preset.url
                            ? "border-[#C5A059]/60 bg-[#C5A059]/15 text-[#E6C989]"
                            : "border-white/10 text-white/55 hover:text-white"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Author Information */}
                <div className="p-5 rounded-[3px] bg-[#070706] border border-white/10 space-y-3.5">
                  <span className="block text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                    Author Details
                  </span>

                  <input
                    type="text"
                    value={form.authorName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, authorName: e.target.value }))
                    }
                    placeholder="Author Full Name *"
                    className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={form.authorDesignation}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        authorDesignation: e.target.value,
                      }))
                    }
                    placeholder="Title / Role (e.g. Senior Counsel)"
                    className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={form.authorAffiliation}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        authorAffiliation: e.target.value,
                      }))
                    }
                    placeholder="Institution / Jurisdiction (e.g. London)"
                    className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={form.authorBio}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, authorBio: e.target.value }))
                    }
                    placeholder="Short author biography (optional)"
                    className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={form.conflictDisclosure}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        conflictDisclosure: e.target.value,
                      }))
                    }
                    placeholder="Conflict disclosure (optional)"
                    className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>

                {/* Automated SEO Metadata (Editable on demand) */}
                {canPublishOrApprove && (
                  <div className="p-5 rounded-[3px] bg-[#070706] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                        Automated SEO Metadata
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSeoOverrides((v) => !v)}
                        className="text-[10px] uppercase tracking-wider text-white/55 hover:text-[#E6C989] cursor-pointer"
                      >
                        {showSeoOverrides ? "Hide" : "Customise"}
                      </button>
                    </div>
                    <p className="text-[11.5px] text-white/75 truncate">
                      {computedSeo.title}
                    </p>
                    <p className="text-[11px] text-white/45 line-clamp-2">
                      {computedSeo.description || "Auto-populated from introduction."}
                    </p>

                    {showSeoOverrides && (
                      <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
                        <input
                          type="text"
                          value={form.slug}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              slug: slugifyTitle(e.target.value),
                              slugEditedManually: true,
                            }))
                          }
                          placeholder="Custom URL slug"
                          className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white font-mono focus:outline-none"
                        />
                        <input
                          type="text"
                          value={form.seoTitle}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                          }
                          placeholder="Custom SEO Title"
                          className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <textarea
                          rows={2}
                          value={form.seoDescription}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              seoDescription: e.target.value,
                            }))
                          }
                          placeholder="Custom Meta Description"
                          className="w-full bg-[#0c0c0c] border border-white/15 rounded-[2px] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Live Fidelity Preview */
            <div className="p-8 md:p-12 bg-[#050505] max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-4 text-[10.5px] uppercase tracking-[0.22em]">
                <span className="px-2.5 py-1 rounded-[2px] bg-[#CBAA69]/12 border border-[#CBAA69]/35 text-[#E6C989] font-semibold">
                  {form.category}
                </span>
                <span className="text-white/50">Live Preview</span>
                <span className="text-white/25">&middot;</span>
                <span className="text-white/55">{liveReadingTime} min read</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-light text-white leading-[1.18] mb-5">
                {form.title || "Untitled Publication"}
              </h1>

              {form.introduction && (
                <p className="font-serif text-lg sm:text-xl text-[#E4DEC9] font-light leading-[1.65] mb-6">
                  {form.introduction}
                </p>
              )}

              <div className="py-4 border-y border-white/[0.08] mb-8">
                <p className="text-sm text-white font-medium">
                  {form.authorName || "Author Name"}
                </p>
                {(form.authorDesignation || form.authorAffiliation) && (
                  <p className="text-xs text-white/55 mt-0.5">
                    {[form.authorDesignation, form.authorAffiliation]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>

              {form.coverImage && (
                <div className="rounded-[3px] overflow-hidden border border-white/10 aspect-[21/9] mb-10">
                  <img
                    src={form.coverImage}
                    alt={form.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {liveToc.length >= 2 && (
                <div className="mb-8 p-4 rounded-[3px] bg-[#0b0a08] border border-white/[0.08]">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#CBAA69] font-semibold block mb-2">
                    Generated Table of Contents
                  </span>
                  <ul className="space-y-1 text-xs text-white/65">
                    {liveToc.map((h) => (
                      <li key={h.id}>{h.text}</li>
                    ))}
                  </ul>
                </div>
              )}

              <ArticleBodyRenderer body={form.body} />
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          MODE 3: NOTIFICATIONS & AUTOMATIC BACKUPS (ADMIN ONLY)
      ════════════════════════════════════════════════════════════════ */}
      {mode === "settings" && role === "admin" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configurable Notifications */}
          <div className="p-6 md:p-8 rounded-[3px] bg-[#0a0a0a] border border-white/10 space-y-5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A059] font-semibold block mb-1">
                Editorial Alerts
              </span>
              <h2 className="font-serif text-xl text-white">
                Notification Preferences
              </h2>
            </div>

            {notifications && (
              <>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.18em] text-white/60 mb-1.5">
                    Editorial Desk Recipient Email
                  </label>
                  <input
                    type="email"
                    value={notifications.recipientEmail}
                    onChange={(e) =>
                      setNotifications({
                        ...notifications,
                        recipientEmail: e.target.value,
                      })
                    }
                    className="w-full bg-[#060606] border border-white/15 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  {(
                    [
                      { key: "onNewSubmission", label: "New contributor submissions" },
                      { key: "onPendingApproval", label: "Pending editorial approvals" },
                      { key: "onEditorialDecision", label: "Editorial approval & publication decisions" },
                      { key: "onScheduledPublish", label: "Scheduled publication confirmations" },
                      { key: "onFailedSchedule", label: "Failed scheduled publication alerts" },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between p-3 rounded-[2px] bg-[#060606] border border-white/[0.07] cursor-pointer"
                    >
                      <span className="text-xs text-white/80">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(e) =>
                          setNotifications({
                            ...notifications,
                            [item.key]: e.target.checked,
                          })
                        }
                        className="accent-[#C5A059]"
                      />
                    </label>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={saveNotificationSettings}
                  className="jf-btn-primary px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.2em] rounded-[2px] cursor-pointer"
                >
                  Save Notification Preferences
                </button>
              </>
            )}
          </div>

          {/* Automatic Backups & Reliable Restoration */}
          <div className="p-6 md:p-8 rounded-[3px] bg-[#0a0a0a] border border-white/10 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A059] font-semibold block mb-1">
                  Reliability &amp; Continuity
                </span>
                <h2 className="font-serif text-xl text-white">
                  Automatic Backups &amp; Recovery
                </h2>
              </div>

              <button
                type="button"
                onClick={exportArticlesJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] border border-[#C5A059]/45 text-[10px] uppercase tracking-[0.18em] text-[#E6C989] hover:bg-[#C5A059]/15 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>

            <p className="text-xs text-white/55 leading-relaxed">
              Snapshots are captured automatically whenever publications are
              published, archived or deleted. Restore any checkpoint in one step.
            </p>

            <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-[2px]">
              {backups.length === 0 ? (
                <p className="p-5 text-xs text-white/40">
                  Automatic snapshots will appear here as publications are updated.
                </p>
              ) : (
                backups.map((bkp) => (
                  <div
                    key={bkp.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-white/85 truncate">{bkp.reason}</p>
                      <p className="text-[10.5px] text-white/45 mt-0.5">
                        {new Date(bkp.createdAt).toLocaleString("en-GB")} &middot;{" "}
                        {bkp.articleCount} articles
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreBackupSnapshot(bkp)}
                      className="px-3 py-1.5 rounded-[2px] border border-white/15 hover:border-[#C5A059]/55 text-[10px] uppercase tracking-wider text-white/75 hover:text-[#E6C989] shrink-0 cursor-pointer"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Preview Modal */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-[#080807] border border-[#C5A059]/35 rounded-[3px] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0d0c09]">
              <span className="text-[10.5px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
                Editorial Preview &middot; {STATUS_LABELS[previewArticle.status]}
              </span>
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="p-1 text-white/55 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-10 overflow-y-auto">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#CBAA69] font-semibold block mb-2">
                {previewArticle.category} &middot; {previewArticle.readingTimeMinutes}{" "}
                min read
              </span>
              <h2 className="font-serif text-3xl text-white font-light mb-4">
                {previewArticle.title}
              </h2>
              <p className="font-serif text-lg text-[#E4DEC9] font-light mb-6">
                {previewArticle.introduction}
              </p>
              <p className="text-xs text-white/55 pb-6 mb-8 border-b border-white/10">
                {previewArticle.authorName}
                {previewArticle.authorAffiliation
                  ? ` · ${previewArticle.authorAffiliation}`
                  : ""}
              </p>
              <ArticleBodyRenderer body={previewArticle.body} />
            </div>
          </div>
        </div>
      )}

      {/* Quick Schedule Modal */}
      {scheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b0a08] border border-[#C5A059]/40 rounded-[3px] w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-white">
                Schedule Publication
              </h3>
              <button
                type="button"
                onClick={() => setScheduleTarget(null)}
                className="text-white/50 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-white/65 leading-relaxed">
              Select when <strong>{scheduleTarget.title}</strong> should
              automatically publish to Insights &amp; Editorial.
            </p>
            <input
              type="datetime-local"
              value={scheduleInput}
              onChange={(e) => setScheduleInput(e.target.value)}
              className="w-full bg-[#060606] border border-white/15 rounded-[2px] px-3.5 py-2.5 text-xs text-white focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setScheduleTarget(null)}
                className="px-4 py-2 rounded-[2px] border border-white/15 text-[10.5px] uppercase tracking-wider text-white/70 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!scheduleInput) {
                    alert("Please choose a date and time.");
                    return;
                  }
                  const target = scheduleTarget;
                  setScheduleTarget(null);
                  await runQuickAction(target, "schedule", {
                    scheduledAt: new Date(scheduleInput).toISOString(),
                  });
                }}
                className="jf-btn-primary px-5 py-2 text-[10.5px] font-bold uppercase tracking-wider rounded-[2px] cursor-pointer"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
