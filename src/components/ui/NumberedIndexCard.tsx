import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface NumberedIndexCardProps {
  number: string;
  topLabel: string;
  mainLabel: string;
  href: string;
  imageSrc: string;
  className?: string;
}

export function NumberedIndexCard({
  number,
  topLabel,
  mainLabel,
  href,
  imageSrc,
  className,
}: NumberedIndexCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex flex-col justify-between h-[280px] sm:h-[300px] w-full overflow-hidden rounded-xl transition-all duration-500",
        "bg-gradient-to-b from-[#13120e] via-[#080808] to-[#040404] border border-gold-500/20",
        "hover:border-gold-400/60 hover:shadow-[0_15px_45px_rgba(212,175,55,0.18)] hover:-translate-y-1.5",
        "shadow-[0_10px_30px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.06)]",
        className
      )}
    >
      {/* Top specular gold hairline */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-500/40 group-hover:via-gold-400/90 to-transparent transition-all duration-500 z-20" />

      {/* Soft inner radial glow behind trophy */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,_rgba(212,175,55,0.12)_0%,_transparent_68%)] group-hover:bg-[radial-gradient(ellipse_at_50%_35%,_rgba(212,175,55,0.22)_0%,_transparent_70%)] transition-colors duration-500 pointer-events-none" />

      {/* Top Bar: Index Number Badge & Subtle Division Tag */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-4">
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-black/60 border border-gold-500/30 font-serif text-xs text-gold-400 group-hover:text-gold-300 group-hover:border-gold-400/60 transition-colors backdrop-blur-md">
          {number}
        </span>
        <span className="text-[0.5rem] uppercase tracking-[0.25em] text-white/35 group-hover:text-gold-300/80 transition-colors font-semibold">
          INDEX
        </span>
      </div>

      {/* 3D Trophy Artwork positioned cleanly in upper-middle zone */}
      <div className=" absolute inset-x-0 top-6 bottom-24 flex items-center justify-center p-3 pointer-events-none z-10">
        <div className="relative w-full h-full flex items-center justify-center mix-blend-screen opacity-95 group-hover:opacity-100 transition-opacity duration-500">
          <img
            src={imageSrc}
            alt={`${topLabel} ${mainLabel}`}
            className="max-h-full max-w-[85%] object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] group-hover:scale-110 transition-transform duration-700 ease-out"
            style={{
              filter: "contrast(1.08) brightness(1.05) saturate(1.1)",
              maskImage:
                "radial-gradient(ellipse at center, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 96%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at center, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 96%)",
            }}
          />
        </div>
      </div>

      {/* Deep Dark Gradient Readability Shield at Bottom so text NEVER collides with trophy */}
      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#030303] via-[#050505]/95 to-transparent pointer-events-none z-10" />

      {/* Bottom Typography & Action Footer */}
      <div className="relative z-20 w-full px-4 pb-4 pt-6 flex flex-col items-center text-center mt-auto">
        <span className="text-[0.55rem] font-semibold uppercase tracking-[0.26em] text-gold-400 mb-1 transition-colors group-hover:text-gold-300">
          {topLabel}
        </span>
        <h3 className="font-serif text-xs sm:text-[0.82rem] xl:text-[0.88rem] text-white tracking-wider uppercase leading-snug group-hover:text-gold-100 transition-colors line-clamp-2 min-h-[2.2em] flex items-center justify-center">
          {mainLabel}
        </h3>

        <div className="mt-2.5 w-full pt-2.5 border-t border-white/[0.08] group-hover:border-gold-500/30 flex items-center justify-between transition-colors">
          <span className="text-[0.52rem] uppercase tracking-[0.22em] text-neutral-400 group-hover:text-gold-300 transition-colors font-medium">
            View Directory
          </span>
          <div className="w-6 h-6 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center transition-all duration-300 group-hover:bg-gold-500/25 group-hover:border-gold-400">
            <ArrowRight className="w-3 h-3 text-gold-400 group-hover:text-gold-200 group-hover:translate-x-0.5 transition-all duration-300" />
          </div>
        </div>
      </div>
    </Link>
  );
}
