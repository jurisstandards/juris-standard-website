"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  sublabel?: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
  group?: string;
}

export default function AdminNavLinks({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  // Group items while preserving order
  const groups: { name: string; list: NavItem[] }[] = [];
  items.forEach((item) => {
    const gName = item.group || "Navigation";
    const existing = groups.find((g) => g.name === gName);
    if (existing) existing.list.push(item);
    else groups.push({ name: gName, list: [item] });
  });

  return (
    <div className="flex flex-col gap-6">
      {groups.map((grp) => (
        <div key={grp.name}>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C5A059]/70 px-3.5 mb-2 font-semibold">
            {grp.name}
          </p>
          <div className="flex flex-col gap-1">
            {grp.list.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-[3px] transition-all duration-200 group relative border",
                    isActive
                      ? "bg-gradient-to-r from-[#C5A059]/20 via-[#C5A059]/[0.07] to-transparent border-[#C5A059]/45 text-white shadow-[0_4px_20px_rgba(197,160,89,0.08)]"
                      : "border-transparent text-white/60 hover:text-white hover:bg-white/[0.04]"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-[#C5A059] rounded-r" />
                  )}
                  <Icon
                    className={cn(
                      "w-4 h-4 shrink-0 transition-colors",
                      isActive ? "text-[#E3CDA4]" : "text-white/45 group-hover:text-[#C5A059]"
                    )}
                    strokeWidth={1.6}
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-medium tracking-wide truncate">
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span className="text-[9.5px] text-white/35 truncate">
                        {item.sublabel}
                      </span>
                    )}
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 min-w-[20px] rounded-full bg-[#C5A059] text-[#050505] text-[10px] font-bold flex items-center justify-center">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
