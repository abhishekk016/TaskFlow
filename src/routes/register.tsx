import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell, Field, PrimaryButton, SocialLogins, useEmailAuth } from "../components/auth-shell";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — TaskFlow" }, { name: "description", content: "Create your TaskFlow workspace in seconds." }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { submit, loading } = useEmailAuth("signup");
  return (
    <AuthShell
      title="Create your workspace"
      subtitle="Free for the first 14 days. No credit card required."
      footer={<>Already have an account? <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link></>}
    >
      <SocialLogins />
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />OR<div className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" name="first_name" required placeholder="Aryan" />
          <Field label="Last name" name="last_name" required placeholder="Sharma" />
        </div>
        <Field label="Work email" name="email" type="email" required placeholder="you@company.com" />
        <Field label="Password" name="password" type="password" required placeholder="At least 8 characters" minLength={8} />
        <PrimaryButton disabled={loading}>{loading ? "Creating…" : "Create account"}</PrimaryButton>
        <p className="text-center text-xs text-muted-foreground">By signing up you agree to our Terms & Privacy Policy.</p>
      </form>
    </AuthShell>
  );
}
