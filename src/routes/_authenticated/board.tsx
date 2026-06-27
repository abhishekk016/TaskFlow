import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  type DragStartEvent, type DragEndEvent, type DragOverEvent,
} from "@dnd-kit/core";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { Plus, Calendar as CalIcon, MessageSquare, Trash2, Pencil, Tag, X } from "lucide-react";
import { format, isPast } from "date-fns";
import { AppShell } from "../../components/app-shell";
import {
  useData, COLUMNS, labelForStatus, PRIORITY_META,
  type ColumnId, type Priority, type Task,
} from "../../lib/data-store";
import { Avatar } from "../../components/avatar";
import { Input } from "./projects";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/board")({
  ssr: false,
  head: () => ({ meta: [{ title: "Board — TaskFlow" }, { name: "description", content: "Kanban board with drag-and-drop." }] }),
  component: () => <AppShell><BoardPage /></AppShell>,
});

function BoardPage() {
  const { projects, tasks, moveTask } = useData();
  const [projectId, setProjectId] = useState<string | "all">("all");
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [editing, setEditing] = useState<{ task?: Task; status?: ColumnId } | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const filtered = useMemo(() => projectId === "all" ? tasks : tasks.filter((t) => t.projectId === projectId), [tasks, projectId]);

  const handleStart = (e: DragStartEvent) => setActiveTask(filtered.find((t) => t.id === e.active.id) ?? null);
  const handleOver = (e: DragOverEvent) => {
    const overId = e.over?.id as string | undefined;
    if (!overId) return;
    if (COLUMNS.includes(overId as ColumnId)) {
      const current = filtered.find((t) => t.id === e.active.id);
      if (current && current.status !== overId) moveTask(current.id, overId as ColumnId);
    }
  };
  const handleEnd = (_e: DragEndEvent) => setActiveTask(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Board</h1>
          <p className="text-sm text-muted-foreground">Drag tasks between columns to update status.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value as any)} className="rounded-lg border border-input bg-card/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20">
            <option value="all" className="bg-popover">All projects</option>
            {projects.map((p) => <option key={p.id} value={p.id} className="bg-popover">{p.name}</option>)}
          </select>
          <button onClick={() => setEditing({ status: "todo" })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> New task</button>
        </div>
      </div>

      <DndContext sensors={sensors} onDragStart={handleStart} onDragOver={handleOver} onDragEnd={handleEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <Column key={col} id={col} tasks={filtered.filter((t) => t.status === col)} onAdd={() => setEditing({ status: col })} onEdit={(t) => setEditing({ task: t })} />
          ))}
        </div>
        <DragOverlay>
          {activeTask && <Card task={activeTask} dragging />}
        </DragOverlay>
      </DndContext>

      {editing && (
        <TaskModal
          initial={editing.task ?? null}
          defaultStatus={editing.status ?? "todo"}
          defaultProjectId={projectId !== "all" ? projectId : projects[0]?.id ?? ""}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function Column({ id, tasks, onAdd, onEdit }: { id: ColumnId; tasks: Task[]; onAdd: () => void; onEdit: (t: Task) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={`flex w-72 flex-shrink-0 flex-col rounded-2xl border bg-card/30 p-3 transition ${isOver ? "border-primary/60 bg-primary/5" : "border-border"}`}>
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className={`h-2 w-2 rounded-full ${dotForStatus(id)}`} />
          {labelForStatus(id)}
          <span className="rounded-md bg-muted px-1.5 text-xs font-medium text-muted-foreground">{tasks.length}</span>
        </div>
        <button onClick={onAdd} className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label={`Add task to ${labelForStatus(id)}`}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-col gap-2 min-h-12">
        {tasks.map((t) => <DraggableCard key={t.id} task={t} onClick={() => onEdit(t)} />)}
        {tasks.length === 0 && <div className="rounded-lg border border-dashed border-border py-8 text-center text-xs text-muted-foreground">Drop tasks here</div>}
      </div>
    </div>
  );
}

function dotForStatus(s: ColumnId) {
  return s === "backlog" ? "bg-muted-foreground" : s === "todo" ? "bg-info" : s === "in_progress" ? "bg-warning" : s === "review" ? "bg-chart-5" : "bg-success";
}

function DraggableCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const { setNodeRef, attributes, listeners, isDragging, transform } = useDraggable({ id: task.id });
  const style = transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined;
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} style={style} onClick={onClick}
      className={`cursor-grab active:cursor-grabbing ${isDragging ? "opacity-30" : ""}`}>
      <Card task={task} />
    </div>
  );
}

function Card({ task, dragging }: { task: Task; dragging?: boolean }) {
  const { members, comments, projects } = useData();
  const assignee = task.assigneeId ? members.find((m) => m.id === task.assigneeId) : undefined;
  const project = projects.find((p) => p.id === task.projectId);
  const taskComments = comments.filter((c) => c.taskId === task.id).length;
  const meta = PRIORITY_META[task.priority];
  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== "completed";

  return (
    <motion.div layout className={`rounded-xl border border-border bg-card p-3 shadow-soft transition hover:shadow-elegant ${dragging ? "rotate-2 shadow-elegant ring-2 ring-primary/40" : ""}`}>
      <div className="flex items-center gap-2">
        {project && <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide" style={{ background: `color-mix(in oklab, ${project.color} 20%, transparent)`, color: project.color }}>{project.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>}
        <span className={`ml-auto text-[10px] font-semibold uppercase ${meta.color}`}>{meta.label}</span>
      </div>
      <div className="mt-2 text-sm font-medium leading-snug">{task.title}</div>
      {task.tags && task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.tags.map((t) => <span key={t} className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"><Tag className="h-2.5 w-2.5" />{t}</span>)}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {task.dueDate && (
            <span className={`inline-flex items-center gap-1 ${overdue ? "text-destructive" : ""}`}><CalIcon className="h-3 w-3" />{format(new Date(task.dueDate), "MMM d")}</span>
          )}
          {taskComments > 0 && <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" />{taskComments}</span>}
        </div>
        {assignee && <Avatar member={assignee} size={22} />}
      </div>
    </motion.div>
  );
}

function TaskModal({ initial, defaultStatus, defaultProjectId, onClose }: {
  initial: Task | null;
  defaultStatus: ColumnId;
  defaultProjectId: string;
  onClose: () => void;
}) {
  const { projects, members, comments, currentUserId, createTask, updateTask, deleteTask, addComment } = useData();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [projectId, setProjectId] = useState(initial?.projectId ?? defaultProjectId);
  const [status, setStatus] = useState<ColumnId>(initial?.status ?? defaultStatus);
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "medium");
  const [assigneeId, setAssigneeId] = useState<string>(initial?.assigneeId ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate?.slice(0, 10) ?? "");
  const [comment, setComment] = useState("");

  const taskComments = initial ? comments.filter((c) => c.taskId === initial.id) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass-strong w-full max-w-2xl max-h-[90vh] overflow-auto rounded-2xl p-6" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{initial ? "Task" : "New task"}</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" className="mt-1 w-full bg-transparent text-xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground" />
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 hover:bg-accent" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Description</span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Add a description…" className="block w-full resize-none rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring" />
            </label>

            {initial && (
              <div className="rounded-xl border border-border bg-card/40 p-4">
                <div className="text-sm font-semibold">Comments</div>
                <ul className="mt-3 space-y-3">
                  {taskComments.length === 0 && <li className="text-xs text-muted-foreground">No comments yet — be the first.</li>}
                  {taskComments.map((c) => {
                    const author = members.find((m) => m.id === c.authorId)!;
                    return (
                      <li key={c.id} className="flex items-start gap-2.5">
                        <Avatar member={author} size={26} />
                        <div className="flex-1 rounded-lg bg-background/60 p-2.5">
                          <div className="flex items-center gap-2 text-xs"><span className="font-semibold">{author.name}</span><span className="text-muted-foreground">{format(new Date(c.createdAt), "MMM d, h:mm a")}</span></div>
                          <div className="mt-1 text-sm whitespace-pre-wrap">{renderMentions(c.body)}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <form onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; addComment(initial.id, comment.trim()); setComment(""); toast.success("Comment added"); }} className="mt-3 flex gap-2">
                  <Avatar member={members.find((m) => m.id === currentUserId)!} size={26} />
                  <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment… use @name to mention" className="flex-1 rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring" />
                  <button className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">Post</button>
                </form>
              </div>
            )}
          </div>

          <aside className="space-y-3 text-sm">
            <Field label="Project">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full rounded-lg border border-input bg-background/60 px-2 py-1.5 outline-none">
                {projects.map((p) => <option key={p.id} value={p.id} className="bg-popover">{p.name}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={status} onChange={(e) => setStatus(e.target.value as ColumnId)} className="w-full rounded-lg border border-input bg-background/60 px-2 py-1.5 outline-none">
                {COLUMNS.map((s) => <option key={s} value={s} className="bg-popover">{labelForStatus(s)}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="w-full rounded-lg border border-input bg-background/60 px-2 py-1.5 outline-none">
                {(Object.keys(PRIORITY_META) as Priority[]).map((p) => <option key={p} value={p} className="bg-popover">{PRIORITY_META[p].label}</option>)}
              </select>
            </Field>
            <Field label="Assignee">
              <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="w-full rounded-lg border border-input bg-background/60 px-2 py-1.5 outline-none">
                <option value="" className="bg-popover">Unassigned</option>
                {members.map((m) => <option key={m.id} value={m.id} className="bg-popover">{m.name}</option>)}
              </select>
            </Field>
            <Input label="Due date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </aside>
        </div>

        <div className="mt-6 flex items-center justify-between">
          {initial ? (
            <button onClick={() => { if (confirm("Delete task?")) { deleteTask(initial.id); toast.success("Task deleted"); onClose(); } }} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-destructive hover:bg-destructive/10">
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          ) : <span />}
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent">Cancel</button>
            <button
              onClick={() => {
                if (!title.trim() || !projectId) return;
                const payload = {
                  title: title.trim(), description, projectId, status, priority,
                  assigneeId: assigneeId || undefined, dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
                };
                if (initial) { updateTask(initial.id, payload); toast.success("Task updated"); }
                else { createTask(payload); toast.success("Task created"); }
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Pencil className="h-4 w-4" /> {initial ? "Save changes" : "Create task"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function renderMentions(body: string) {
  const parts = body.split(/(@[\w-]+)/g);
  return parts.map((p, i) => p.startsWith("@") ? <span key={i} className="rounded bg-primary/15 px-1 font-medium text-primary">{p}</span> : <span key={i}>{p}</span>);
}
