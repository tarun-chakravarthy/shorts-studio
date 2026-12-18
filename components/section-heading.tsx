import { cn } from "@/lib/utils";

const TONES = {
  urgent: "text-destructive [&>i]:bg-destructive",
  working: "text-info [&>i]:bg-info",
  done: "text-primary [&>i]:bg-primary",
  quiet: "text-muted-foreground [&>i]:hidden",
} as const;

export function SectionHeading({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <h2 className={cn("eyebrow flex items-center gap-2", TONES[tone])}>
      <i className="size-2 rounded-full" aria-hidden />
      {children}
    </h2>
  );
}
