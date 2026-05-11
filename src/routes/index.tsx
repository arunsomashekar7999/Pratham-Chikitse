import { createFileRoute, Link } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { EmergencyCallBar } from "@/components/EmergencyCallBar";
import { EMERGENCIES } from "@/data/emergencies";
import { useLanguage } from "@/hooks/useLanguage";
import { Search, AlertTriangle, Clock, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { t, lang } = useLanguage();
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return EMERGENCIES;
    return EMERGENCIES.filter(
      (e) =>
        e.title.en.toLowerCase().includes(term) ||
        e.title.kn.includes(term) ||
        e.slug.includes(term),
    );
  }, [q]);

  return (
    <div className="min-h-screen bg-gradient-soft">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6">
        {/* Hero */}
        <section className="mb-6 grid gap-4 md:grid-cols-[1.4fr_1fr] md:gap-6">
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-card md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
              <AlertTriangle className="h-3.5 w-3.5" />
              {t("Life-saving in 5 minutes", "5 ನಿಮಿಷದಲ್ಲಿ ಜೀವ ರಕ್ಷಣೆ")}
            </div>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-5xl">
              {t("First aid in your", "ನಿಮ್ಮ ಜೇಬಿನಲ್ಲಿ")}{" "}
              <span className="text-primary">{t("pocket.", "ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ.")}</span>
            </h1>
            <p className="mt-3 max-w-xl text-muted-foreground">
              {t(
                "20 emergencies. Step-by-step. Kannada & English. Audio guidance. Works offline.",
                "20 ತುರ್ತುಗಳು. ಹಂತ-ಹಂತ. ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್. ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ. ಆಫ್‌ಲೈನ್.",
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 font-semibold">
                <Clock className="h-3.5 w-3.5" /> {t("Loads instantly", "ತಕ್ಷಣ ಲೋಡ್")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 font-semibold">
                <Volume2 className="h-3.5 w-3.5" /> {t("Audio mode", "ಧ್ವನಿ ಮೋಡ್")}
              </span>
            </div>
          </div>
          <EmergencyCallBar />
        </section>

        {/* Search */}
        <div className="mb-5 relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("Search emergencies…", "ತುರ್ತುಗಳನ್ನು ಹುಡುಕಿ…")}
            className="w-full rounded-2xl border border-border bg-surface py-3.5 pl-12 pr-4 text-base shadow-card outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Tile grid */}
        <h2 className="mb-3 px-1 font-display text-xl">
          {t("Choose the emergency", "ತುರ್ತನ್ನು ಆಯ್ಕೆಮಾಡಿ")}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {list.map((e) => (
            <Link
              key={e.slug}
              to="/emergency/$slug"
              params={{ slug: e.slug }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-emergency"
            >
              {e.severity === "critical" && (
                <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  Critical
                </span>
              )}
              <div className="text-4xl">{e.icon}</div>
              <div className="mt-3 font-display text-base leading-tight">
                {lang === "kn" ? e.title.kn : e.title.en}
              </div>
              <div className="mt-1 text-xs text-muted-foreground line-clamp-2">
                {lang === "kn" ? e.tagline.kn : e.tagline.en}
              </div>
            </Link>
          ))}
        </div>

        {list.length === 0 && (
          <div className="mt-10 text-center text-muted-foreground">
            {t("No matches.", "ಯಾವುದೇ ಫಲಿತಾಂಶವಿಲ್ಲ.")}
          </div>
        )}
      </main>

      <footer className="border-t border-border bg-surface/50 py-6 text-center text-xs text-muted-foreground">
        {t(
          "This guide does not replace professional medical care. Always call 108.",
          "ಇದು ವೈದ್ಯಕೀಯ ಆರೈಕೆಯ ಬದಲಿಯಲ್ಲ. ಯಾವಾಗಲೂ 108 ಕರೆ ಮಾಡಿ.",
        )}
      </footer>
    </div>
  );
}
