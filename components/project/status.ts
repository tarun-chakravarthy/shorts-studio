import type { Status } from "@/lib/storyboard";

export const STATUS_LABEL: Record<Status, string> = { review: "Needs you", draft: "Claude's turn", ready: "Ready to build", posted: "Posted" };
export const STATUS_VARIANT = { review: "destructive", draft: "info", ready: "default", posted: "outline" } as const;
