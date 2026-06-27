import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Folder, Kanban, BarChart3, Users, Calendar, Settings as SettingsIcon,
  User as UserIcon, Search, Bell, Sun, Moon, LogOut, Sparkles, Menu, X, ChevronDown,
} from "lucide-react";
import { useTheme } from "../lib/theme";
import { useData } from "../lib/data-store";
import { Avatar } from "./avatar";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";


const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: Folder },
  { to: "/board", label: "Board", icon: Kanban },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/team", label: "Team", icon: Users },
  { to: "/calendar", label: "Calendar", icon: Calendar },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <Sidebar mobileOpen={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-64">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-sidebar-border bg-sidebar transition-transform lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </span>
            <span>TaskFlow</span>
          </Link>
          <button onClick={onClose} className="rounded-md p-1.5 hover:bg-sidebar-accent lg:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="flex flex-col gap-0.5 p-3">
          <div className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Workspace</div>
          {NAV.map((item) => {
            const active = pathname === item.to || (item.to !== "/dashboard" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-soft" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                }`}
              >
                <item.icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                {item.label}
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}
          <div className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Account</div>
          <Link to="/profile" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground">
            <UserIcon className="h-4 w-4" /> Profile
          </Link>
          <Link to="/settings" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground">
            <SettingsIcon className="h-4 w-4" /> Settings
          </Link>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-sidebar-border p-3">
          <div className="glass rounded-xl p-3 text-xs">
            <div className="font-semibold">Upgrade to Team</div>
            <p className="mt-1 text-muted-foreground">Unlock burndown, mentions and SSO.</p>
            <button className="mt-2 w-full rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">Upgrade</button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle } = useTheme();
  const { notifications, markAllNotificationsRead, members, currentUserId, projects, tasks } = useData();
  const me = members.find((m) => m.id === currentUserId)!;
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const unread = notifications.filter((n) => !n.read).length;
  const results = q
    ? [
        ...projects.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5).map((p) => ({ kind: "Project", id: p.id, label: p.name, to: "/projects" as const })),
        ...tasks.filter((t) => t.title.toLowerCase().includes(q.toLowerCase())).slice(0, 8).map((t) => ({ kind: "Task", id: t.id, label: t.title, to: "/board" as const })),
      ]
    : [];

  return (
    <header className="sticky top-0 z-30 border-b border-border/50 bg-background/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button onClick={onMenu} className="rounded-md p-1.5 hover:bg-accent lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            placeholder="Search projects, tasks, people…"
            className="w-full rounded-lg border border-input bg-card/50 pl-9 pr-16 py-2 text-sm outline-none transition focus:ring-4 focus:ring-ring/20 focus:border-ring"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">⌘K</kbd>
          <AnimatePresence>
            {searchOpen && q && (
              <motion.div
                initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="glass-strong absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-auto rounded-xl p-2"
              >
                {results.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-muted-foreground">No matches.</div>
                ) : results.map((r) => (
                  <button key={r.kind + r.id} onMouseDown={() => navigate({ to: r.to })} className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-accent">
                    <span>{r.label}</span>
                    <span className="text-xs text-muted-foreground">{r.kind}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button onClick={toggle} aria-label="Toggle theme" className="rounded-lg border border-border bg-card/50 p-2 hover:bg-accent">
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div className="relative">
          <button onClick={() => setNotifOpen((v) => !v)} className="relative rounded-lg border border-border bg-card/50 p-2 hover:bg-accent">
            <Bell className="h-4 w-4" />
            {unread > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{unread}</span>}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-strong absolute right-0 mt-2 w-80 rounded-xl p-2">
                <div className="flex items-center justify-between px-2 pb-2 pt-1 text-sm">
                  <span className="font-semibold">Notifications</span>
                  <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => { markAllNotificationsRead(); toast.success("Marked all read"); }}>Mark all read</button>
                </div>
                <div className="max-h-96 overflow-auto">
                  {notifications.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">You're all caught up.</div>}
                  {notifications.map((n) => (
                    <div key={n.id} className={`rounded-md px-2 py-2 text-sm ${!n.read ? "bg-accent/40" : ""}`}>
                      <div className="flex items-center gap-2">
                        {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                        <span className="font-medium">{n.title}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-lg border border-border bg-card/50 px-2 py-1.5 hover:bg-accent">
            <Avatar member={me} size={28} />
            <div className="hidden text-left sm:block">
              <div className="text-xs font-semibold leading-tight">{me.name}</div>
              <div className="text-[10px] text-muted-foreground">{me.role}</div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-strong absolute right-0 mt-2 w-56 rounded-xl p-2 text-sm">
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-accent"><UserIcon className="h-4 w-4" /> Profile</Link>
                <Link to="/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-accent"><SettingsIcon className="h-4 w-4" /> Settings</Link>
                <div className="my-1 h-px bg-border" />
                <button onClick={async () => { setMenuOpen(false); await supabase.auth.signOut(); toast.success("Signed out"); navigate({ to: "/login" }); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left hover:bg-accent">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
