import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MethodologyLuxuryClient } from "@/components/methodology/MethodologyLuxuryClient";

export const metadata: Metadata = {
  title: "Editorial Methodology | The Juris Standard Index™",
  description:
    "The Juris Standard Index is founded upon a structured six-stage editorial methodology designed to recognise professional excellence through independent research, consistent standards, and institutional integrity.",
};

export default function MethodologyPage() {
  return (
    <main className="min-h-screen bg-[#040404] text-[#FFFFF0] selection:bg-[#C5A059]/30 flex flex-col overflow-x-clip font-sans">
      <Navbar />
      <MethodologyLuxuryClient />
      <Footer />
    </main>
  );
}
