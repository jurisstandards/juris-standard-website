import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface PremiumIndexCardProps {
  number?: string;
  topLabel: string;
  mainLabel: string;
  subtitle?: string;
  href: string;
  imageSrc: string;
  className?: string;
}

export function PremiumIndexCard({
  number,
  topLabel,
  mainLabel,
  subtitle,
  href,
  imageSrc,
  className,
}: PremiumIndexCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex flex-col justify-between h-[430px] w-full max-w-[320px] mx-auto overflow-hidden rounded-xl transition-all duration-700 ease-out",
        "bg-gradient-to-b from-[#0d0b07] via-[#040404] to-[#010101] border border-gold-500/20",
        "hover:border-gold-400/65 hover:shadow-[0_20px_55px_rgba(212,175,55,0.22)] hover:-translate-y-2",
        "shadow-[0_12px_35px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]",
        className
      )}
    >
      {/* Top Metallic Gold Edge Highlight */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-500/45 group-hover:via-gold-300 to-transparent transition-all duration-700 z-20" />

      {/* Warm Golden Radial Spotlight behind 3D Sculpture */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_54%,_rgba(212,175,55,0.14)_0%,_transparent_68%)] group-hover:bg-[radial-gradient(ellipse_at_50%_54%,_rgba(212,175,55,0.24)_0%,_transparent_70%)] transition-all duration-700 pointer-events-none" />

      {/* Top Editorial Header */}
      <div className="relative z-20 pt-6 px-6">
        <div className="flex items-center justify-between mb-3">
          {number ? (
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-gold-500/10 border border-gold-500/30 font-serif text-[0.68rem] text-gold-400 group-hover:text-gold-300 group-hover:border-gold-400/60 transition-colors">
              {number}
            </span>
          ) : (
            <span className="w-6 h-[1px] bg-gold-500/60 group-hover:w-10 group-hover:bg-gold-400 transition-all duration-500" />
          )}
          <span className="text-[0.48rem] uppercase tracking-[0.28em] text-gold-400/60 group-hover:text-gold-300 transition-colors font-semibold">
            OFFICIAL TRACK
          </span>
        </div>

        <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.28em] text-gold-400 mb-1 transition-colors duration-500 group-hover:text-gold-300">
          {topLabel}
        </span>
        <h3 className="font-serif text-[1.15rem] xl:text-[1.22rem] text-[#FFFFF0] tracking-wide uppercase leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] group-hover:text-white transition-colors duration-500">
          {mainLabel}
        </h3>
        {subtitle && (
          <p className="text-[0.65rem] text-neutral-400 font-light mt-1 line-clamp-1 group-hover:text-neutral-300 transition-colors">
            {subtitle}
          </p>
        )}
      </div>

      {/* 3D 24k Gold Sculpture Showcase in Center (Seamless Radial Mask eliminates box edges) */}
      <div className="absolute inset-x-0 top-24 bottom-16 flex items-center justify-center p-3 pointer-events-none z-10">
        <div className="relative w-full h-full flex items-center justify-center mix-blend-lighten">
          <img
            src={imageSrc}
            alt={`${topLabel} ${mainLabel}`}
            className="w-[92%] h-[92%] object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.95)] group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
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

      {/* Bottom Readability Vignette + Action Bar */}
      <div className="relative z-20 mt-auto px-6 pb-5 pt-4 bg-gradient-to-t from-[#020202] via-[#020202]/90 to-transparent">
        <div className="pt-3 border-t border-white/[0.08] group-hover:border-gold-500/35 flex items-center justify-between transition-colors duration-500">
          <span className="text-[0.55rem] uppercase tracking-[0.24em] text-neutral-400 group-hover:text-gold-300 font-semibold transition-colors duration-300">
            Explore Division
          </span>
          <div className="w-8 h-8 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center transition-all duration-500 group-hover:bg-gold-500/25 group-hover:border-gold-400 group-hover:shadow-[0_0_18px_rgba(212,175,55,0.35)]">
            <ArrowRight className="w-3.5 h-3.5 text-gold-400 group-hover:text-gold-200 transition-all duration-500 transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
