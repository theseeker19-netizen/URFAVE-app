import { createServerFn } from "@tanstack/react-start";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server-client";

export const fetchAuthSession = createServerFn({ method: "GET" }).handler(async () => {
  if (!isSupabaseConfigured()) {
    return { user: null as null };
  }
  const supabase = createServerSupabase();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { user: null as null };
  }
  return { user: data.user };
});
