import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { isReadOnly, listProjects } from "@/lib/repo/projects";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

const STEP_VARIANT = { idea: "outline", script: "destructive", story: "destructive", build: "info", review: "destructive", done: "default" } as const;

export default async function ProjectsPage() {
  const projects = await listProjects();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-bold [font-stretch:82%] sm:text-5xl">Projects</h1>
        {isReadOnly() && <Badge variant="outline">Read-only: no database connected</Badge>}
      </div>
      <Card>
        <CardContent className="pt-2">
          <Table data-testid="projects-table">
            <TableHeader>
              <TableRow>
                <TableHead>Short</TableHead>
                <TableHead>Series</TableHead>
                <TableHead>Step</TableHead>
                <TableHead>Post</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="min-w-64">
                    <Link href={`/projects/${p.id}`} className="font-medium hover:underline">{p.title}</Link>
                    {p.why && <div className="text-xs text-muted-foreground">{p.why}</div>}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.series}</TableCell>
                  <TableCell><Badge variant={STEP_VARIANT[p.step]} className="capitalize">{p.step}</Badge></TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{p.postOn ?? "–"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
