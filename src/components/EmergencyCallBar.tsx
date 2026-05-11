import { Phone } from "lucide-react";

export function EmergencyCallBar() {
  return (
    <a
      href="tel:108"
      className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-emergency px-5 py-4 text-primary-foreground shadow-emergency transition-transform active:scale-[0.98]"
    >
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest opacity-90">
          Emergency Ambulance
        </div>
        <div className="font-display text-3xl leading-none">Call 108</div>
      </div>
      <div className="grid h-14 w-14 place-items-center rounded-full bg-white/20 pulse-ring">
        <Phone className="h-7 w-7" fill="currentColor" />
      </div>
    </a>
  );
}
