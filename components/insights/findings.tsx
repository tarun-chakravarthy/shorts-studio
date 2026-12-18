import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function Findings({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <Card>
      <CardHeader><CardTitle>What the numbers say</CardTitle></CardHeader>
      <CardContent>
        <ol className="list-decimal space-y-2 pl-5" data-testid="findings">
          {items.map((f) => <li key={f}>{f}</li>)}
        </ol>
      </CardContent>
    </Card>
  );
}
