import { EditorialJourney } from "@/components/submission/EditorialJourney";
import { Navbar } from "@/components/layout/Navbar";

export const metadata = {
  title: "Enter the Index | Juris Standard",
  description: "Official Editorial Submission Portal for The Juris Standard Index™.",
};

export default function EnterTheIndexPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#050505] text-white relative overflow-x-hidden selection:bg-gold-500/30 font-sans">
      <Navbar />

      {/* Global Architectural Ambient Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Subtle Architectural Hallway Image with deep luxury masking */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.22] scale-105 transition-transform duration-1000"
          style={{ backgroundImage: "url('/collections/hero_hall.jpg')" }}
        />
        {/* Multi-layer directional vignette gradients for razor-sharp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#040404] via-[#050505]/92 to-[#050505]/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040404] via-transparent to-[#040404]/90" />
        <div className="absolute top-0 left-0 w-[900px] h-[900px] bg-[radial-gradient(ellipse_at_center,_rgba(197,160,89,0.10)_0%,_transparent_65%)] -translate-x-1/4 -translate-y-1/4" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,_rgba(197,160,89,0.07)_0%,_transparent_65%)] translate-x-1/4 translate-y-1/4" />
      </div>

      {/* Main Experience Mount */}
      <div className="relative z-10 flex flex-col flex-1 min-h-screen">
        <EditorialJourney />
      </div>
    </main>
  );
}
