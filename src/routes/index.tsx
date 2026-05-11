import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import heroBg from "@/assets/hero-bg.jpg";
import { Logo } from "@/components/Logo";
import {
  Bookmark,
  Sparkles,
  Globe2,
  ArrowRight,
  Youtube,
  Instagram,
  Music2,
  ShoppingBag,
  Plus,
  Link2,
  Check,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { guessCategoryFromUrl, guessTagsFromUrl } from "@/lib/links/categorize";
import { detectPlatform } from "@/lib/links/platform";
import { getBrowserSupabase } from "@/lib/supabase/browser-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LanguageToggle, useLang } from "@/lib/language";

export const Route = createFileRoute("/")({
  component: Index,
});

const platforms = [
  { name: "YouTube", icon: Youtube, color: "#FF0000" },
  { name: "Spotify", icon: Music2, color: "#1DB954" },
  { name: "Instagram", icon: Instagram, color: "#E1306C" },
  { name: "Amazon", icon: ShoppingBag, color: "#FF9900" },
];

const sampleCards = [
  {
    platform: "Spotify",
    color: "#1DB954",
    titleEn: "Late night drives playlist",
    titleAr: "بلايليست رحلات الليل",
    tagEn: "Music",
    tagAr: "موسيقى",
    user: "@layla",
    url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO",
  },
  {
    platform: "YouTube",
    color: "#FF0000",
    titleEn: "Building in public — Notion tour",
    titleAr: "بناء علني — جولة Notion",
    tagEn: "Tech",
    tagAr: "تقنية",
    user: "@hashim",
    url: "https://www.youtube.com/results?search_query=notion+tour",
  },
  {
    platform: "Instagram",
    color: "#E1306C",
    titleEn: "Tokyo street style — winter",
    titleAr: "ستايل شوارع طوكيو — شتاء",
    tagEn: "Fashion",
    tagAr: "موضة",
    user: "@layla",
    url: "https://www.instagram.com/explore/tags/tokyostreetstyle/",
  },
  {
    platform: "Amazon",
    color: "#FF9900",
    titleEn: "Minimal desk setup essentials",
    titleAr: "أساسيات مكتب بسيط",
    tagEn: "Shopping",
    tagAr: "تسوق",
    user: "@omar",
    url: "https://www.amazon.com/s?k=minimal+desk+setup",
  },
  {
    platform: "TikTok",
    color: "#69C9D0",
    titleEn: "60-sec Italian pasta",
    titleAr: "باستا إيطالية في 60 ثانية",
    tagEn: "Cooking",
    tagAr: "طبخ",
    user: "@layla",
    url: "https://www.tiktok.com/search?q=italian%20pasta",
  },
  {
    platform: "Pinterest",
    color: "#E60023",
    titleEn: "Brutalist architecture mood",
    titleAr: "هندسة معمارية وحشية",
    tagEn: "Design",
    tagAr: "تصميم",
    user: "@omar",
    url: "https://www.pinterest.com/search/pins/?q=brutalist%20architecture",
  },
];

function Index() {
  const { t, lang, dir } = useLang();
  const { user, loading: authLoading, signOut } = useAuth();
  const isAr = lang === "ar";

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir={dir}>
      {/* NAV */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/60 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              {t("nav.features")}
            </a>
            <a href="#showcase" className="hover:text-foreground transition-colors">
              {t("nav.showcase")}
            </a>
            <a href="#how" className="hover:text-foreground transition-colors">
              {t("nav.how")}
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            {authLoading ? (
              <span
                className="hidden sm:inline-block w-24 h-9 rounded-full bg-muted/80 animate-pulse"
                aria-hidden
              />
            ) : user ? (
              <>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5 rounded-full hover:bg-card/60"
                >
                  {t("nav.logout")}
                </button>
                <Link
                  to="/dashboard"
                  className="px-4 py-2 rounded-full bg-gradient-hero text-sm font-semibold text-white shadow-glow hover:opacity-90 transition-all"
                >
                  {t("nav.dashboard")}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t("nav.login")}
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-full bg-gradient-hero text-sm font-semibold text-white shadow-glow hover:opacity-90 transition-all"
                >
                  {t("nav.signup")}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative pt-32 pb-24 sm:pt-40 sm:pb-32 px-5 sm:px-8 min-h-screen flex items-center">
        <img
          src={heroBg}
          alt=""
          width={1920}
          height={1280}
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-glow" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/20 to-background" />

        {/* Floating cards background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {sampleCards.slice(0, 5).map((c, i) => (
            <div
              key={i}
              className="absolute w-44 rounded-2xl bg-card/70 backdrop-blur-md border border-border/60 p-3 animate-float-up"
              style={{
                left: `${[8, 78, 18, 70, 45][i]}%`,
                animationDuration: `${22 + i * 4}s`,
                animationDelay: `${i * 3}s`,
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: c.color }}
                >
                  {c.platform}
                </span>
              </div>
              <div
                className="aspect-video rounded-lg mb-2"
                style={{ background: `linear-gradient(135deg, ${c.color}40, transparent)` }}
              />
              <p className="text-xs font-medium line-clamp-2">{isAr ? c.titleAr : c.titleEn}</p>
            </div>
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card/60 backdrop-blur-md mb-8">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">{t("hero.badge")}</span>
          </div>

          {isAr ? (
            <h1
              dir="rtl"
              className="font-arabic text-5xl sm:text-7xl md:text-8xl leading-[1.05] mb-6 text-gradient tracking-tight"
              style={{ fontFamily: "Tajawal", fontWeight: 300 }}
            >
              ذوقك هو هويتك
            </h1>
          ) : (
            <h1
              className="text-5xl sm:text-7xl md:text-8xl font-black leading-[1.05] mb-6 tracking-tight"
              style={{ fontFamily: "Space Grotesk" }}
            >
              Your Taste Is <span className="text-gradient">Your Identity</span>
            </h1>
          )}

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground mb-8 leading-relaxed">
            {t("hero.desc")}
          </p>

          <PasteLinkDemo />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3" id="cta">
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="group w-full sm:w-auto px-7 py-3.5 rounded-full bg-gradient-hero text-white font-semibold shadow-glow hover:shadow-glow-blue transition-all flex items-center justify-center gap-2"
            >
              {t("hero.cta.start")}
              <ArrowRight
                className={`w-4 h-4 group-hover:translate-x-0.5 transition-transform ${isAr ? "rotate-180" : ""}`}
              />
            </Link>
            <a
              href="#showcase"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-border bg-card/60 backdrop-blur-md text-foreground font-semibold hover:bg-card transition-all"
            >
              {t("hero.cta.explore")}
            </a>
          </div>

          {/* Platform strip */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-muted-foreground">
            <span className="text-xs uppercase tracking-widest">{t("hero.savefrom")}</span>
            {platforms.map((p) => (
              <div key={p.name} className="flex items-center gap-2">
                <p.icon className="w-4 h-4" style={{ color: p.color }} />
                <span className="text-sm font-medium">{p.name}</span>
              </div>
            ))}
            <span className="text-sm font-medium">{t("hero.anywhere")}</span>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative py-24 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
              {t("features.kicker")}
            </p>
            <h3
              className="text-4xl sm:text-5xl font-black tracking-tight"
              style={{ fontFamily: "Space Grotesk" }}
            >
              {t("features.title.1")} <span className="text-gradient">{t("features.title.2")}</span>
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { icon: Bookmark, title: t("features.1.title"), desc: t("features.1.desc") },
              { icon: Sparkles, title: t("features.2.title"), desc: t("features.2.desc") },
              { icon: Globe2, title: t("features.3.title"), desc: t("features.3.desc") },
            ].map((f, i) => (
              <div
                key={i}
                className="group relative p-7 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-hero flex items-center justify-center mb-5 shadow-glow group-hover:animate-pulse-glow">
                  <f.icon className="w-5 h-5 text-white" />
                </div>
                <h4
                  className="text-xl font-bold mb-2"
                  style={{ fontFamily: isAr ? "Tajawal" : "Space Grotesk" }}
                >
                  {f.title}
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOWCASE GRID */}
      <section id="showcase" className="relative py-24 px-5 sm:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glow opacity-50" />
        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-widest text-secondary font-semibold mb-3">
              {t("showcase.kicker")}
            </p>
            <h3
              className="text-4xl sm:text-5xl font-black tracking-tight"
              style={{ fontFamily: "Space Grotesk" }}
            >
              {t("showcase.title.1")} <span className="text-gradient">{t("showcase.title.2")}</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {sampleCards.map((c, i) => (
              <a
                key={i}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/60 hover:-translate-y-1 transition-all block cursor-pointer"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div
                  className="relative aspect-video"
                  style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}40)` }}
                >
                  <span
                    className="absolute top-3 left-3 text-[10px] font-bold px-2 py-1 rounded-full text-white shadow-md"
                    style={{ backgroundColor: c.color }}
                  >
                    {c.platform}
                  </span>
                  <ExternalLink className="absolute top-3 right-3 w-4 h-4 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold line-clamp-2 mb-2 group-hover:text-gradient transition-all">
                    {isAr ? c.titleAr : c.titleEn}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{isAr ? c.tagAr : c.tagEn}</span>
                    <span>{c.user}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-24 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">
              {t("how.kicker")}
            </p>
            <h3
              className="text-4xl sm:text-5xl font-black tracking-tight"
              style={{ fontFamily: "Space Grotesk" }}
            >
              {t("how.title.1")} <span className="text-gradient">{t("how.title.2")}</span>
            </h3>
          </div>

          <div className="space-y-4">
            {[
              { n: "01", t: t("how.1.t"), d: t("how.1.d") },
              { n: "02", t: t("how.2.t"), d: t("how.2.d") },
              { n: "03", t: t("how.3.t"), d: t("how.3.d") },
            ].map((s) => (
              <div key={s.n} className="flex gap-5 p-6 rounded-2xl bg-card border border-border">
                <span
                  className="text-3xl font-black text-gradient shrink-0"
                  style={{ fontFamily: "Space Grotesk" }}
                >
                  {s.n}
                </span>
                <div>
                  <h4 className="text-lg font-bold mb-1">{s.t}</h4>
                  <p className="text-sm text-muted-foreground">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative py-32 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="absolute inset-0 bg-gradient-hero opacity-20 blur-3xl rounded-full" />
          <div className="relative">
            <h3
              className="text-4xl sm:text-6xl font-black mb-4 text-gradient"
              style={{ fontFamily: isAr ? "Tajawal" : "Space Grotesk" }}
            >
              {t("cta.title")}
            </h3>
            <p className="text-lg text-muted-foreground mb-8">{t("cta.sub")}</p>
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-hero text-white font-bold shadow-glow hover:shadow-glow-blue transition-all"
            >
              <Plus className="w-5 h-5" />
              {t("cta.btn")}
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border py-10 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <Logo />
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              {t("footer.about")}
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              {t("footer.privacy")}
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              {t("footer.terms")}
            </a>
          </nav>
          <p className="text-xs text-muted-foreground">{t("footer.copy")}</p>
        </div>
      </footer>
    </div>
  );
}

function PasteLinkDemo() {
  const { t } = useLang();
  const { user } = useAuth();
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState<{ url: string; platform: string; color: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const detected = url ? detectPlatform(url) : null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detected) return;

    if (user && isSupabaseConfigured()) {
      setSaving(true);
      try {
        const sb = getBrowserSupabase();
        const trimmed = url.trim();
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
        toast.success(t("dash.toast.saved"));
        setUrl("");
        setSaved(null);
      } catch {
        toast.error(t("dash.toast.error"));
      } finally {
        setSaving(false);
      }
      return;
    }

    setSaved({ url, platform: detected.name, color: detected.color });
    setUrl("");
  };

  return (
    <div className="max-w-xl mx-auto mb-10">
      <form
        onSubmit={handleSave}
        className="flex items-center gap-2 p-2 rounded-2xl bg-card/80 backdrop-blur-md border border-border focus-within:border-primary/60 transition-all shadow-glow"
      >
        <Link2 className="w-5 h-5 mx-2 text-muted-foreground shrink-0" />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t("paste.placeholder")}
          className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground py-2"
        />
        {detected && (
          <span
            className="hidden sm:inline-flex text-[10px] font-bold px-2 py-1 rounded-full text-white"
            style={{ backgroundColor: detected.color }}
          >
            {detected.name}
          </span>
        )}
        <button
          type="submit"
          disabled={!detected || saving}
          className="px-4 py-2 rounded-xl bg-gradient-hero text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> {saving ? "…" : t("paste.save")}
        </button>
      </form>

      {saved && (
        <a
          href={saved.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center gap-3 p-3 rounded-xl bg-card border border-primary/40 hover:border-primary transition-all group animate-fade-in-up"
        >
          <span
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: saved.color }}
          >
            <Check className="w-4 h-4 text-white" />
          </span>
          <div className="flex-1 text-start min-w-0">
            <p className="text-xs text-muted-foreground">
              {t("paste.saved")} · {saved.platform}
            </p>
            <p className="text-sm font-medium truncate">{saved.url}</p>
          </div>
          <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        </a>
      )}
    </div>
  );
}
