"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Copies a ready prompt for this stage. Paste it in Claude; Claude fills the stage through the API. */
export function AskClaude({ projectId, label = "Ask Claude", variant = "outline" }: { projectId: string; label?: string; variant?: "outline" | "default" | "ghost" }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      const text = await (await fetch(`/api/projects/${projectId}/prompt`)).text();
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }
  return (
    <Button variant={variant} onClick={copy} title="Copies a prompt with everything decided so far. Paste it into Claude.">
      <Sparkles aria-hidden />
      {state === "copied" ? "Prompt copied, paste it in Claude" : state === "failed" ? "Couldn't copy" : label}
    </Button>
  );
}
