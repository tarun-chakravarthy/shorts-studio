import * as React from "react";
import { cn } from "@/lib/utils";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  // Focusable so keyboard users can scroll a wide table on a phone.
  return (
    <div tabIndex={0} role="region" aria-label={props["aria-label"] ?? "Table"} className="relative w-full overflow-x-auto rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60">
      <table data-slot="table" className={cn("w-full caption-bottom text-sm tabular-nums", className)} {...props} />
    </div>
  );
}
const TableHeader = (p: React.ComponentProps<"thead">) => <thead data-slot="table-header" {...p} className={cn("[&_tr]:border-b", p.className)} />;
const TableBody = (p: React.ComponentProps<"tbody">) => <tbody data-slot="table-body" {...p} className={cn("[&_tr:last-child]:border-0", p.className)} />;
const TableRow = (p: React.ComponentProps<"tr">) => <tr data-slot="table-row" {...p} className={cn("border-b transition-colors hover:bg-secondary/40", p.className)} />;
const TableHead = (p: React.ComponentProps<"th">) => <th data-slot="table-head" {...p} className={cn("h-10 px-3 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground", p.className)} />;
const TableCell = (p: React.ComponentProps<"td">) => <td data-slot="table-cell" {...p} className={cn("px-3 py-2.5 align-middle", p.className)} />;

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
