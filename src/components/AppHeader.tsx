import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Heart, LogOut, Globe, Menu, X } from "lucide-react";
import { useState } from "react";

export function AppHeader() {
  const { user, signOut } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emergency shadow-emergency">
            <Heart className="h-5 w-5 text-primary-foreground" fill="currentColor" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg">Pratham-Chikitse</div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              {t("First Aid Guide", "ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ")}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <Link
            to="/"
            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
            activeOptions={{ exact: true }}
            activeProps={{ className: "bg-secondary text-primary" }}
          >
            {t("Emergencies", "ತುರ್ತುಗಳು")}
          </Link>
          <Link
            to="/hospitals"
            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
            activeProps={{ className: "bg-secondary text-primary" }}
          >
            {t("Hospitals", "ಆಸ್ಪತ್ರೆಗಳು")}
          </Link>
          {user && (
            <Link
              to="/profile"
              className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {t("Profile", "ಪ್ರೊಫೈಲ್")}
            </Link>
          )}
          <button
            onClick={() => setLang(lang === "en" ? "kn" : "en")}
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold"
          >
            <Globe className="h-4 w-4" />
            {lang === "en" ? "ಕನ್ನಡ" : "EN"}
          </button>
          {user ? (
            <button
              onClick={async () => {
                await signOut();
                navigate({ to: "/auth" });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-2 text-sm font-semibold hover:bg-accent"
            >
              <LogOut className="h-4 w-4" /> {t("Sign out", "ಹೊರ ಹೋಗಿ")}
            </button>
          ) : (
            <Link
              to="/auth"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-emergency"
            >
              {t("Sign in", "ಸೈನ್ ಇನ್")}
            </Link>
          )}
        </nav>

        <button
          className="md:hidden rounded-lg border border-border p-2"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-surface px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-secondary">
              {t("Emergencies", "ತುರ್ತುಗಳು")}
            </Link>
            <Link to="/hospitals" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-secondary">
              {t("Hospitals", "ಆಸ್ಪತ್ರೆಗಳು")}
            </Link>
            {user && (
              <Link to="/profile" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-secondary">
                {t("Profile", "ಪ್ರೊಫೈಲ್")}
              </Link>
            )}
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => setLang(lang === "en" ? "kn" : "en")}
                className="flex-1 rounded-lg border border-border px-3 py-2.5 font-semibold"
              >
                {lang === "en" ? "ಕನ್ನಡ" : "English"}
              </button>
              {user ? (
                <button
                  onClick={async () => {
                    await signOut();
                    setOpen(false);
                    navigate({ to: "/auth" });
                  }}
                  className="flex-1 rounded-lg bg-secondary px-3 py-2.5 font-semibold"
                >
                  {t("Sign out", "ಹೊರ ಹೋಗಿ")}
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-primary px-3 py-2.5 text-center font-bold text-primary-foreground"
                >
                  {t("Sign in", "ಸೈನ್ ಇನ್")}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
