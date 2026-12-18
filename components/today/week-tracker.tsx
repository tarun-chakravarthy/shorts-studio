import { cn } from "@/lib/utils";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** This week in Sydney: which days got a Short, and today. Goal from the channel plan: 3 a week. */
export function WeekTracker({ postedDates, goal = 3 }: { postedDates: string[]; goal?: number }) {
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Australia/Sydney" }));
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const days = DAYS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = iso(d);
    return { label, key, posted: postedDates.includes(key), today: key === iso(today), future: d > today };
  });
  const posted = days.filter((d) => d.posted).length;

  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted-foreground">
        {days.map((d) => (
          <div key={d.key} className="flex flex-col gap-1.5">
            <span className={cn(d.today && "font-semibold text-foreground")}>{d.label}</span>
            <span
              title={d.key}
              className={cn(
                "h-8 rounded-md",
                d.posted ? "bg-primary" : d.today ? "border-2 border-destructive" : d.future ? "border border-dashed" : "bg-secondary"
              )}
            />
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {posted} posted · goal {goal} a week · Saturday is filming day
      </p>
    </div>
  );
}
