import { createFileRoute } from "@tanstack/react-router";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { AppShell } from "../../components/app-shell";
import { useData, labelForStatus, type ColumnId } from "../../lib/data-store";
import { ChartTip } from "./dashboard";
import { TrendingUp, Target, Users, Activity } from "lucide-react";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "Analytics — TaskFlow" }, { name: "description", content: "Velocity, burndown, and team productivity." }] }),
  component: () => <AppShell><AnalyticsPage /></AppShell>,
});

function AnalyticsPage() {
  const { tasks, members, projects } = useData();
  const completed = tasks.filter((t) => t.status === "completed").length;
  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const weekly = Array.from({ length: 8 }).map((_, i) => ({
    week: `W${i + 1}`,
    completed: 8 + Math.round(Math.sin(i) * 3 + i * 1.5),
    created: 10 + Math.round(Math.cos(i) * 4 + i * 1.2),
  }));

  const totalPoints = 80;
  const burndown = Array.from({ length: 14 }).map((_, i) => ({
    day: `D${i + 1}`,
    ideal: Math.round(totalPoints - (totalPoints / 13) * i),
    actual: Math.max(0, Math.round(totalPoints - i * 5 + (i % 3 === 0 ? 4 : 0))),
  }));

  const productivity = members.map((m) => ({
    name: m.name.split(" ")[0],
    tasks: tasks.filter((t) => t.assigneeId === m.id && t.status === "completed").length + 4 + Math.floor(Math.random() * 6),
  }));

  const distribution: { status: ColumnId; count: number; fill: string }[] = (["backlog","todo","in_progress","review","completed"] as ColumnId[]).map((s, i) => ({
    status: s,
    count: tasks.filter((t) => t.status === s).length,
    fill: ["var(--color-muted-foreground)","var(--color-info)","var(--color-warning)","var(--color-chart-5)","var(--color-success)"][i],
  }));

  const projectProgress = projects.map((p) => {
    const t = tasks.filter((x) => x.projectId === p.id);
    const done = t.filter((x) => x.status === "completed").length;
    return { name: p.name.length > 14 ? p.name.slice(0, 14) + "…" : p.name, pct: t.length ? Math.round((done / t.length) * 100) : 0 };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Velocity, throughput, and team performance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPI label="Completion rate" value={`${completionRate}%`} delta="+6%" icon={Target} />
        <KPI label="Velocity (sprint avg)" value="42 pts" delta="+12%" icon={TrendingUp} />
        <KPI label="Active contributors" value={`${members.length}`} delta="+1" icon={Users} />
        <KPI label="Cycle time (median)" value="2.4d" delta="-0.3d" icon={Activity} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard title="Weekly performance" subtitle="Created vs completed across last 8 weeks." className="xl:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weekly}>
              <defs>
                <linearGradient id="ac1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} /></linearGradient>
                <linearGradient id="ac2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="created" stroke="var(--color-chart-1)" strokeWidth={2} fill="url(#ac1)" />
              <Area type="monotone" dataKey="completed" stroke="var(--color-chart-3)" strokeWidth={2} fill="url(#ac2)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Status distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={distribution} dataKey="count" nameKey="status" innerRadius={60} outerRadius={95} paddingAngle={3}>
                {distribution.map((d) => <Cell key={d.status} fill={d.fill} stroke="transparent" />)}
              </Pie>
              <Tooltip content={<ChartTip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            {distribution.map((d) => (
              <div key={d.status} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: d.fill }} />{labelForStatus(d.status)}<span className="ml-auto text-foreground">{d.count}</span></div>
            ))}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard title="Burndown — current sprint" subtitle="Ideal vs actual remaining points." className="xl:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={burndown}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey="ideal" stroke="var(--color-muted-foreground)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              <Line type="monotone" dataKey="actual" stroke="var(--color-chart-1)" strokeWidth={3} dot={{ r: 3, fill: "var(--color-chart-1)" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Team productivity" subtitle="Tasks completed by member.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productivity} layout="vertical" margin={{ left: 16 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={56} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="tasks" fill="var(--color-chart-1)" radius={[0,6,6,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Project progress" subtitle="Completion percentage per project.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={projectProgress}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTip />} />
            <Bar dataKey="pct" fill="var(--color-chart-5)" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function KPI({ label, value, delta, icon: Icon }: { label: string; value: string; delta: string; icon: any }) {
  return (
    <div className="glass hover-lift rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
        <span className="text-xs text-success">{delta}</span>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`glass rounded-2xl p-5 ${className}`}>
      <div className="mb-3">
        <h3 className="font-semibold">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="h-72">{children}</div>
    </div>
  );
}
