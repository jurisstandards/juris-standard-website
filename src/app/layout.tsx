import type { Metadata } from "next";
import { Montserrat, Outfit, Cinzel, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { AnalystConcierge } from "@/components/ui/AnalystConcierge";
import { IntelligenceAlert } from "@/components/ui/IntelligenceAlert";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-cinzel", // Keeping variable name same so we don't need to change globals.css
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const cinzelDisplay = Cinzel({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cormorantEditorial = Cormorant_Garamond({
  variable: "--font-editorial-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Juris Standard | The Global Standard of Legal Excellence",
  description: "An independent institution for legal rankings, intelligence, recognition, and global professional influence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${outfit.variable} ${cinzelDisplay.variable} ${cormorantEditorial.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground overflow-x-hidden selection:bg-gold-500/30">
        {children}
        <IntelligenceAlert />
        <AnalystConcierge />
      </body>
    </html>
  );
}
