import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AboutInstitutionClient } from "@/components/about/AboutInstitutionClient";

export const metadata: Metadata = {
  title: "About Juris Standard | The Global Standard for Legal Excellence",
  description:
    "Juris Standard is an independent legal editorial and research institution working towards a more informed, connected and considered understanding of excellence across the legal profession.",
  openGraph: {
    title: "About Juris Standard | The Global Standard for Legal Excellence",
    description:
      "An independent legal editorial and research institution dedicated to recognising professional excellence, legal intelligence and cross-border engagement.",
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 flex flex-col overflow-x-hidden font-sans">
      <Navbar />
      <AboutInstitutionClient />
      <Footer />
    </main>
  );
}
