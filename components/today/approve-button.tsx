"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { ProjectStep } from "@/lib/db/schema";

const NEXT: Partial<Record<ProjectStep, ProjectStep>> = { idea: "script", script: "story", story: "build", review: "done" };
const LABEL: Partial<Record<ProjectStep, string>> = { idea: "Start it", script: "Approve script", story: "Approve story", review: "Approve video" };

export function ApproveButton({ id, step, readOnly }: { id: string; step: ProjectStep; readOnly: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const next = NEXT[step];
  if (!next) return null;

  async function approve() {
    setMsg("");
    const res = await fetch(`/api/projects/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: next }) });
    if (!res.ok) return setMsg((await res.json().catch(() => ({}))).error ?? "Couldn't save.");
    start(() => router.refresh());
  }

  return (
    <>
      <Button onClick={approve} disabled={pending || readOnly} title={readOnly ? "Connect a database to save changes" : undefined}>
        {pending ? "Saving…" : LABEL[step]}
      </Button>
      {msg && <p role="status" className="basis-full text-sm text-destructive">{msg}</p>}
    </>
  );
}
