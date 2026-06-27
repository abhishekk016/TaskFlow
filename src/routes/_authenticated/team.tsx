import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/app-shell";
import { useData } from "../../lib/data-store";
import { Avatar } from "../../components/avatar";
import { Mail, MoreHorizontal, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/team")({
  head: () => ({ meta: [{ title: "Team — TaskFlow" }, { name: "description", content: "Your team and their work." }] }),
  component: () => <AppShell><TeamPage /></AppShell>,
});

function TeamPage() {
  const { members, tasks, projects } = useData();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team</h1>
          <p className="text-sm text-muted-foreground">{members.length} people · 3 active right now.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> Invite member</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {members.map((m) => {
          const myTasks = tasks.filter((t) => t.assigneeId === m.id);
          const done = myTasks.filter((t) => t.status === "completed").length;
          const myProjects = projects.filter((p) => p.memberIds.includes(m.id));
          return (
            <div key={m.id} className="glass hover-lift rounded-2xl p-5">
              <div className="flex items-start gap-4">
                <Avatar member={m} size={56} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-semibold">{m.name}</h3>
                    <span className="ml-auto h-2 w-2 rounded-full bg-success" />
                  </div>
                  <p className="text-xs text-muted-foreground">{m.role}</p>
                  <a href={`mailto:${m.email}`} className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><Mail className="h-3 w-3" />{m.email}</a>
                </div>
                <button className="rounded-md p-1 text-muted-foreground hover:bg-accent"><MoreHorizontal className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-card/40 p-3 text-center text-xs">
                <Stat label="Tasks" value={myTasks.length} />
                <Stat label="Done" value={done} />
                <Stat label="Projects" value={myProjects.length} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {myProjects.slice(0, 3).map((p) => <span key={p.id} className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ background: `color-mix(in oklab, ${p.color} 18%, transparent)`, color: p.color }}>{p.name}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-lg font-bold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}
