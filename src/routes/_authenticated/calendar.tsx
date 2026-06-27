import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay,
  isSameMonth, startOfMonth, startOfWeek, subMonths, isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "../../components/app-shell";
import { useData, PRIORITY_META } from "../../lib/data-store";

export const Route = createFileRoute("/_authenticated/calendar")({
  head: () => ({ meta: [{ title: "Calendar — TaskFlow" }, { name: "description", content: "Deadlines and milestones." }] }),
  component: () => <AppShell><CalendarPage /></AppShell>,
});

function CalendarPage() {
  const { tasks, projects } = useData();
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState<Date | null>(new Date());

  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const start = startOfWeek(monthStart, { weekStartsOn: 1 });
  const end = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start, end });

  const tasksByDay = (d: Date) => tasks.filter((t) => t.dueDate && isSameDay(new Date(t.dueDate), d));
  const selectedTasks = selected ? tasksByDay(selected) : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-sm text-muted-foreground">All deadlines and milestones in one view.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCursor(subMonths(cursor, 1))} className="rounded-lg border border-border bg-card/60 p-2 hover:bg-accent"><ChevronLeft className="h-4 w-4" /></button>
          <div className="min-w-32 text-center text-sm font-semibold">{format(cursor, "MMMM yyyy")}</div>
          <button onClick={() => setCursor(addMonths(cursor, 1))} className="rounded-lg border border-border bg-card/60 p-2 hover:bg-accent"><ChevronRight className="h-4 w-4" /></button>
          <button onClick={() => { setCursor(new Date()); setSelected(new Date()); }} className="rounded-lg border border-border bg-card/60 px-3 py-2 text-sm hover:bg-accent">Today</button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="glass rounded-2xl p-3">
          <div className="grid grid-cols-7 gap-1 px-2 pb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const dayTasks = tasksByDay(d);
              const inMonth = isSameMonth(d, cursor);
              const sel = selected && isSameDay(d, selected);
              return (
                <button key={d.toISOString()} onClick={() => setSelected(d)}
                  className={`group relative flex min-h-24 flex-col items-start rounded-lg border p-2 text-left transition ${
                    sel ? "border-primary bg-primary/10" : "border-border bg-card/40 hover:border-primary/40"
                  } ${!inMonth ? "opacity-40" : ""}`}>
                  <span className={`text-xs font-semibold ${isToday(d) ? "grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground" : ""}`}>{format(d, "d")}</span>
                  <div className="mt-1 flex w-full flex-col gap-1">
                    {dayTasks.slice(0, 3).map((t) => {
                      const proj = projects.find((p) => p.id === t.projectId);
                      return <span key={t.id} className="truncate rounded px-1 py-0.5 text-[10px] font-medium" style={{ background: `color-mix(in oklab, ${proj?.color ?? "var(--color-primary)"} 25%, transparent)`, color: proj?.color }}>{t.title}</span>;
                    })}
                    {dayTasks.length > 3 && <span className="text-[10px] text-muted-foreground">+{dayTasks.length - 3} more</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">{selected ? format(selected, "EEEE, MMM d") : "Select a day"}</h3>
          <p className="text-xs text-muted-foreground">{selectedTasks.length} task{selectedTasks.length === 1 ? "" : "s"} due</p>
          <ul className="mt-4 space-y-2">
            {selectedTasks.length === 0 && <li className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">Nothing scheduled.</li>}
            {selectedTasks.map((t) => {
              const meta = PRIORITY_META[t.priority];
              const proj = projects.find((p) => p.id === t.projectId);
              return (
                <li key={t.id} className="rounded-xl border border-border bg-card/40 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: proj?.color }} className="font-semibold">{proj?.name}</span>
                    <span className={`font-semibold uppercase ${meta.color}`}>{meta.label}</span>
                  </div>
                  <div className="mt-1 text-sm font-medium">{t.title}</div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
