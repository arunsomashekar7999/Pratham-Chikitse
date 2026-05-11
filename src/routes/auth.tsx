import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { auth, db } from "@/lib/firebase";
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile 
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({
    meta: [
      { title: "Sign in — Pratham-Chikitse" },
      { name: "description", content: "Sign in to save your profile and history." },
    ],
  }),
});

function AuthPage() {
  const { t } = useLanguage();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/" });
  }, [user, loading, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        // Sign Up
        const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);
        
        // Update Firebase Auth profile
        if (name) {
          await updateProfile(newUser, { displayName: name });
        }

        // Create Firestore profile document
        await setDoc(doc(db, "profiles", newUser.uid), {
          full_name: name,
          preferred_language: "kn", // Default to Kannada or detect lang
          updatedAt: serverTimestamp(),
        });

        toast.success(t("Account created!", "ಖಾತೆ ರಚಿಸಲಾಗಿದೆ!"));
      } else {
        // Sign In
        await signInWithEmailAndPassword(auth, email, password);
        toast.success(t("Welcome back", "ಸ್ವಾಗತ"));
      }
      navigate({ to: "/" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message ?? "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const onGoogleSignIn = async () => {
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success(t("Welcome back", "ಸ್ವಾಗತ"));
      navigate({ to: "/" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message ?? "Google sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-soft px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-emergency shadow-emergency">
            <Heart className="h-6 w-6 text-primary-foreground" fill="currentColor" />
          </div>
          <div>
            <div className="font-display text-2xl">Pratham-Chikitse</div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ
            </div>
          </div>
        </Link>

        <div className="rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
            <button
              onClick={() => setMode("signin")}
              className={`rounded-lg py-2 text-sm font-bold transition-colors ${
                mode === "signin" ? "bg-surface text-primary shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("Sign in", "ಸೈನ್ ಇನ್")}
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`rounded-lg py-2 text-sm font-bold transition-colors ${
                mode === "signup" ? "bg-surface text-primary shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("Sign up", "ಸೈನ್ ಅಪ್")}
            </button>
          </div>

          <h1 className="font-display text-2xl text-center">
            {mode === "signin" ? t("Welcome back", "ಮತ್ತೆ ಸ್ವಾಗತ") : t("Create account", "ಖಾತೆ ರಚಿಸಿ")}
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {t(
              "Save your profile and emergency contacts safely.",
              "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಮತ್ತು ತುರ್ತು ಸಂಪರ್ಕಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಿ.",
            )}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  {t("Full Name", "ಪೂರ್ಣ ಹೆಸರು")}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder={t("John Doe", "ಜಾನ್ ಡೋ")}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                {t("Email", "ಇಮೇಲ್")}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="email@example.com"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                {t("Password", "ಪಾಸ್‌ವರ್ಡ್")}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-4 font-bold text-primary-foreground shadow-emergency disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin"
                ? t("Sign in", "ಸೈನ್ ಇನ್")
                : t("Create account", "ಖಾತೆ ರಚಿಸಿ")}
            </button>
          </form>

          <div className="relative my-8 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <span className="relative bg-surface px-4 text-xs font-medium uppercase text-muted-foreground">
              {t("or", "ಅಥವಾ")}
            </span>
          </div>

          <button
            onClick={onGoogleSignIn}
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-background py-4 font-bold transition-all hover:bg-secondary hover:shadow-md disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            {t("Sign in with Google", "Google ಮೂಲಕ ಸೈನ್ ಇನ್")}
          </button>

          <Link to="/" className="mt-8 block text-center text-sm text-muted-foreground hover:text-foreground">
            {t("Continue without account →", "ಖಾತೆ ಇಲ್ಲದೆ ಮುಂದುವರಿಯಿರಿ →")}
          </Link>
        </div>
      </div>
    </div>
  );
}
