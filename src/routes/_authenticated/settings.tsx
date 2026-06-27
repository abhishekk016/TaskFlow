import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "../../components/app-shell";
import { useTheme } from "../../lib/theme";
import { useData } from "../../lib/data-store";
import { Bell, CreditCard, Globe, Lock, Palette, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — TaskFlow" }, { name: "description", content: "Manage your workspace preferences." }] }),
  component: () => <AppShell><SettingsPage /></AppShell>,
});

const TABS = [
  { id: "general", label: "General", icon: UserIcon },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Lock },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "integrations", label: "Integrations", icon: Globe },
] as const;

function SettingsPage() {
  const [tab, setTab] = useState<typeof TABS[number]["id"]>("general");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your workspace and account preferences.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <nav className="glass h-fit rounded-2xl p-2 text-sm">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${tab===t.id?"bg-accent text-accent-foreground":"text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="glass rounded-2xl p-6">
          {tab === "general" && <General />}
          {tab === "appearance" && <Appearance />}
          {tab === "notifications" && <Notifications />}
          {tab === "security" && <Security />}
          {tab === "billing" && <Billing />}
          {tab === "integrations" && <Integrations />}
        </div>
      </div>
    </div>
  );
}

function General() {
  const { members, currentUserId } = useData();
  const me = members.find((m) => m.id === currentUserId)!;
  return (
    <Section title="Workspace" desc="Workspace name and defaults.">
      <FormRow label="Workspace name" defaultValue="TaskFlow HQ" />
      <FormRow label="Owner email" defaultValue={me.email} type="email" />
      <FormRow label="Time zone" defaultValue="Europe/Berlin (UTC+1)" />
      <SaveBar />
    </Section>
  );
}

function Appearance() {
  const { theme, toggle } = useTheme();
  return (
    <Section title="Appearance" desc="Customize how TaskFlow looks.">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card/40 p-4">
        <div>
          <div className="font-medium">Theme</div>
          <p className="text-xs text-muted-foreground">Switch between dark and light. Your preference is saved on this device.</p>
        </div>
        <button onClick={toggle} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-accent">{theme === "dark" ? "Switch to light" : "Switch to dark"}</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Reduce motion" desc="Less animation across the app." />
        <Toggle label="Compact density" desc="More content per screen." />
      </div>
    </Section>
  );
}

function Notifications() {
  return (
    <Section title="Notifications" desc="Choose what TaskFlow sends to your inbox.">
      <div className="space-y-2">
        <Toggle label="Mentions" desc="When someone @mentions you in a comment." defaultChecked />
        <Toggle label="Assignments" desc="When a task is assigned to you." defaultChecked />
        <Toggle label="Comments on your tasks" desc="Replies on tasks you created." defaultChecked />
        <Toggle label="Weekly digest" desc="Friday recap of what shipped." />
      </div>
      <SaveBar />
    </Section>
  );
}

function Security() {
  return (
    <Section title="Security" desc="Manage your sign-in and sessions.">
      <FormRow label="Current password" type="password" placeholder="••••••••" />
      <FormRow label="New password" type="password" placeholder="••••••••" />
      <FormRow label="Confirm new password" type="password" placeholder="••••••••" />
      <Toggle label="Two-factor authentication" desc="Require a code on every sign-in." />
      <SaveBar />
    </Section>
  );
}

function Billing() {
  return (
    <Section title="Billing" desc="Manage your subscription.">
      <div className="rounded-xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Team plan</div>
            <p className="text-xs text-muted-foreground">$12 per user / month · 6 seats</p>
          </div>
          <button className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">Manage plan</button>
        </div>
      </div>
      <FormRow label="Billing email" type="email" defaultValue="billing@taskflow.app" />
    </Section>
  );
}

function Integrations() {
  const integrations = [
    { name: "Slack", desc: "Send notifications to channels.", status: "Connected" },
    { name: "GitHub", desc: "Link PRs to tasks automatically.", status: "Not connected" },
    { name: "Figma", desc: "Embed designs in tasks.", status: "Connected" },
    { name: "Google Calendar", desc: "Sync deadlines to your calendar.", status: "Not connected" },
  ];
  return (
    <Section title="Integrations" desc="Bring TaskFlow into your tools.">
      <div className="grid gap-3 md:grid-cols-2">
        {integrations.map((i) => (
          <div key={i.name} className="rounded-xl border border-border bg-card/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">{i.name}</div>
                <p className="text-xs text-muted-foreground">{i.desc}</p>
              </div>
              <button className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${i.status === "Connected" ? "bg-success/15 text-success" : "border border-border hover:bg-accent"}`}>{i.status === "Connected" ? "Connected" : "Connect"}</button>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Section({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function FormRow({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input {...props} className="block w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-ring/20 focus:border-ring" />
    </label>
  );
}

function Toggle({ label, desc, defaultChecked }: { label: string; desc: string; defaultChecked?: boolean }) {
  const [on, setOn] = useState(!!defaultChecked);
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card/40 p-4">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <button onClick={() => setOn((v) => !v)} role="switch" aria-checked={on}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${on ? "bg-primary" : "bg-muted"}`}>
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${on ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

function SaveBar() {
  return (
    <div className="flex justify-end">
      <button onClick={() => toast.success("Settings saved")} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Save changes</button>
    </div>
  );
}
