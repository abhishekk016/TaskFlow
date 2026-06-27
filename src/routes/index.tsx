import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight, Check, Kanban, BarChart3, Users, Calendar, Bell, Sparkles,
  GitBranch, Zap, Shield, MessageSquare,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TaskFlow — Plan, track, ship. Together." },
      { name: "description", content: "The collaborative project hub used by ambitious product teams. Boards, sprints, analytics & async updates — all in one premium workspace." },
      { property: "og:title", content: "TaskFlow — Plan, track, ship. Together." },
      { property: "og:description", content: "Boards, sprints, analytics & async updates — one premium workspace for product teams." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <Nav />
      <Hero />
      <Logos />
      <Features />
      <BoardPreview />
      <Pricing />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 backdrop-blur-xl bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </span>
          <span className="text-lg">TaskFlow</span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#board" className="hover:text-foreground">Board</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">Sign in</Link>
          <Link to="/register" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-95">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/40 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          New · Burn-down charts & async standups
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 }}
          className="mx-auto max-w-4xl text-5xl font-bold tracking-tight md:text-7xl"
        >
          Plan, track, ship.
          <br />
          <span className="text-primary">Beautifully together.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
        >
          The collaborative project hub for ambitious product teams. Boards, sprints, analytics, and async updates — all in one premium workspace.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Link to="/register" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-95">
            Start free trial <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/40 px-6 py-3 text-sm font-medium backdrop-blur hover:bg-card">
            Live demo
          </Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }}
          className="relative mx-auto mt-16 max-w-6xl"
        >
          <div className="glass overflow-hidden rounded-2xl">
            <DashboardMock />
          </div>
          <div className="pointer-events-none absolute inset-0 -z-10 blur-3xl opacity-60"  />
        </motion.div>
      </div>
    </section>
  );
}

function DashboardMock() {
  return (
    <div className="grid grid-cols-12 gap-3 p-4">
      <div className="col-span-3 hidden flex-col gap-2 rounded-xl border border-border bg-sidebar p-4 md:flex">
        <div className="mb-2 flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-primary" />
          <div className="text-sm font-semibold">TaskFlow</div>
        </div>
        {["Dashboard","Projects","Board","Analytics","Team","Calendar"].map((s, i) => (
          <div key={s} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${i===2?"bg-accent text-accent-foreground":"text-muted-foreground"}`}>
            <div className="h-3 w-3 rounded bg-muted" />{s}
          </div>
        ))}
      </div>
      <div className="col-span-12 md:col-span-9">
        <div className="mb-3 grid grid-cols-4 gap-3">
          {["Projects","Active","Done","Team"].map((k, i) => (
            <div key={k} className="rounded-xl border border-border bg-card/60 p-3">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{k}</div>
              <div className="mt-1 text-xl font-bold">{[12,48,231,18][i]}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {["Backlog","To Do","In Progress","Review","Done"].map((c, ci) => (
            <div key={c} className="rounded-lg border border-border bg-card/40 p-2">
              <div className="mb-2 flex items-center justify-between text-[10px] font-semibold text-muted-foreground"><span>{c}</span><span>{[3,5,4,2,8][ci]}</span></div>
              <div className="space-y-2">
                {Array.from({ length: [2,3,3,2,2][ci] }).map((_, i) => (
                  <div key={i} className="rounded-md border border-border bg-background/60 p-2">
                    <div className="mb-1 h-1.5 w-12 rounded bg-primary opacity-70" />
                    <div className="h-2 w-full rounded bg-muted" />
                    <div className="mt-1 h-2 w-2/3 rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Logos() {
  const names = ["Acme", "Lumen", "Northwind", "Vertex", "Quanta", "Helio"];
  return (
    <section className="border-y border-border/50 py-10">
      <div className="mx-auto max-w-7xl px-6">
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">Trusted by product teams at</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-60">
          {names.map((n) => (
            <div key={n} className="text-2xl font-bold tracking-tight">{n}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: Kanban, title: "Kanban boards", desc: "Drag-and-drop boards with five-stage workflows, swimlanes, and WIP limits." },
  { icon: BarChart3, title: "Analytics & burndown", desc: "Velocity, throughput, burn-down charts and weekly performance at a glance." },
  { icon: Users, title: "Team collaboration", desc: "Mentions, threaded comments, activity timeline and async standups." },
  { icon: Calendar, title: "Calendar view", desc: "See deadlines, sprints and releases across every project on one calendar." },
  { icon: Bell, title: "Smart notifications", desc: "Mention-aware alerts that respect your focus time. Inbox-zero by design." },
  { icon: Shield, title: "Enterprise security", desc: "SSO, SCIM, audit logs, and granular role-based access controls." },
];

function Features() {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">Everything your team needs to ship</h2>
          <p className="mt-4 text-muted-foreground">Replace five tools with one. TaskFlow brings planning, execution, and reporting into a single, premium workspace.</p>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass hover-lift rounded-2xl p-6"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BoardPreview() {
  return (
    <section id="board" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/40 px-3 py-1 text-xs text-muted-foreground"><GitBranch className="h-3 w-3" /> Modern workflow</div>
            <h2 className="mt-4 text-4xl font-bold tracking-tight">A board that feels like Linear, scales like Jira.</h2>
            <p className="mt-4 text-muted-foreground">Drag tasks across Backlog → To Do → In Progress → Review → Done. Add priorities, assignees, due dates, and threaded comments — all without leaving the keyboard.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {["Drag-and-drop with optimistic updates", "@mentions and rich comments", "Priorities, due dates, and tags", "Activity timeline per task"].map((b) => (
                <li key={b} className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-success/20 text-success"><Check className="h-3 w-3" /></span>{b}</li>
              ))}
            </ul>
          </div>
          <div className="glass rounded-2xl p-3">
            <DashboardMock />
          </div>
        </div>
      </div>
    </section>
  );
}

const tiers = [
  { name: "Starter", price: "$0", desc: "For individuals exploring TaskFlow.", features: ["Up to 3 projects", "Unlimited tasks", "Kanban board", "Basic analytics"], cta: "Start free" },
  { name: "Team", price: "$12", desc: "Per user / month. Best for growing teams.", features: ["Unlimited projects", "Burndown & velocity", "Mentions & async standups", "Calendar & integrations"], cta: "Start trial", featured: true },
  { name: "Enterprise", price: "Custom", desc: "Security & scale for large orgs.", features: ["SSO & SCIM", "Audit logs", "Custom roles", "Dedicated support"], cta: "Contact sales" },
];

function Pricing() {
  return (
    <section id="pricing" className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">Simple, transparent pricing</h2>
          <p className="mt-4 text-muted-foreground">Start free. Upgrade when your team grows.</p>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.name} className={`rounded-2xl p-8 ${t.featured ? "glass ring-1 ring-primary/40" : "glass"}`}>
              {t.featured && <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold uppercase text-primary-foreground"><Zap className="h-3 w-3" /> Popular</div>}
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <div className="mt-3 flex items-baseline gap-1"><span className="text-4xl font-bold">{t.price}</span>{t.price !== "Custom" && <span className="text-sm text-muted-foreground">/mo</span>}</div>
              <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {t.features.map((f) => (<li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" />{f}</li>))}
              </ul>
              <Link to="/register" className={`mt-8 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium ${t.featured ? "bg-primary text-primary-foreground" : "border border-border bg-card hover:bg-accent"}`}>{t.cta}</Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="glass relative overflow-hidden rounded-3xl p-12 text-center">
          <div className="pointer-events-none absolute inset-0 opacity-60"  />
          <div className="relative">
            <MessageSquare className="mx-auto mb-4 h-8 w-8 text-primary" />
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Your team's next favorite tool.</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Spin up a workspace in seconds. No credit card required.</p>
            <Link to="/register" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
              Get started for free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/50 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted-foreground md:flex-row">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-primary"><Sparkles className="h-3 w-3 text-primary-foreground" /></span>
          <span className="font-semibold text-foreground">TaskFlow</span>
          <span>· © {new Date().getFullYear()}</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-foreground">Privacy</a>
          <a href="#" className="hover:text-foreground">Terms</a>
          <a href="#" className="hover:text-foreground">Contact</a>
        </div>
      </div>
    </footer>
  );
}
