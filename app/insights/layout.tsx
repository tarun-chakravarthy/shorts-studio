import type { Metadata } from "next";
import { PlatformTabs } from "@/components/insights/platform-tabs";

export const metadata: Metadata = { title: { default: "Insights", template: "%s insights · Shorts studio" } };

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Insights</h1>
      <PlatformTabs />
      {children}
    </div>
  );
}
