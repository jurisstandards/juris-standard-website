import React from "react";
import { headingAnchorId } from "@/lib/editorialTypes";

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Supports **bold** and *italic* cleanly without raw HTML injection
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F6F3EB]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return (
        <em key={idx} className="italic text-[#EFEBD9]">
          {tok.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{tok}</React.Fragment>;
  });
}

export function ArticleBodyRenderer({ body }: { body: string }) {
  if (!body) return null;

  const lines = body.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = (keyPrefix: string) => {
    if (paragraphBuffer.length === 0) return;
    const joined = paragraphBuffer.join(" ").trim();
    if (joined) {
      elements.push(
        <p
          key={`p-${keyPrefix}`}
          className="text-[16.5px] md:text-[17.5px] leading-[1.88] text-[#DDD8CC] font-light mb-6"
        >
          {renderInlineFormatting(joined)}
        </p>
      );
    }
    paragraphBuffer = [];
  };

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul
        key={`ul-${keyPrefix}`}
        className="my-6 space-y-3 pl-5 border-l border-[#CBAA69]/25"
      >
        {listBuffer.map((item, i) => (
          <li
            key={i}
            className="text-[16px] md:text-[17px] leading-[1.8] text-[#DDD8CC] font-light flex items-start gap-3"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#CBAA69] mt-3 shrink-0" />
            <span>{renderInlineFormatting(item)}</span>
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, lineIdx) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushParagraph(String(lineIdx));
      flushList(String(lineIdx));
      return;
    }

    if (trimmed.startsWith("## ")) {
      flushParagraph(String(lineIdx));
      flushList(String(lineIdx));
      const text = trimmed.slice(3).trim();
      const id = headingAnchorId(text, lineIdx);
      elements.push(
        <h2
          id={id}
          key={`h2-${lineIdx}`}
          className="scroll-mt-28 font-serif text-2xl md:text-[1.75rem] text-white font-light leading-[1.3] mt-12 mb-5 pt-2 border-t border-white/[0.06]"
        >
          {text}
        </h2>
      );
      return;
    }

    if (trimmed.startsWith("### ")) {
      flushParagraph(String(lineIdx));
      flushList(String(lineIdx));
      const text = trimmed.slice(4).trim();
      const id = headingAnchorId(text, lineIdx);
      elements.push(
        <h3
          id={id}
          key={`h3-${lineIdx}`}
          className="scroll-mt-28 font-serif text-xl md:text-[1.35rem] text-[#F2EEE4] font-normal leading-[1.35] mt-8 mb-3.5"
        >
          {text}
        </h3>
      );
      return;
    }

    if (trimmed.startsWith("> ")) {
      flushParagraph(String(lineIdx));
      flushList(String(lineIdx));
      const quote = trimmed.slice(2).trim();
      elements.push(
        <blockquote
          key={`q-${lineIdx}`}
          className="my-9 py-5 px-6 md:px-8 border-l-2 border-[#CBAA69] bg-[#0d0c09] rounded-r-[2px]"
        >
          <p className="font-serif text-lg md:text-[1.3rem] italic leading-[1.65] text-[#EFE8D5] font-light">
            &ldquo;{renderInlineFormatting(quote)}&rdquo;
          </p>
        </blockquote>
      );
      return;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      flushParagraph(String(lineIdx));
      listBuffer.push(trimmed.slice(2).trim());
      return;
    }

    flushList(String(lineIdx));
    paragraphBuffer.push(trimmed);
  });

  flushParagraph("end");
  flushList("end");

  return <div className="editorial-prose">{elements}</div>;
}
