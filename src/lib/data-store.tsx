import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Priority = "low" | "medium" | "high" | "critical";
export type ColumnId = "backlog" | "todo" | "in_progress" | "review" | "completed";
export type ProjectStatus = "active" | "on_hold" | "completed" | "archived";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor: string;
  initials: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: ColumnId;
  priority: Priority;
  assigneeId?: string;
  dueDate?: string;
  createdAt: string;
  tags?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate?: string;
  memberIds: string[];
  color: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  actorId: string;
  verb: string;
  target: string;
  projectId?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  timestamp: string;
  type: "mention" | "assignment" | "comment" | "system";
}

interface DataState {
  members: TeamMember[];
  projects: Project[];
  tasks: Task[];
  comments: Comment[];
  activity: ActivityItem[];
  notifications: Notification[];
  currentUserId: string;
}

interface DataContextValue extends DataState {
  createProject: (p: Omit<Project, "id" | "createdAt">) => Project;
  updateProject: (id: string, p: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  createTask: (t: Omit<Task, "id" | "createdAt">) => Task;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: ColumnId) => void;
  addComment: (taskId: string, body: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const STORAGE_KEY = "taskflow_state_v1";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function seed(): DataState {
  const members: TeamMember[] = [
    { id: "u1", name: "Aryan", email: "aryan@taskflow.app", role: "Product Lead", avatarColor: "oklch(0.7 0.2 285)", initials: "A" },
    { id: "u2", name: "Priya Shah", email: "priya@taskflow.app", role: "Senior Engineer", avatarColor: "oklch(0.7 0.18 200)", initials: "PS" },
    { id: "u3", name: "Arjun Mehta", email: "arjun@taskflow.app", role: "Designer", avatarColor: "oklch(0.72 0.17 70)", initials: "AM" },
    { id: "u4", name: "Rishi", email: "rishi@taskflow.app", role: "Frontend Engineer", avatarColor: "oklch(0.7 0.2 340)", initials: "R" },
    { id: "u5", name: "Janvi", email: "janvi@taskflow.app", role: "PM", avatarColor: "oklch(0.7 0.18 155)", initials: "J" },
    { id: "u6", name: "Neha Verma", email: "neha@taskflow.app", role: "QA Engineer", avatarColor: "oklch(0.72 0.18 30)", initials: "NV" },
  ];

  const projects: Project[] = [
    { id: "p1", name: "Aurora Web Platform", description: "Rebuild the marketing & dashboard surfaces with the new design system.", status: "active", dueDate: addDays(18), memberIds: ["u1","u2","u3","u4"], color: "oklch(0.65 0.22 285)", createdAt: addDays(-30) },
    { id: "p2", name: "Mobile App v2", description: "Native iOS & Android refresh with offline support.", status: "active", dueDate: addDays(42), memberIds: ["u2","u4","u5"], color: "oklch(0.7 0.18 200)", createdAt: addDays(-20) },
    { id: "p3", name: "Billing & Plans", description: "Stripe migration, new pricing tiers, usage-based billing.", status: "on_hold", dueDate: addDays(60), memberIds: ["u1","u5","u6"], color: "oklch(0.72 0.17 70)", createdAt: addDays(-15) },
    { id: "p4", name: "Q3 Growth Experiments", description: "Onboarding A/B tests and activation funnel improvements.", status: "active", dueDate: addDays(7), memberIds: ["u1","u3","u5"], color: "oklch(0.7 0.2 340)", createdAt: addDays(-9) },
  ];

  const titles = [
    "Design new auth flow", "Implement dark mode toggle", "Refactor billing API",
    "Onboarding tour copy", "Set up E2E test suite", "Fix calendar timezone bug",
    "Kanban drag perf audit", "Mobile nav polish", "Empty states pass",
    "Analytics dashboard charts", "Notifications center", "User profile edit form",
    "Team invite emails", "SSO with Google", "Search index reindex",
    "Webhook signing secret rotation", "Data export CSV", "Audit log retention policy",
    "Activation funnel tracking", "Sprint retro template", "Rate limit middleware",
    "Sidebar collapse anim", "Mention autocomplete", "Comment editor markdown",
  ];
  const statuses: ColumnId[] = ["backlog","todo","in_progress","review","completed"];
  const priorities: Priority[] = ["low","medium","high","critical"];

  const tasks: Task[] = titles.map((title, i) => ({
    id: "t" + (i + 1),
    projectId: projects[i % projects.length].id,
    title,
    description: "Detailed scope and acceptance criteria for " + title.toLowerCase() + ".",
    status: statuses[(i * 3) % statuses.length],
    priority: priorities[i % priorities.length],
    assigneeId: members[i % members.length].id,
    dueDate: addDays(((i * 5) % 30) - 5),
    createdAt: addDays(-((i % 20) + 1)),
    tags: i % 3 === 0 ? ["frontend"] : i % 3 === 1 ? ["backend"] : ["design"],
  }));

  const comments: Comment[] = [
    { id: "c1", taskId: "t1", authorId: "u2", body: "Started a draft — @Arjun can you review the password reset flow?", createdAt: addDays(-2) },
    { id: "c2", taskId: "t1", authorId: "u3", body: "Looks great. One nit: spacing on the OTP input.", createdAt: addDays(-1) },
    { id: "c3", taskId: "t3", authorId: "u1", body: "Let's align on the new pricing schema before merging.", createdAt: addDays(-1) },
  ];

  const activity: ActivityItem[] = [
    { id: "a1", actorId: "u2", verb: "moved", target: "Implement dark mode toggle to In Progress", projectId: "p1", timestamp: addDays(-0.1) },
    { id: "a2", actorId: "u3", verb: "commented on", target: "Design new auth flow", projectId: "p1", timestamp: addDays(-0.2) },
    { id: "a3", actorId: "u4", verb: "completed", target: "Mobile nav polish", projectId: "p2", timestamp: addDays(-0.5) },
    { id: "a4", actorId: "u1", verb: "created project", target: "Q3 Growth Experiments", projectId: "p4", timestamp: addDays(-1) },
    { id: "a5", actorId: "u5", verb: "assigned", target: "Activation funnel tracking to Aryan", projectId: "p4", timestamp: addDays(-1.2) },
    { id: "a6", actorId: "u6", verb: "opened bug", target: "Fix calendar timezone bug", projectId: "p1", timestamp: addDays(-2) },
  ];

  const notifications: Notification[] = [
    { id: "n1", title: "Priya mentioned you", body: "@aryan can you review the password reset flow?", read: false, timestamp: addDays(-0.05), type: "mention" },
    { id: "n2", title: "New task assigned", body: "You were assigned to ‘Notifications center’", read: false, timestamp: addDays(-0.3), type: "assignment" },
    { id: "n3", title: "Comment on your task", body: "Arjun replied to ‘Design new auth flow’", read: false, timestamp: addDays(-1), type: "comment" },
    { id: "n4", title: "Weekly digest", body: "Your team completed 14 tasks this week. 🎉", read: true, timestamp: addDays(-3), type: "system" },
  ];

  return { members, projects, tasks, comments, activity, notifications, currentUserId: "u1" };
}

function addDays(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

const Ctx = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(() => {
    if (typeof window === "undefined") return seed();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as DataState;
    } catch {}
    return seed();
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value: DataContextValue = {
    ...state,
    createProject: (p) => {
      const project: Project = { ...p, id: "p" + uid(), createdAt: new Date().toISOString() };
      setState((s) => ({
        ...s,
        projects: [project, ...s.projects],
        activity: [{ id: uid(), actorId: s.currentUserId, verb: "created project", target: project.name, projectId: project.id, timestamp: new Date().toISOString() }, ...s.activity],
      }));
      return project;
    },
    updateProject: (id, p) => setState((s) => ({ ...s, projects: s.projects.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
    deleteProject: (id) => setState((s) => ({
      ...s,
      projects: s.projects.filter((x) => x.id !== id),
      tasks: s.tasks.filter((t) => t.projectId !== id),
    })),
    createTask: (t) => {
      const task: Task = { ...t, id: "t" + uid(), createdAt: new Date().toISOString() };
      setState((s) => ({
        ...s,
        tasks: [task, ...s.tasks],
        activity: [{ id: uid(), actorId: s.currentUserId, verb: "created task", target: task.title, projectId: task.projectId, timestamp: new Date().toISOString() }, ...s.activity],
      }));
      return task;
    },
    updateTask: (id, t) => setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, ...t } : x)) })),
    deleteTask: (id) => setState((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== id) })),
    moveTask: (id, status) => setState((s) => {
      const task = s.tasks.find((x) => x.id === id);
      if (!task || task.status === status) return s;
      return {
        ...s,
        tasks: s.tasks.map((x) => (x.id === id ? { ...x, status } : x)),
        activity: [{ id: uid(), actorId: s.currentUserId, verb: "moved", target: `${task.title} to ${labelForStatus(status)}`, projectId: task.projectId, timestamp: new Date().toISOString() }, ...s.activity].slice(0, 50),
      };
    }),
    addComment: (taskId, body) => setState((s) => ({
      ...s,
      comments: [...s.comments, { id: uid(), taskId, authorId: s.currentUserId, body, createdAt: new Date().toISOString() }],
    })),
    markNotificationRead: (id) => setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllNotificationsRead: () => setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useData must be used within DataProvider");
  return v;
}

export function labelForStatus(s: ColumnId): string {
  return s === "backlog" ? "Backlog" : s === "todo" ? "To Do" : s === "in_progress" ? "In Progress" : s === "review" ? "Review" : "Completed";
}

export const COLUMNS: ColumnId[] = ["backlog", "todo", "in_progress", "review", "completed"];
export const PRIORITY_META: Record<Priority, { label: string; color: string; ring: string }> = {
  low: { label: "Low", color: "text-info", ring: "ring-info/30" },
  medium: { label: "Medium", color: "text-warning", ring: "ring-warning/30" },
  high: { label: "High", color: "text-destructive", ring: "ring-destructive/30" },
  critical: { label: "Critical", color: "text-destructive", ring: "ring-destructive/50" },
};
