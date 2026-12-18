"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert" className="flex max-w-xl flex-col items-start gap-3 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground">This page couldn&apos;t load. Your projects are safe. Try again, and if it keeps happening, send me the code below.</p>
      {error.digest && <code className="rounded bg-card px-2 py-1 text-sm">{error.digest}</code>}
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
