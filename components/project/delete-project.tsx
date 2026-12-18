"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Two-step delete: the first click asks, the second deletes. Escape or Cancel backs out. */
export function DeleteProject({ id, title, readOnly }: { id: string; title: string; readOnly: boolean }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!asking) return;
    // Focus the safe choice when deleting isn't possible; Escape backs out from anywhere.
    (readOnly ? cancelRef : confirmRef).current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAsking(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asking, readOnly]);

  async function remove() {
    setBusy(true);
    setMsg("");
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setBusy(false);
      return setMsg((await res.json().catch(() => ({}))).error ?? "Couldn't delete.");
    }
    router.push("/projects");
    router.refresh();
  }

  if (!asking) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setAsking(true)}>
        <Trash2 aria-hidden />
        Delete project
      </Button>
    );
  }

  return (
    <div role="alertdialog" aria-labelledby="del-title" aria-describedby="del-desc" className="flex flex-col gap-3 rounded-xl border border-destructive p-4">
      <p id="del-title" className="font-semibold">Delete “{title}”?</p>
      <p id="del-desc" className="text-sm text-muted-foreground">Its whole storyboard goes too. This can&apos;t be undone.</p>
      <div className="flex flex-wrap gap-2">
        <Button ref={confirmRef} variant="destructive" onClick={remove} disabled={busy || readOnly} title={readOnly ? "Connect a database to delete projects" : undefined}>
          {busy ? "Deleting…" : "Delete for good"}
        </Button>
        <Button ref={cancelRef} variant="outline" onClick={() => setAsking(false)}>Cancel</Button>
      </div>
      {readOnly && <p className="text-sm text-muted-foreground">Connect a database to delete projects.</p>}
      {msg && <p role="status" className="text-sm text-destructive">{msg}</p>}
    </div>
  );
}
