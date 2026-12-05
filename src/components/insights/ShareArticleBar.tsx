"use client";

import { useState } from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";

interface ShareArticleBarProps {
  title: string;
  slug: string;
}

export function ShareArticleBar({ title, slug }: ShareArticleBarProps) {
  const [copied, setCopied] = useState(false);

  const getUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/insights/${slug}`;
    }
    return `https://jurisstandard.com/insights/${slug}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback ignored
    }
  };

  const shareLinkedIn = () => {
    const url = encodeURIComponent(getUrl());
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareX = () => {
    const url = encodeURIComponent(getUrl());
    const text = encodeURIComponent(`${title} — Juris Standard Insights & Editorial`);
    window.open(
      `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareEmail = () => {
    const subject = encodeURIComponent(`${title} | Juris Standard`);
    const body = encodeURIComponent(
      `${title}\n\nRead on Juris Standard Insights & Editorial:\n${getUrl()}`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.22em] text-white/45 mr-1">
        <Share2 className="w-3.5 h-3.5 text-[#CBAA69]" />
        Share
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-white/12 hover:border-[#CBAA69]/50 bg-white/[0.02] text-[10.5px] uppercase tracking-[0.16em] text-white/75 hover:text-[#E6C989] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3 text-emerald-400" />
            <span className="text-emerald-300">Link Copied</span>
          </>
        ) : (
          <>
            <Link2 className="w-3 h-3 text-[#CBAA69]" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={shareLinkedIn}
        className="px-3 py-1.5 rounded-[2px] border border-white/12 hover:border-[#CBAA69]/50 bg-white/[0.02] text-[10.5px] uppercase tracking-[0.16em] text-white/75 hover:text-[#E6C989] transition-colors cursor-pointer"
      >
        LinkedIn
      </button>

      <button
        type="button"
        onClick={shareX}
        className="px-3 py-1.5 rounded-[2px] border border-white/12 hover:border-[#CBAA69]/50 bg-white/[0.02] text-[10.5px] uppercase tracking-[0.16em] text-white/75 hover:text-[#E6C989] transition-colors cursor-pointer"
      >
        X
      </button>

      <button
        type="button"
        onClick={shareEmail}
        aria-label="Share via email"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-white/12 hover:border-[#CBAA69]/50 bg-white/[0.02] text-[10.5px] uppercase tracking-[0.16em] text-white/75 hover:text-[#E6C989] transition-colors cursor-pointer"
      >
        <Mail className="w-3 h-3 text-[#CBAA69]" />
        <span>Email</span>
      </button>
    </div>
  );
}
