import Link from "next/link";

const footerLinks = {
  "The Index": [
    { name: "Law Firm Excellence", href: "/juris-index/law-firms" },
    { name: "Corporate Elite", href: "/juris-index/professionals/corporate-elite" },
    { name: "Litigation Masters", href: "/juris-index/professionals/litigation-masters" },
    { name: "Women Leaders", href: "/juris-index/professionals/women-leaders" },
    { name: "Future Leaders", href: "/juris-index/professionals/future-leaders" },
    { name: "Legal Innovators", href: "/juris-index/legal-innovation" },
  ],
  "Insights & Editorial": [
    { name: "Editor's Selection", href: "/insights" },
    { name: "Articles", href: "/insights#publication-library" },
    { name: "Thought Leadership", href: "/insights#publication-library" },
    { name: "Commentary", href: "/insights#publication-library" },
    { name: "Publication Library", href: "/insights#publication-library" },
  ],
  Intelligence: [
    { name: "Market Reports", href: "/intelligence" },
    { name: "Trends & Analysis", href: "/intelligence" },
    { name: "Deal Intelligence", href: "/intelligence" },
    { name: "Jurisdiction Reports", href: "/intelligence" },
  ],
  Network: [
    { name: "Global Legal Network", href: "/network" },
    { name: "Private Membership", href: "/membership" },
    { name: "Enter the Index", href: "/enter-the-index" },
    { name: "Request Access", href: "/request-access" },
  ],
  Institution: [
    { name: "About Juris Standard", href: "/about" },
    { name: "Methodology", href: "/methodology" },
    { name: "Awards & Recognition", href: "/awards" },
    { name: "Insights & Editorial", href: "/insights" },
  ],
};

export function Footer() {
  return (
    <footer className="relative z-10 w-full bg-black border-t border-white/5 pt-24 pb-12">
      <div className="w-full max-w-[1400px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 lg:gap-8 mb-16">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-start group mb-6">
              <div className="h-[52px] w-auto relative flex-shrink-0 transition-all duration-300 group-hover:opacity-90">
                <img
                  src="/logo/logo-horizontal-stacked.png"
                  alt="Juris Standard"
                  className="h-full w-auto object-contain brightness-90 group-hover:brightness-100 transition-all"
                />
              </div>
            </Link>
            <p className="text-white/45 text-xs leading-relaxed max-w-xs">
              Excellence is Measured.
              <br />
              Legacy is Earned.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white tracking-[0.1em] text-xs uppercase mb-6 font-semibold">
                {title}
              </h4>
              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-white/50 hover:text-gold-400 transition-colors text-xs"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between text-white/30 text-[0.65rem] uppercase tracking-widest">
          <p>&copy; {new Date().getFullYear()} Juris Standard. All rights reserved.</p>
          <p className="mt-4 md:mt-0 tracking-[0.2em]">
            The Global Standard for Legal Excellence.
          </p>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <Link href="/about" className="hover:text-gold-400 transition-colors">
              About
            </Link>
            <Link href="/methodology" className="hover:text-gold-400 transition-colors">
              Methodology
            </Link>
            <Link href="/insights" className="hover:text-gold-400 transition-colors">
              Insights
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
