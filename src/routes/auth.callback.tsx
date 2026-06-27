import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === "string" ? search.code : undefined,
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const { code, next } = Route.useSearch();

  useEffect(() => {
    if (!code) {
      toast.error("Invalid authentication callback");
      navigate({ to: "/login" });
      return;
    }
    supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
      if (error) {
        toast.error(error.message);
        navigate({ to: "/login" });
      } else {
        navigate({ to: next || "/dashboard" });
      }
    });
  }, [code, next, navigate]);

  return (
    <div className="grid min-h-screen place-items-center">
      <div className="text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="mt-4 text-sm text-muted-foreground">Completing sign-in…</p>
      </div>
    </div>
  );
}
