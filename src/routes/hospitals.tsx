import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { HOSPITALS } from "@/data/emergencies";
import { useLanguage } from "@/hooks/useLanguage";
import { MapPin, Phone, Hospital } from "lucide-react";

export const Route = createFileRoute("/hospitals")({
  component: HospitalsPage,
  head: () => ({
    meta: [
      { title: "Nearest Hospitals — Pratham-Chikitse" },
      { name: "description", content: "Find the nearest emergency centers." },
    ],
  }),
});

function HospitalsPage() {
  const { t, lang } = useLanguage();
  return (
    <div className="min-h-screen bg-gradient-soft">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl">{t("Nearest Hospitals", "ಸಮೀಪದ ಆಸ್ಪತ್ರೆಗಳು")}</h1>
          <p className="text-muted-foreground">
            {t("Tap to call directly.", "ಕರೆ ಮಾಡಲು ಒತ್ತಿ.")}
          </p>
        </div>
        <div className="space-y-3">
          {HOSPITALS.map((h) => (
            <div key={h.phone} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10">
                    <Hospital className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg">{lang === "kn" ? h.nameKn : h.name}</h2>
                    <p className="text-sm text-muted-foreground inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {h.address} · {h.distance}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {h.services.map((s) => (
                        <span key={s} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <a
                  href={`tel:${h.phone.replace(/-/g, "")}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground shadow-emergency"
                >
                  <Phone className="h-4 w-4" fill="currentColor" /> Call
                </a>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {t(
            "Demo data. In real emergencies always call 108.",
            "ಮಾದರಿ ಮಾಹಿತಿ. ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ 108 ಕರೆ ಮಾಡಿ.",
          )}
        </p>
      </main>
    </div>
  );
}
