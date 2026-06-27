import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthShell, Field, PrimaryButton } from "../components/auth-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — TaskFlow" }, { name: "description", content: "Reset your TaskFlow password." }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const [loading, setLoading] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Reset link sent — check your inbox.");
  };
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={<>Remembered it? <Link to="/login" className="font-medium text-primary hover:underline">Back to sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" name="email" type="email" required placeholder="you@company.com" />
        <PrimaryButton disabled={loading}>{loading ? "Sending…" : "Send reset link"}</PrimaryButton>
      </form>
    </AuthShell>
  );
}
