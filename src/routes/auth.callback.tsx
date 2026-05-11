import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { getBrowserSupabase } from "@/lib/supabase/browser-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const Route = createFileRoute("/auth/callback")({
  validateSearch: (search: Record<string, unknown>) => ({
    next: typeof search.next === "string" ? search.next : "/dashboard",
  }),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const [msg, setMsg] = useState("Completing sign in…");

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      toast.error("Supabase is not configured.");
      void navigate({ to: "/" });
      return;
    }

    const safeNext = next.startsWith("/") ? next : "/dashboard";

    const run = async () => {
      const supabase = getBrowserSupabase();
      const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);
      if (error) {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          toast.error(error.message);
          void navigate({ to: "/login" });
          return;
        }
      }
      void navigate({ to: safeNext });
    };

    void run().catch((e: unknown) => {
      const m = e instanceof Error ? e.message : "Sign-in failed";
      toast.error(m);
      setMsg(m);
      void navigate({ to: "/login" });
    });
  }, [navigate, next]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <p className="text-sm text-muted-foreground animate-fade-in-up">{msg}</p>
    </div>
  );
}
