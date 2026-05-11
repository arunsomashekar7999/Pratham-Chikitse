// Browser Text-to-Speech utility
export function speak(text: string, lang: "en" | "kn") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === "kn" ? "kn-IN" : "en-IN";
  utter.rate = 0.95;
  utter.pitch = 1;

  // Try matching voice
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(utter.lang.toLowerCase()));
  if (match) utter.voice = match;

  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
