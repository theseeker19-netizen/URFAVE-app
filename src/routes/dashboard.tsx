import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Link2, Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/Logo";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth/auth-context";
import { LINK_CATEGORIES } from "@/lib/links/categories";
import { guessCategoryFromUrl, guessTagsFromUrl } from "@/lib/links/categorize";
import { detectPlatform } from "@/lib/links/platform";
import { getBrowserSupabase } from "@/lib/supabase/browser-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LanguageToggle, useLang } from "@/lib/language";
import { fetchAuthSession } from "@/lib/auth/fetch-session-fn";
import type { SavedLinkRow } from "@/types/saved-link";

export const Route = createFileRoute("/dashboard")({
  loader: async () => {
    if (!isSupabaseConfigured()) {
      throw redirect({ to: "/" });
    }
    const { user } = await fetchAuthSession();
    if (!user) {
      throw redirect({
        to: "/login",
        search: { redirect: "/dashboard" },
      });
    }
    return { user };
  },
  component: DashboardPage,
});

function DashboardPage() {
  const { t, dir } = useLang();
  const qc = useQueryClient();
  const { signOut } = useAuth();
  const [urlInput, setUrlInput] = useState("");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [editing, setEditing] = useState<SavedLinkRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const linksQuery = useQuery({
    queryKey: ["saved-links"],
    queryFn: async () => {
      const sb = getBrowserSupabase();
      const { data, error } = await sb
        .from("saved_links")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as SavedLinkRow[];
    },
  });

  const addMutation = useMutation({
    mutationFn: async (url: string) => {
      const trimmed = url.trim();
      const detected = detectPlatform(trimmed);
      if (!detected) throw new Error("invalid-url");
      const sb = getBrowserSupabase();
      const {
        data: { user },
      } = await sb.auth.getUser();
      if (!user) throw new Error("auth");
      const category = guessCategoryFromUrl(trimmed);
      const tags = guessTagsFromUrl(trimmed);
      const { error } = await sb.from("saved_links").insert({
        user_id: user.id,
        url: trimmed,
        title: null,
        category,
        tags,
        platform_name: detected.name,
        platform_color: detected.color,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["saved-links"] });
      setUrlInput("");
      toast.success(t("dash.toast.saved"));
    },
    onError: () => toast.error(t("dash.toast.error")),
  });

  const toggleFavorite = useMutation({
    mutationFn: async ({ id, next }: { id: string; next: boolean }) => {
      const sb = getBrowserSupabase();
      const { error } = await sb.from("saved_links").update({ is_favorite: next }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["saved-links"] }),
    onError: () => toast.error(t("dash.toast.error")),
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: {
      id: string;
      url: string;
      category: string;
      title: string | null;
    }) => {
      const sb = getBrowserSupabase();
      const { error } = await sb
        .from("saved_links")
        .update({
          title: payload.title,
          url: payload.url,
          category: payload.category,
        })
        .eq("id", payload.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["saved-links"] });
      setEditing(null);
      toast.success(t("dash.toast.updated"));
    },
    onError: () => toast.error(t("dash.toast.error")),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const sb = getBrowserSupabase();
      const { error } = await sb.from("saved_links").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["saved-links"] });
      setDeleteId(null);
      toast.success(t("dash.toast.deleted"));
    },
    onError: () => toast.error(t("dash.toast.error")),
  });

  const links = useMemo(() => linksQuery.data ?? [], [linksQuery.data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return links.filter((row) => {
      if (categoryFilter !== "all" && row.category !== categoryFilter) return false;
      if (!q) return true;
      const hay =
        `${row.url} ${row.title ?? ""} ${row.category} ${row.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [links, query, categoryFilter]);

  const grouped = useMemo(() => {
    const m = new Map<string, SavedLinkRow[]>();
    for (const row of filtered) {
      const list = m.get(row.category) ?? [];
      list.push(row);
      m.set(row.category, list);
    }
    const order = [...LINK_CATEGORIES];
    return [...m.entries()].sort(([a], [b]) => {
      const ia = order.indexOf(a as (typeof LINK_CATEGORIES)[number]);
      const ib = order.indexOf(b as (typeof LINK_CATEGORIES)[number]);
      const sa = ia === -1 ? 999 : ia;
      const sb = ib === -1 ? 999 : ib;
      return sa - sb || a.localeCompare(b);
    });
  }, [filtered]);

  const onAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const detected = detectPlatform(urlInput.trim());
    if (!detected || !urlInput.trim()) return;
    addMutation.mutate(urlInput.trim());
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir={dir}>
      <header className="sticky top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/60 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => void signOut()}
            >
              {t("nav.logout")}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-10">
        <div className="animate-fade-in-up">
          <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
            {t("nav.dashboard")}
          </p>
          <h1
            className="text-4xl sm:text-5xl font-black tracking-tight mb-2"
            style={{ fontFamily: "Space Grotesk" }}
          >
            {t("dash.title")}
          </h1>
          <p className="text-muted-foreground max-w-xl">{t("dash.subtitle")}</p>
        </div>

        <form
          onSubmit={onAddSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl bg-card/80 backdrop-blur-md border border-border focus-within:border-primary/60 transition-all shadow-glow max-w-3xl animate-fade-in-up"
        >
          <div className="flex flex-1 items-center gap-2 min-w-0 px-2">
            <Link2 className="w-5 h-5 text-muted-foreground shrink-0" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={t("dash.addPlaceholder")}
              className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground py-2 min-w-0"
            />
          </div>
          <Button
            type="submit"
            disabled={!detectPlatform(urlInput.trim()) || addMutation.isPending}
            className="rounded-xl bg-gradient-hero text-white shadow-glow shrink-0"
          >
            {addMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {t("dash.add")}
          </Button>
        </form>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center max-w-3xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("dash.search")}
              className="pl-9 rounded-xl bg-card/60 border-border"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[220px] rounded-xl bg-card/60 border-border">
              <SelectValue placeholder={t("dash.filterAll")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("dash.filterAll")}</SelectItem>
              {LINK_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {linksQuery.isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-2xl bg-card border border-border" />
            ))}
          </div>
        ) : links.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-16 border border-dashed border-border rounded-2xl">
            {t("dash.empty")}
          </p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-16 border border-dashed border-border rounded-2xl">
            {t("dash.emptySearch")}
          </p>
        ) : (
          <div className="space-y-12">
            {grouped.map(([category, items]) => (
              <section key={category} className="space-y-4">
                <h2
                  className="text-lg font-bold tracking-tight flex items-center gap-2"
                  style={{ fontFamily: "Space Grotesk" }}
                >
                  <span className="text-gradient">{category}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    ({items.length})
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((row) => (
                    <article
                      key={row.id}
                      className="group rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/60 hover:-translate-y-0.5 transition-all flex flex-col"
                    >
                      <div
                        className="relative aspect-video flex items-end justify-between p-3"
                        style={{
                          background: row.platform_color
                            ? `linear-gradient(135deg, ${row.platform_color}, ${row.platform_color}55)`
                            : "linear-gradient(135deg, oklch(0.55 0.27 295), oklch(0.55 0.27 295 / 0.4))",
                        }}
                      >
                        {row.platform_name && (
                          <span className="text-[10px] font-bold px-2 py-1 rounded-full text-white shadow-md bg-black/20 backdrop-blur-sm">
                            {row.platform_name}
                          </span>
                        )}
                        <div className="flex gap-1">
                          <button
                            type="button"
                            className="p-2 rounded-lg bg-black/20 text-white hover:bg-black/40 transition-colors"
                            aria-label={t("dash.favorite")}
                            onClick={() =>
                              toggleFavorite.mutate({ id: row.id, next: !row.is_favorite })
                            }
                          >
                            <Star
                              className={`w-4 h-4 ${row.is_favorite ? "fill-amber-300 text-amber-200" : ""}`}
                            />
                          </button>
                          <button
                            type="button"
                            className="p-2 rounded-lg bg-black/20 text-white hover:bg-black/40 transition-colors"
                            aria-label={t("dash.edit")}
                            onClick={() => setEditing(row)}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="p-2 rounded-lg bg-black/20 text-white hover:bg-black/40 transition-colors"
                            aria-label={t("dash.delete")}
                            onClick={() => setDeleteId(row.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col gap-2">
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold line-clamp-2 group-hover:text-gradient transition-all flex items-start gap-2"
                        >
                          <span className="flex-1 min-w-0">{row.title?.trim() || row.url}</span>
                          <ExternalLink className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground group-hover:text-primary" />
                        </a>
                        <p className="text-xs text-muted-foreground truncate">{row.url}</p>
                        {row.tags.length > 0 && (
                          <p className="text-[11px] text-muted-foreground line-clamp-2">
                            {row.tags.slice(0, 5).join(" · ")}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <EditDialog
        row={editing}
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        onSave={(payload) => updateMutation.mutate(payload)}
        saving={updateMutation.isPending}
        t={t}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dash.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>{t("dash.confirmDeleteHint")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">{t("dash.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive text-destructive-foreground"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              {t("dash.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EditDialog({
  row,
  open,
  onOpenChange,
  onSave,
  saving,
  t,
}: {
  row: SavedLinkRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (p: { id: string; url: string; category: string; title: string | null }) => void;
  saving: boolean;
  t: (k: string) => string;
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<string>(LINK_CATEGORIES[0]);

  useEffect(() => {
    if (row && open) {
      setTitle(row.title ?? "");
      setUrl(row.url);
      setCategory(LINK_CATEGORIES.find((c) => c === row.category) ?? "General");
    }
  }, [row, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("dash.edit")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1">
            <Label>{t("dash.linkTitle")}</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label>{t("dash.linkUrl")}</Label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="rounded-xl"
              type="url"
              required
            />
          </div>
          <div className="space-y-1">
            <Label>{t("dash.category")}</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LINK_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            className="rounded-xl"
            type="button"
            onClick={() => onOpenChange(false)}
          >
            {t("dash.cancel")}
          </Button>
          <Button
            className="rounded-xl bg-gradient-hero text-white"
            type="button"
            disabled={saving || !url.trim()}
            onClick={() => {
              if (!row) return;
              onSave({
                id: row.id,
                title: title.trim() || null,
                url: url.trim(),
                category,
              });
            }}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {t("dash.saveChanges")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
