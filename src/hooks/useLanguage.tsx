import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "kn";
type LangCtx = { lang: Lang; setLang: (l: Lang) => void; t: (en: string, kn: string) => string };

const Ctx = createContext<LangCtx>({ lang: "en", setLang: () => {}, t: (en) => en });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("pc-lang")) as Lang | null;
    if (saved === "en" || saved === "kn") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("pc-lang", l);
  };

  return (
    <Ctx.Provider value={{ lang, setLang, t: (en, kn) => (lang === "kn" ? kn : en) }}>{children}</Ctx.Provider>
  );
}

export const useLanguage = () => useContext(Ctx);
