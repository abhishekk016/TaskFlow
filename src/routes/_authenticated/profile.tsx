import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/app-shell";
import { useData } from "../../lib/data-store";
import { Avatar } from "../../components/avatar";
import { format, formatDistanceToNow } from "date-fns";
import { Mail, MapPin, Briefcase, Calendar as CalIcon, Activity } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — TaskFlow" }, { name: "description", content: "Your profile." }] }),
  component: () => <AppShell><ProfilePage /></AppShell>,
});

function ProfilePage() {
  const { members, currentUserId, tasks, projects, activity } = useData();
  const me = members.find((m) => m.id === currentUserId)!;
  const myTasks = tasks.filter((t) => t.assigneeId === me.id);
  const done = myTasks.filter((t) => t.status === "completed").length;
  const myProjects = projects.filter((p) => p.memberIds.includes(me.id));
  const myActivity = activity.filter((a) => a.actorId === me.id);

  return (
    <div className="space-y-5">
      <div className="glass relative overflow-hidden rounded-2xl">
        <div className="h-32"  />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end gap-4">
            <div className="rounded-full ring-4 ring-background"><Avatar member={me} size={96} /></div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold tracking-tight">{me.name}</h1>
              <p className="text-sm text-muted-foreground">{me.role}</p>
            </div>
            <button className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-accent">Edit profile</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Mail className="h-4 w-4" /> {me.email}</span>
            <span className="inline-flex items-center gap-2"><Briefcase className="h-4 w-4" /> {myProjects.length} projects</span>
            <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" /> Berlin, Germany</span>
            <span className="inline-flex items-center gap-2"><CalIcon className="h-4 w-4" /> Joined {format(new Date(2024, 0, 15), "MMM yyyy")}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Tasks completed" value={done} />
        <Stat label="Tasks in flight" value={myTasks.length - done} />
        <Stat label="Projects" value={myProjects.length} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Active projects</h3>
          <ul className="mt-3 space-y-2">
            {myProjects.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-card/40 p-3">
                <span className="h-3 w-3 rounded-full" style={{ background: p.color }} />
                <div className="flex-1">
                  <div className="text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.description}</div>
                </div>
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-success">{p.status.replace("_"," ")}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Activity log</h3>
          <ul className="mt-3 space-y-3">
            {myActivity.length === 0 && <li className="text-xs text-muted-foreground">No recent activity.</li>}
            {myActivity.map((a) => (
              <li key={a.id} className="flex items-start gap-3 text-sm">
                <span className="mt-1 grid h-6 w-6 place-items-center rounded-full bg-primary/15 text-primary"><Activity className="h-3 w-3" /></span>
                <div className="flex-1">
                  <div><span className="text-muted-foreground">{a.verb}</span> {a.target}</div>
                  <div className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(a.timestamp), { addSuffix: true })}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-bold">{value}</div>
    </div>
  );
}
