import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Folder, ListChecks, CheckCircle2, Users, ArrowUpRight, Plus, Sparkles, ArrowRight,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { AppShell } from "../../components/app-shell";
import { useData, labelForStatus, type ColumnId } from "../../lib/data-store";
import { Avatar, AvatarStack } from "../../components/avatar";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — TaskFlow" }, { name: "description", content: "Your workspace at a glance." }] }),
  component: () => <AppShell><DashboardPage /></AppShell>,
});

function DashboardPage() {
  const { projects, tasks, members, activity, currentUserId } = useData();
  const me = members.find((m) => m.id === currentUserId)!;
  const active = tasks.filter((t) => t.status !== "completed").length;
  const done = tasks.filter((t) => t.status === "completed").length;

  const weekly = buildWeekly(tasks);
  const distribution: { status: ColumnId; count: number }[] = (["backlog","todo","in_progress","review","completed"] as ColumnId[]).map((s) => ({
    status: s, count: tasks.filter((t) => t.status === s).length,
  }));

  const stats = [
    { label: "Total Projects", value: projects.length, delta: "+2 this month", icon: Folder, color: "text-chart-1" },
    { label: "Active Tasks", value: active, delta: "+12% WoW", icon: ListChecks, color: "text-chart-2" },
    { label: "Completed Tasks", value: done, delta: "+8% WoW", icon: CheckCircle2, color: "text-chart-3" },
    { label: "Team Members", value: members.length, delta: "+1 this week", icon: Users, color: "text-chart-5" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{greet()}, {me.name.split(" ")[0]}</p>
          <h1 className="text-3xl font-bold tracking-tight">Welcome to your workspace</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/board" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/60 px-4 py-2 text-sm font-medium hover:bg-accent">View board <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/projects" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> New project</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass hover-lift rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</span>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight">{s.value}</span>
              <span className="text-xs text-success">{s.delta}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="glass rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Weekly productivity</h3>
              <p className="text-xs text-muted-foreground">Tasks created vs completed in the last 7 days.</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <Legend dot="bg-chart-1" label="Created" />
              <Legend dot="bg-chart-3" label="Completed" />
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekly}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} /></linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTip />} />
                <Area type="monotone" dataKey="created" stroke="var(--color-chart-1)" strokeWidth={2} fill="url(#g1)" />
                <Area type="monotone" dataKey="completed" stroke="var(--color-chart-3)" strokeWidth={2} fill="url(#g2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Status distribution</h3>
          <p className="text-xs text-muted-foreground">All tasks across projects.</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="status" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(s) => labelForStatus(s)} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="count" fill="var(--color-chart-1)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="glass rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Active projects</h3>
            <Link to="/projects" className="text-xs text-muted-foreground hover:text-foreground">View all <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {projects.slice(0, 4).map((p) => {
              const t = tasks.filter((x) => x.projectId === p.id);
              const completed = t.filter((x) => x.status === "completed").length;
              const pct = t.length ? Math.round((completed / t.length) * 100) : 0;
              return (
                <div key={p.id} className="rounded-xl border border-border bg-card/40 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 h-3 w-3 rounded-full" style={{ background: p.color }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="truncate font-semibold">{p.name}</div>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${p.status==="active"?"bg-success/15 text-success":p.status==="on_hold"?"bg-warning/15 text-warning":"bg-muted text-muted-foreground"}`}>{p.status.replace("_"," ")}</span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{p.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <AvatarStack members={p.memberIds.map((id) => members.find((m) => m.id === id)!).filter(Boolean)} />
                        <span className="text-xs text-muted-foreground">{completed}/{t.length} tasks</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Recent activity</h3>
          <p className="text-xs text-muted-foreground">What your team's been up to.</p>
          <ul className="mt-4 space-y-4">
            {activity.slice(0, 7).map((a) => {
              const actor = members.find((m) => m.id === a.actorId)!;
              return (
                <li key={a.id} className="flex items-start gap-3">
                  <Avatar member={actor} size={28} />
                  <div className="min-w-0 flex-1 text-sm">
                    <div><span className="font-semibold">{actor.name}</span> <span className="text-muted-foreground">{a.verb}</span> <span>{a.target}</span></div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{formatDistanceToNow(new Date(a.timestamp), { addSuffix: true })}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="glass relative overflow-hidden rounded-2xl p-6">
        <div className="absolute inset-0 -z-10 opacity-50"  />
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <h3 className="font-semibold">Tip: use ⌘K to search anything</h3>
            <p className="text-sm text-muted-foreground">Jump to any task, project, or person without leaving your keyboard.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return <span className="flex items-center gap-1.5 text-muted-foreground"><span className={`h-2 w-2 rounded-full ${dot}`} />{label}</span>;
}

export function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-xs shadow-elegant">
      <div className="mb-1 font-semibold">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="capitalize text-muted-foreground">{p.dataKey}:</span>
          <span className="font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function buildWeekly(tasks: ReturnType<typeof useData>["tasks"]) {
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  return days.map((day, i) => ({
    day,
    created: 4 + ((i * 3 + tasks.length) % 9),
    completed: 2 + ((i * 5 + 3) % 7),
  }));
}

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
