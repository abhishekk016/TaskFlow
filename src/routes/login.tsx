import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell, Field, PrimaryButton, SocialLogins, useEmailAuth } from "../components/auth-shell";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — TaskFlow" }, { name: "description", content: "Sign in to your TaskFlow workspace." }] }),
  component: LoginPage,
});

function LoginPage() {
  const { submit, loading } = useEmailAuth("signin");
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your workspace."
      footer={<>Don't have an account? <Link to="/register" className="font-medium text-primary hover:underline">Create one</Link></>}
    >
      <SocialLogins />
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />OR<div className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" name="email" type="email" required placeholder="you@company.com" />
        <div>
          <Field label="Password" name="password" type="password" required placeholder="••••••••" />
          <div className="mt-2 text-right text-xs"><Link to="/forgot-password" className="text-muted-foreground hover:text-foreground">Forgot password?</Link></div>
        </div>
        <PrimaryButton disabled={loading}>{loading ? "Signing in…" : "Sign in"}</PrimaryButton>
      </form>
    </AuthShell>
  );
}
