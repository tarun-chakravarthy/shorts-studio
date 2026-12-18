"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/insights/youtube", label: "YouTube" },
  { href: "/insights/instagram", label: "Instagram" },
];

/** Tabs are links, so each platform has its own URL and only its data is fetched. */
export function PlatformTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Platform" className="flex gap-1 border-b">
      {TABS.map((t) => {
        const active = path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn("-mb-px border-b-2 px-4 py-2.5 text-sm font-medium", active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
