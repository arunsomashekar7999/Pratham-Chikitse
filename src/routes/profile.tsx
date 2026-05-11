import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { db } from "@/lib/firebase";
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  deleteDoc,
  serverTimestamp
} from "firebase/firestore";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import { auth } from "@/lib/firebase";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, loading } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [history, setHistory] = useState<{ id: string; emergency_title: string; emergency_slug: string; viewed_at: any }[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;

    // Fetch Profile
    const profileRef = doc(db, "profiles", user.uid);
    getDoc(profileRef).then((snap) => {
      if (snap.exists()) {
        const profile = snap.data();
        setFullName(profile.full_name ?? "");
        setContact(profile.emergency_contact ?? "");
        if (profile.preferred_language === "kn" || profile.preferred_language === "en") {
          setLang(profile.preferred_language as "kn" | "en");
        }
      }
    }).catch(err => handleFirestoreError(err, OperationType.GET, `profiles/${user.uid}`));

    // Fetch History
    const historyRef = collection(db, "history");
    const q = query(
      historyRef,
      where("userId", "==", user.uid),
      orderBy("viewed_at", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));
      setHistory(items);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "history"));

    return () => unsubscribe();
  }, [user, setLang]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "profiles", user.uid), {
        full_name: fullName,
        emergency_contact: contact,
        preferred_language: lang,
        updatedAt: serverTimestamp(),
      });
      toast.success(t("Saved", "ಉಳಿಸಲಾಗಿದೆ"));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `profiles/${user.uid}`);
    } finally {
      setSaving(false);
    }
  };

  const removeHistoryItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, "history", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `history/${id}`);
    }
  };

  if (loading || !user)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-soft">
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <h1 className="font-display text-3xl">{t("Your Profile", "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್")}</h1>
        <p className="text-muted-foreground">{user.email}</p>

        <div className="mt-6 space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-card">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              {t("Full name", "ಪೂರ್ಣ ಹೆಸರು")}
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              {t("Emergency contact phone", "ತುರ್ತು ಸಂಪರ್ಕ ಫೋನ್")}
            </label>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+91…"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              {t("Preferred language", "ಆದ್ಯತೆಯ ಭಾಷೆ")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["en", "kn"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-xl border-2 px-4 py-2.5 font-bold ${
                    lang === l ? "border-primary bg-primary/10 text-primary" : "border-border bg-background"
                  }`}
                >
                  {l === "en" ? "English" : "ಕನ್ನಡ"}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground shadow-emergency disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {t("Save", "ಉಳಿಸಿ")}
          </button>
        </div>

        <h2 className="mt-8 mb-3 font-display text-xl">
          {t("Recently viewed", "ಇತ್ತೀಚೆಗೆ ನೋಡಿದವು")}
        </h2>
        {history.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-6 text-center text-sm text-muted-foreground">
            {t("No history yet.", "ಇನ್ನೂ ಇತಿಹಾಸ ಇಲ್ಲ.")}
          </div>
        ) : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li
                key={h.id}
                className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
              >
                <div>
                  <div className="font-semibold">{h.emergency_title}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(h.viewed_at).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => removeHistoryItem(h.id)}
                  aria-label="Delete"
                  className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-primary"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
