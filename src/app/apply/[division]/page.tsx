import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { EditorialJourney } from "@/components/submission/EditorialJourney";
import { resolveDirectDivision } from "@/lib/directApplyLinks";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ division: string }>;
}): Promise<Metadata> {
  const { division } = await params;
  const resolved = resolveDirectDivision(division);

  if (!resolved) {
    return {
      title: "Official Application Portal | The Juris Standard Index™",
    };
  }

  return {
    title: `Apply for ${resolved.title} | The Juris Standard Index™`,
    description: resolved.tagline,
    openGraph: {
      title: `Official Application Portal — ${resolved.title}`,
      description: resolved.tagline,
      type: "website",
    },
  };
}

export default async function DirectDivisionApplyPage({
  params,
}: {
  params: Promise<{ division: string }>;
}) {
  const { division } = await params;
  const resolved = resolveDirectDivision(division);

  if (!resolved) {
    notFound();
  }

  return (
    <main className="min-h-screen flex flex-col bg-[#050505] text-white relative overflow-x-clip selection:bg-[#C5A059]/30 font-sans">
      <Navbar />

      {/* Architectural Ambient Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.22] scale-105"
          style={{ backgroundImage: "url('/collections/hero_hall.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040404] via-[#050505]/92 to-[#050505]/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040404] via-transparent to-[#040404]/90" />
      </div>

      <div className="relative z-10 flex flex-col flex-1 min-h-screen">
        <EditorialJourney initialDivisionSlug={resolved.slug} />
      </div>
    </main>
  );
}
