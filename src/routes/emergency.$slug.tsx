import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { EMERGENCIES } from "@/data/emergencies";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { speak, stopSpeaking } from "@/lib/tts";
import { ArrowLeft, ArrowRight, Volume2, VolumeX, Phone, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export const Route = createFileRoute("/emergency/$slug")({
  component: EmergencyPage,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="font-display text-3xl">Emergency not found</h1>
        <Link to="/" className="mt-4 inline-block rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground">
          Back home
        </Link>
      </div>
    </div>
  ),
});

function EmergencyPage() {
  const { slug } = Route.useParams();
  const emergency = EMERGENCIES.find((e) => e.slug === slug);
  if (!emergency) throw notFound();

  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [audioOn, setAudioOn] = useState(false);

  // Log to history
  useEffect(() => {
    if (!user) return;
    const logHistory = async () => {
      try {
        await addDoc(collection(db, "history"), {
          userId: user.uid,
          emergency_slug: emergency.slug,
          emergency_title: emergency.title.en,
          viewed_at: serverTimestamp(),
        });
      } catch (err) {
        console.error("Error logging history:", err);
      }
    };
    logHistory();
  }, [user, emergency.slug, emergency.title.en]);

  // Speak step when audio on or step changes
  useEffect(() => {
    if (!audioOn) return;
    const text = lang === "kn" ? emergency.steps[step].kn : emergency.steps[step].en;
    speak(`Step ${step + 1}. ${text}`, lang);
    return () => stopSpeaking();
  }, [audioOn, step, lang, emergency.steps]);

  useEffect(() => () => stopSpeaking(), []);

  const total = emergency.steps.length;
  const progress = ((step + 1) / total) * 100;

  return (
    <div className="min-h-screen bg-gradient-soft">
      <AppHeader />

      <main className="mx-auto max-w-3xl px-4 pb-12 pt-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {t("Back", "ಹಿಂದೆ")}
        </Link>

        {/* Title card */}
        <div className="mt-3 overflow-hidden rounded-3xl border border-border bg-gradient-emergency p-6 text-primary-foreground shadow-emergency">
          <div className="flex items-start justify-between">
            <div className="text-6xl">{emergency.icon}</div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
              {emergency.severity}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl">
            {lang === "kn" ? emergency.title.kn : emergency.title.en}
          </h1>
          <p className="mt-1 text-primary-foreground/85">
            {lang === "kn" ? emergency.tagline.kn : emergency.tagline.en}
          </p>
          <a
            href="tel:108"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-bold text-primary"
          >
            <Phone className="h-4 w-4" fill="currentColor" /> Call 108
          </a>
        </div>

        {/* Audio toggle */}
        <button
          onClick={() => {
            if (audioOn) stopSpeaking();
            setAudioOn((v) => !v);
          }}
          className={`mt-5 flex w-full items-center justify-center gap-3 rounded-2xl border-2 px-6 py-5 text-lg font-bold shadow-card transition-all ${
            audioOn
              ? "border-primary bg-primary text-primary-foreground"
              : "border-primary bg-surface text-primary"
          }`}
        >
          {audioOn ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
          {audioOn
            ? t("Audio Mode: ON", "ಧ್ವನಿ: ಆನ್")
            : t("Tap for Audio Guide", "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಒತ್ತಿ")}
        </button>

        {/* Step viewer */}
        <div className="mt-5 rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-7">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t("Step", "ಹಂತ")} {step + 1} / {total}
            </span>
            <span className="text-xs text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-gradient-emergency transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-6 flex gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-emergency font-display text-2xl text-primary-foreground shadow-emergency">
              {step + 1}
            </div>
            <p className="text-xl leading-relaxed sm:text-2xl">
              {lang === "kn" ? emergency.steps[step].kn : emergency.steps[step].en}
            </p>
          </div>

          <div className="mt-7 flex items-center justify-between gap-3">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-5 py-3 font-semibold disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> {t("Back", "ಹಿಂದೆ")}
            </button>
            {step < total - 1 ? (
              <button
                onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground shadow-emergency"
              >
                {t("Next step", "ಮುಂದಿನ ಹಂತ")} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to="/hospitals"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-success px-5 py-3 font-bold text-success-foreground"
              >
                {t("Find hospital", "ಆಸ್ಪತ್ರೆ ಹುಡುಕಿ")} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Do's & Don'ts */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-success/30 bg-success/5 p-5">
            <div className="mb-3 flex items-center gap-2 font-display text-success">
              <Check className="h-5 w-5" /> {t("Do's", "ಮಾಡಬೇಕಾದದ್ದು")}
            </div>
            <ul className="space-y-2 text-sm">
              {emergency.dos.map((d, i) => (
                <li key={i} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{lang === "kn" ? d.kn : d.en}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5">
            <div className="mb-3 flex items-center gap-2 font-display text-primary">
              <X className="h-5 w-5" /> {t("Don'ts", "ಮಾಡಬಾರದ್ದು")}
            </div>
            <ul className="space-y-2 text-sm">
              {emergency.donts.map((d, i) => (
                <li key={i} className="flex gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{lang === "kn" ? d.kn : d.en}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
