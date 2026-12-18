"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

type Action = { action: "approve" } | { action: "pick-angle"; angleId: string } | { action: "reopen"; stage: string } | { action: "mark-posted" };

/** Sends one storyboard action, then refreshes the page's server data. */
export function ActionButton({
  projectId,
  body,
  children,
  variant = "default",
  size = "default",
  disabled,
  readOnly,
}: {
  projectId: string;
  body: Action;
  children: React.ReactNode;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm";
  disabled?: boolean;
  readOnly: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  async function run() {
    setMsg("");
    const res = await fetch(`/api/projects/${projectId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) return setMsg((await res.json().catch(() => ({}))).error ?? "Couldn't save.");
    start(() => router.refresh());
  }

  return (
    <>
      <Button variant={variant} size={size} onClick={run} disabled={pending || disabled || readOnly} title={readOnly ? "Connect a database to save changes" : undefined}>
        {pending ? "Saving…" : children}
      </Button>
      {msg && <span role="status" className="basis-full text-sm text-destructive">{msg}</span>}
    </>
  );
}
