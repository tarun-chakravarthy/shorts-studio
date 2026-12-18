"use client";

import { useState } from "react";
import { createColumnHelper, flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type SortingState } from "@tanstack/react-table";
import { ArrowDownUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { YouTubeInsights } from "@/lib/insights";
import { fmt } from "@/lib/utils";

type Row = YouTubeInsights["recentShorts"][number];
const col = createColumnHelper<Row>();
const num = (key: "views" | "engagedPct" | "likes" | "shares" | "subs", header: string, suffix = "") =>
  col.accessor(key, { header, sortDescFirst: true, cell: (c) => `${fmt(c.getValue())}${suffix}`, meta: { numeric: true } });

const columns = [
  col.accessor("title", {
    header: "Video",
    enableSorting: false,
    cell: (c) => (
      <div className="min-w-56">
        <a className="hover:underline" href={`https://youtube.com/shorts/${c.row.original.id}`} target="_blank" rel="noreferrer">{c.getValue()}</a>
        <div className="text-xs text-muted-foreground">{c.row.original.publishedAt} · {c.row.original.channelName}</div>
      </div>
    ),
  }),
  col.accessor("type", { header: "Type", cell: (c) => <Badge variant={c.getValue() === "News" ? "default" : "secondary"}>{c.getValue()}</Badge> }),
  num("views", "Views"),
  num("engagedPct", "Engaged", "%"),
  num("likes", "Likes"),
  num("shares", "Shares"),
  num("subs", "Subs"),
];

export function ShortsTable({ rows }: { rows: Row[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useReactTable({ data: rows, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() });

  return (
    <Table data-testid="shorts-table" aria-label="Shorts">
      <TableHeader>
        {table.getHeaderGroups().map((hg) => (
          <TableRow key={hg.id}>
            {hg.headers.map((h) => {
              const numeric = (h.column.columnDef.meta as { numeric?: boolean } | undefined)?.numeric;
              return (
                <TableHead key={h.id} className={numeric ? "text-right" : undefined} aria-sort={h.column.getIsSorted() === "asc" ? "ascending" : h.column.getIsSorted() === "desc" ? "descending" : undefined}>
                  {h.column.getCanSort() ? (
                    <button type="button" onClick={h.column.getToggleSortingHandler()} className="inline-flex min-h-8 items-center gap-1 hover:text-foreground">
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      <ArrowDownUp className="size-3" aria-hidden />
                    </button>
                  ) : (
                    flexRender(h.column.columnDef.header, h.getContext())
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((r) => (
          <TableRow key={r.id}>
            {r.getVisibleCells().map((c) => (
              <TableCell key={c.id} className={(c.column.columnDef.meta as { numeric?: boolean } | undefined)?.numeric ? "text-right" : undefined}>
                {flexRender(c.column.columnDef.cell, c.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
