import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "ar";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
};

const LanguageContext = createContext<Ctx | null>(null);

const dict: Record<string, { en: string; ar: string }> = {
  "nav.features": { en: "Features", ar: "المميزات" },
  "nav.showcase": { en: "Showcase", ar: "استعراض" },
  "nav.how": { en: "How it works", ar: "كيف يعمل" },
  "nav.start": { en: "Start now", ar: "ابدأ الآن" },

  "hero.badge": { en: "Coming soon · yurfave.com", ar: "قريباً · yurfave.com" },
  "hero.tagline": { en: "Your Taste Is Your Identity", ar: "ذوقك هو هويتك" },
  "hero.subtagline": { en: "Your Taste Is Your Identity", ar: "ذوقك هو هويتك" },
  "hero.desc": {
    en: "Save anything you love — from YouTube, Spotify, Instagram, Amazon, anywhere — and turn your favorites into a beautiful public profile that says exactly who you are.",
    ar: "احفظ كل ما تحبه — من يوتيوب، سبوتيفاي، إنستغرام، أمازون، أي مكان — وحوّل مفضلاتك إلى بروفايل عام جميل يعبّر عنك تماماً.",
  },
  "hero.cta.start": { en: "Start Free", ar: "ابدأ مجاناً" },
  "hero.cta.explore": { en: "Explore", ar: "استكشف" },
  "hero.savefrom": { en: "Save from", ar: "احفظ من" },
  "hero.anywhere": { en: "+ anywhere", ar: "+ أي مكان" },

  "paste.placeholder": {
    en: "Paste any link — youtube.com, spotify.com…",
    ar: "الصق أي رابط — youtube.com، spotify.com…",
  },
  "paste.save": { en: "Save", ar: "احفظ" },
  "paste.saved": { en: "Saved", ar: "تم الحفظ" },

  "features.kicker": { en: "Why URFAVE", ar: "لماذا URFAVE" },
  "features.title.1": { en: "One profile.", ar: "بروفايل واحد." },
  "features.title.2": { en: "All your taste.", ar: "كل ذوقك." },
  "features.1.title": { en: "Save from anywhere", ar: "احفظ من أي مكان" },
  "features.1.desc": {
    en: "Paste any link — we auto-detect the platform and pull the title, image, and details for you.",
    ar: "الصق أي رابط — نكتشف المنصة تلقائياً ونجلب العنوان والصورة والتفاصيل لك.",
  },
  "features.2.title": { en: "Organize your taste", ar: "نظّم ذوقك" },
  "features.2.desc": {
    en: "Build collections, add tags, set categories. Smart suggestions, but you stay in control.",
    ar: "أنشئ مجموعات، أضف وسوماً، حدد فئات. اقتراحات ذكية، لكنك المتحكم.",
  },
  "features.3.title": { en: "Show who you are", ar: "اعرض هويتك" },
  "features.3.desc": {
    en: "A public profile at yurfave.com/@you — share your favorites with the world.",
    ar: "بروفايل عام على yurfave.com/@you — شارك مفضلاتك مع العالم.",
  },

  "showcase.kicker": { en: "Live taste, real people", ar: "ذوق حقيقي، أشخاص حقيقيون" },
  "showcase.title.1": { en: "What people are", ar: "ما الذي يحفظه" },
  "showcase.title.2": { en: "saving", ar: "الناس" },

  "how.kicker": { en: "How it works", ar: "كيف يعمل" },
  "how.title.1": { en: "Three taps.", ar: "ثلاث نقرات." },
  "how.title.2": { en: "That's it.", ar: "هذا كل شيء." },
  "how.1.t": { en: "Paste a link", ar: "الصق الرابط" },
  "how.1.d": {
    en: "From YouTube, Spotify, Instagram, Amazon — anywhere on the web.",
    ar: "من يوتيوب، سبوتيفاي، إنستغرام، أمازون — من أي مكان على الويب.",
  },
  "how.2.t": { en: "We detect & enrich", ar: "نكتشف ونملأ التفاصيل" },
  "how.2.d": {
    en: "Platform, title, thumbnail, suggested tags & category — auto-filled. You can edit anything.",
    ar: "المنصة، العنوان، الصورة، الوسوم والفئة المقترحة — تُملأ تلقائياً. يمكنك تعديل أي شيء.",
  },
  "how.3.t": { en: "It lives on your profile", ar: "يظهر في بروفايلك" },
  "how.3.d": {
    en: "Public by default. Build collections. Share yurfave.com/@you anywhere.",
    ar: "عام بشكل افتراضي. أنشئ مجموعات. شارك yurfave.com/@you في أي مكان.",
  },

  "cta.title": { en: "Start by saving the first thing you love.", ar: "ابدأ! بحفظ أول شيء يعجبك" },
  "cta.sub": { en: "Save your first.", ar: "احفظ أول شيء." },
  "cta.btn": { en: "Save your first", ar: "احفظ الآن" },

  "footer.about": { en: "About", ar: "حول" },
  "footer.privacy": { en: "Privacy", ar: "الخصوصية" },
  "footer.terms": { en: "Terms", ar: "الشروط" },
  "footer.copy": {
    en: "© 2026 URFAVE · Your Taste Is Your Identity",
    ar: "© 2026 URFAVE · ذوقك هو هويتك",
  },

  "lang.toggle": { en: "العربية", ar: "English" },

  "nav.dashboard": { en: "Dashboard", ar: "لوحة التحكم" },
  "nav.login": { en: "Log in", ar: "تسجيل الدخول" },
  "nav.signup": { en: "Sign up", ar: "إنشاء حساب" },
  "nav.logout": { en: "Log out", ar: "تسجيل الخروج" },

  "auth.loginTitle": { en: "Welcome back", ar: "مرحباً بعودتك" },
  "auth.loginSubtitle": {
    en: "Sign in to manage your saved links.",
    ar: "سجّل الدخول لإدارة روابطك المحفوظة.",
  },
  "auth.signupTitle": { en: "Create your account", ar: "أنشئ حسابك" },
  "auth.signupSubtitle": {
    en: "Save taste from anywhere in one place.",
    ar: "احفظ ذوقك من أي مكان في مكان واحد.",
  },
  "auth.signup": { en: "Sign up", ar: "إنشاء حساب" },
  "auth.signIn": { en: "Sign in", ar: "تسجيل الدخول" },
  "auth.email": { en: "Email", ar: "البريد" },
  "auth.password": { en: "Password", ar: "كلمة المرور" },
  "auth.orEmail": { en: "Or continue with email", ar: "أو تابع بالبريد" },
  "auth.continueGoogle": { en: "Continue with Google", ar: "المتابعة مع Google" },
  "auth.createAccount": { en: "Create account", ar: "إنشاء الحساب" },
  "auth.passwordShort": {
    en: "Password must be at least 6 characters.",
    ar: "كلمة المرور يجب ألا تقل عن 6 أحرف.",
  },
  "auth.toast.signedIn": { en: "Signed in successfully.", ar: "تم تسجيل الدخول." },
  "auth.toast.accountReady": { en: "Account ready.", ar: "الحساب جاهز." },
  "auth.toast.checkEmail": {
    en: "Check your email to confirm your account.",
    ar: "تحقق من بريدك لتأكيد الحساب.",
  },

  "dash.title": { en: "Your saved links", ar: "روابطك المحفوظة" },
  "dash.subtitle": {
    en: "Organized by category. Edit, favorite, or remove anytime.",
    ar: "مرتبة حسب الفئة. عدّل، ميز، أو احذف في أي وقت.",
  },
  "dash.addPlaceholder": { en: "Paste a link to save…", ar: "الصق رابطاً للحفظ…" },
  "dash.add": { en: "Save link", ar: "احفظ الرابط" },
  "dash.search": { en: "Search links…", ar: "ابحث في الروابط…" },
  "dash.filterAll": { en: "All categories", ar: "كل الفئات" },
  "dash.empty": {
    en: "No links yet — paste your first favorite above.",
    ar: "لا روابط بعد — الصق أول مفضلة أعلاه.",
  },
  "dash.emptySearch": { en: "No matches. Try another search.", ar: "لا نتائج. جرّب بحثاً آخر." },
  "dash.favorite": { en: "Favorite", ar: "مفضلة" },
  "dash.edit": { en: "Edit", ar: "تعديل" },
  "dash.delete": { en: "Delete", ar: "حذف" },
  "dash.saveChanges": { en: "Save changes", ar: "حفظ التغييرات" },
  "dash.cancel": { en: "Cancel", ar: "إلغاء" },
  "dash.confirmDelete": { en: "Delete this link?", ar: "حذف هذا الرابط؟" },
  "dash.confirmDeleteHint": { en: "This cannot be undone.", ar: "لا يمكن التراجع." },
  "dash.linkTitle": { en: "Title", ar: "العنوان" },
  "dash.linkUrl": { en: "URL", ar: "الرابط" },
  "dash.category": { en: "Category", ar: "الفئة" },
  "dash.toast.saved": { en: "Link saved.", ar: "تم حفظ الرابط." },
  "dash.toast.updated": { en: "Link updated.", ar: "تم تحديث الرابط." },
  "dash.toast.deleted": { en: "Link removed.", ar: "تم حذف الرابط." },
  "dash.toast.error": { en: "Something went wrong.", ar: "حدث خطأ." },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = (typeof window !== "undefined" &&
      localStorage.getItem("urfave-lang")) as Lang | null;
    if (saved === "en" || saved === "ar") setLangState(saved);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("urfave-lang", l);
  };

  const t = (key: string) => dict[key]?.[lang] ?? key;

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggle: () => setLang(lang === "en" ? "ar" : "en"),
        t,
        dir: lang === "ar" ? "rtl" : "ltr",
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, toggle } = useLang();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle language"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card/60 backdrop-blur-md text-xs font-semibold text-foreground hover:bg-card transition-all ${className}`}
    >
      <span className="opacity-60">🌐</span>
      <span>{lang === "en" ? "AR" : "EN"}</span>
    </button>
  );
}
