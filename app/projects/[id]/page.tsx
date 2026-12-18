import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApproveButton } from "@/components/today/approve-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProject, isReadOnly } from "@/lib/repo/projects";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).id);
  return { title: p?.titleEn ?? p?.title ?? "Project" };
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).id);
  if (!p) notFound();
  const lines = p.script?.split("\n").filter(Boolean) ?? [];
  const kit = [
    ["Thumbnail text", p.thumbnail],
    ["Pinned comment", p.pinnedComment],
    ["End card", p.endCard],
    ["Post", p.postOn],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="flex flex-wrap items-start gap-8">
      <article className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
        <Link href="/projects" className="text-sm text-muted-foreground hover:text-foreground">← Projects</Link>
        <div>
          <div className="flex flex-wrap gap-2"><Badge className="capitalize">{p.step}</Badge>{p.series && <Badge variant="outline">{p.series}</Badge>}</div>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{p.title}</h1>
          {p.titleEn && <p className="mt-1 text-muted-foreground">{p.titleEn}</p>}
        </div>
        {p.why && <p className="text-lg">{p.why}</p>}
        {lines.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Script</CardTitle></CardHeader>
            <CardContent>
              <ol lang="te" data-testid="script" className="space-y-3 font-display text-lg leading-relaxed">
                {lines.map((l, i) => (
                  <li key={i} className="grid grid-cols-[2.5rem_1fr]"><span className="pt-1 text-xs tabular-nums text-muted-foreground">{i + 1}</span><span>{l}</span></li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}
        <div className="flex flex-wrap gap-2">
          <ApproveButton id={p.id} step={p.step} readOnly={isReadOnly()} />
        </div>
      </article>

      <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-4">
        {p.approach && (
          <Card><CardHeader><CardTitle>Approach</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">{p.approach}</CardContent></Card>
        )}
        {kit.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Posting kit</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-3">
              {kit.map(([k, v]) => (<div key={k}><div className="text-xs text-muted-foreground">{k}</div><div lang="te">{v}</div></div>))}
            </CardContent>
          </Card>
        )}
        {p.sources.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Sources</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-1.5">
              {p.sources.map((s) => (
                <a key={s} href={s} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "link", className: "h-auto justify-start p-0 whitespace-normal break-all text-left" })}>{new URL(s).hostname}</a>
              ))}
            </CardContent>
          </Card>
        )}
      </aside>
    </div>
  );
}
