"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NewIdeaForm({ readOnly }: { readOnly: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, idea: title }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg(body.error ?? "Couldn't save.");
    setTitle("");
    start(() => router.push(`/projects/${body.project.id}`));
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor="new-idea" className="text-sm font-medium">New idea</label>
      <div className="flex gap-2">
        <input
          id="new-idea"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Why Sydney rent is rising, explained in Telugu"
          disabled={readOnly}
          className="h-11 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:opacity-60"
        />
        <Button type="submit" disabled={readOnly || pending || title.trim().length < 3}>
          <Plus aria-hidden />
          Start
        </Button>
      </div>
      {readOnly ? <p className="text-xs text-muted-foreground">Connect a database to add ideas here. Until then, give me ideas in chat.</p> : msg && <p role="status" className="text-sm text-destructive">{msg}</p>}
    </form>
  );
}
