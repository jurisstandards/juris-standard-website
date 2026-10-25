import { useSubmissionStore, Track } from "@/lib/submissionStore";
import { motion } from "framer-motion";
import { Building2, Diamond, Gavel, Sparkles, Star, Lightbulb, ChevronRight, ArrowLeft } from "lucide-react";

const tracks = [
  {
    id: 'law_firm_excellence' as Track,
    num: "01",
    title: "Law Firm Excellence™",
    icon: Building2,
    description: "Recognition for law firms demonstrating institutional excellence across legal practice, leadership and professional standards.",
    footer: "Firm Registration"
  },
  {
    id: 'corporate_elite' as Track,
    num: "02",
    title: "Corporate Elite™",
    icon: Diamond,
    description: "Recognition for distinguished legal practitioners demonstrating excellence within corporate, M&A, and transactional fields.",
    footer: "Individual Registration"
  },
  {
    id: 'litigation_masters' as Track,
    num: "03",
    title: "Litigation Masters™",
    icon: Gavel,
    description: "Recognition for exceptional dispute resolution, arbitration, and litigation counsel shaping major legal outcomes.",
    footer: "Individual Registration"
  },
  {
    id: 'women_leaders' as Track,
    num: "04",
    title: "Women Leaders™",
    icon: Sparkles,
    description: "Celebrating outstanding female practitioners breaking barriers and leading the legal profession globally.",
    footer: "Individual Registration"
  },
  {
    id: 'future_leaders' as Track,
    num: "05",
    title: "Future Leaders™",
    icon: Star,
    description: "Recognising the most promising next-generation legal minds and rising partners across jurisdictions.",
    footer: "Individual Registration"
  },
  {
    id: 'legal_innovation' as Track,
    num: "06",
    title: "Legal Innovation Excellence™",
    icon: Lightbulb,
    description: "Recognition for organisations transforming legal services through innovation, artificial intelligence and technology.",
    footer: "Organisation Registration"
  }
];

export function TrackSelection() {
  const { setTrack, setStage, isNavigatingBack } = useSubmissionStore();

  const handleSelectTrack = (track: Track) => {
    setTrack(track);
    setStage('programme_selection');
  };

  return (
    <div className="flex flex-col justify-center min-h-[88vh] pt-28 pb-10 px-6 lg:px-12 relative z-10 w-full max-w-[1400px] mx-auto">
      <motion.div
        initial={isNavigatingBack ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 pb-6 border-b border-white/10"
      >
        <div>
          <div className="flex items-center gap-3 mb-2.5">
            <div className="w-6 h-[1px] bg-gold-400" />
            <span className="text-gold-400 text-[0.6rem] font-semibold uppercase tracking-[0.3em]">
              Step 01 of 04 · Recognition Division
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif text-white uppercase tracking-wide font-light drop-shadow-md mb-2">
            Select Recognition Track
          </h2>
          <p className="text-neutral-300 text-xs md:text-sm font-light leading-relaxed max-w-2xl">
            Select the official editorial division that most accurately reflects your professional identity or institutional classification.
          </p>
        </div>
        
        <button
          onClick={() => setStage('welcome')}
          className="group inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-white/[0.03] hover:bg-gold-500/10 border border-white/10 hover:border-gold-500/30 text-neutral-300 hover:text-gold-300 transition-all text-[0.6rem] uppercase tracking-[0.2em] font-semibold self-start md:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-gold-400/80" />
          Back to Welcome
        </button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 xl:gap-5 w-full">
        {tracks.map((track, i) => (
          <motion.div
            key={track.id}
            initial={isNavigatingBack ? false : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: isNavigatingBack ? 0 : i * 0.05 }}
            className="group relative rounded-xl bg-[#0b0b0b]/85 backdrop-blur-xl border border-white/10 shadow-[0_15px_35px_rgba(0,0,0,0.6)] p-6 flex flex-col h-full cursor-pointer transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/45 hover:shadow-[0_20px_45px_rgba(197,160,89,0.12)] overflow-hidden"
            onClick={() => handleSelectTrack(track.id)}
          >
            {/* Elegant Top Highlight */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold-500/25 group-hover:via-gold-400/70 to-transparent transition-all duration-500" />
            
            {/* Hover Radial Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(197,160,89,0.10)_0%,_transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="flex justify-between items-center w-full mb-5 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-gradient-to-b from-[#1a1710] to-[#0d0d0d] border border-gold-500/25 group-hover:border-gold-400/60 flex items-center justify-center shadow-[0_4px_15px_rgba(197,160,89,0.08)] transition-all duration-300">
                  <track.icon className="w-5 h-5 text-gold-400 group-hover:text-gold-300 transition-colors duration-300" strokeWidth={1.5} />
                </div>
                <span className="text-[0.58rem] font-serif tracking-[0.25em] text-gold-400/70 uppercase font-semibold">
                  Track {track.num}
                </span>
              </div>
              
              {/* Premium Circular Action Button */}
              <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:bg-gold-500/15 group-hover:border-gold-500/40 transition-all duration-300">
                <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-gold-300 transition-transform duration-300 group-hover:translate-x-0.5" />
              </div>
            </div>

            <div className="relative z-10 flex-1 flex flex-col">
              <h3 className="text-lg xl:text-[1.15rem] font-serif text-white group-hover:text-gold-100 transition-colors duration-300 mb-2 drop-shadow-sm">
                {track.title}
              </h3>
              
              <p className="text-neutral-400 text-xs leading-relaxed mb-5 group-hover:text-neutral-300 transition-colors duration-300 flex-1 font-light">
                {track.description}
              </p>
              
              <div className="flex items-center justify-between text-[0.56rem] uppercase tracking-[0.22em] font-semibold text-neutral-400 group-hover:text-gold-300 transition-colors duration-300 pt-3.5 border-t border-white/[0.07] group-hover:border-gold-500/25 w-full mt-auto">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold-400 shadow-[0_0_6px_rgba(197,160,89,0.8)] opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                  <span>{track.footer}</span>
                </div>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-gold-400">
                  Select &rarr;
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
