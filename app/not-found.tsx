import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex max-w-xl flex-col items-start gap-3 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">That project or page doesn&apos;t exist, or it was removed.</p>
      <Link href="/projects" className={buttonVariants()}>Go to Projects</Link>
    </div>
  );
}
