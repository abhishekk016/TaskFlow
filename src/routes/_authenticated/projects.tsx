import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, MoreHorizontal, Pencil, Trash2, Folder } from "lucide-react";
import { AppShell } from "../../components/app-shell";
import { useData, type ProjectStatus } from "../../lib/data-store";
import { AvatarStack } from "../../components/avatar";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/projects")({
  head: () => ({ meta: [{ title: "Projects — TaskFlow" }, { name: "description", content: "All projects in your workspace." }] }),
  component: () => <AppShell><ProjectsPage /></AppShell>,
});

const STATUSES: ProjectStatus[] = ["active", "on_hold", "completed", "archived"];
const COLORS = ["oklch(0.7 0.2 285)","oklch(0.7 0.18 200)","oklch(0.72 0.17 70)","oklch(0.7 0.2 340)","oklch(0.7 0.18 155)","oklch(0.72 0.18 30)"];

function ProjectsPage() {
  const { projects, tasks, members, createProject, updateProject, deleteProject } = useData();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<ProjectStatus | "all">("all");
  const [editing, setEditing] = useState<string | "new" | null>(null);

  const filtered = projects.filter((p) =>
    (filter === "all" || p.status === filter) &&
    (!q || p.name.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">Manage every project across your workspace.</p>
        </div>
        <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> New project</button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" className="w-full rounded-lg border border-input bg-card/50 pl-9 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring" />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card/50 p-1 text-xs">
          <Filter className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />
          {(["all", ...STATUSES] as const).map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`rounded-md px-2.5 py-1 capitalize ${filter===s?"bg-accent text-accent-foreground":"text-muted-foreground hover:text-foreground"}`}>
              {s.replace("_"," ")}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState onCreate={() => setEditing("new")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => {
            const t = tasks.filter((x) => x.projectId === p.id);
            const completed = t.filter((x) => x.status === "completed").length;
            const pct = t.length ? Math.round((completed / t.length) * 100) : 0;
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="glass hover-lift rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl text-white" style={{ background: p.color }}><Folder className="h-5 w-5" /></span>
                    <div>
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{t.length} tasks · {p.dueDate ? `due ${format(new Date(p.dueDate), "MMM d")}` : "no deadline"}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setEditing(p.id)} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => { if (confirm(`Delete ${p.name}?`)) { deleteProject(p.id); toast.success("Project deleted"); } }} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-destructive" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${p.status==="active"?"bg-success/15 text-success":p.status==="on_hold"?"bg-warning/15 text-warning":p.status==="completed"?"bg-info/15 text-info":"bg-muted text-muted-foreground"}`}>{p.status.replace("_"," ")}</span>
                  <AvatarStack members={p.memberIds.map((id) => members.find((m) => m.id === id)!).filter(Boolean)} />
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <span>{pct}%</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {editing && (
        <ProjectModal
          initial={editing === "new" ? null : projects.find((p) => p.id === editing) ?? null}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            if (editing === "new") {
              createProject({ ...data, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
              toast.success("Project created");
            } else {
              updateProject(editing, data);
              toast.success("Project updated");
            }
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="glass flex flex-col items-center justify-center rounded-2xl p-16 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary"><Folder className="h-6 w-6 text-primary-foreground" /></div>
      <h3 className="text-lg font-semibold">No projects yet</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">Create your first project to start organizing tasks, milestones, and team members.</p>
      <button onClick={onCreate} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> Create project</button>
    </div>
  );
}

function ProjectModal({ initial, onClose, onSave }: {
  initial: ReturnType<typeof useData>["projects"][number] | null;
  onClose: () => void;
  onSave: (data: { name: string; description: string; status: ProjectStatus; dueDate?: string; memberIds: string[] }) => void;
}) {
  const { members } = useData();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<ProjectStatus>(initial?.status ?? "active");
  const [dueDate, setDueDate] = useState(initial?.dueDate?.slice(0, 10) ?? "");
  const [memberIds, setMemberIds] = useState<string[]>(initial?.memberIds ?? []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass-strong w-full max-w-lg rounded-2xl p-6" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold">{initial ? "Edit project" : "New project"}</h2>
        <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onSave({ name: name.trim(), description: description.trim(), status, dueDate: dueDate ? new Date(dueDate).toISOString() : undefined, memberIds }); }} className="mt-4 space-y-3">
          <Input label="Project name" value={name} onChange={(e) => setName(e.target.value)} required />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Description</span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="block w-full resize-none rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)} className="block w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring">
                {STATUSES.map((s) => <option key={s} value={s} className="capitalize bg-popover">{s.replace("_"," ")}</option>)}
              </select>
            </label>
            <Input label="Due date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-medium">Team</span>
            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => {
                const on = memberIds.includes(m.id);
                return (
                  <button type="button" key={m.id} onClick={() => setMemberIds((prev) => on ? prev.filter((x) => x !== m.id) : [...prev, m.id])}
                    className={`rounded-full border px-3 py-1 text-xs ${on ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:bg-accent"}`}>
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent">Cancel</button>
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{initial ? "Save" : "Create"}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input {...props} className="block w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring" />
    </label>
  );
}
