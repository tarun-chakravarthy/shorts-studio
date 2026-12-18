"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Today" },
  { href: "/projects", label: "Projects" },
  { href: "/insights", label: "Insights" },
];

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-primary font-display text-lg font-extrabold text-primary-foreground">T</span>
          <span className="font-display text-xl font-bold [font-stretch:85%]">Shorts studio</span>
        </Link>
        <nav aria-label="Main" className="flex gap-1">
          {NAV.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn("rounded-full px-4 py-2 text-sm", active ? "bg-foreground font-semibold text-background" : "text-muted-foreground hover:text-foreground")}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
