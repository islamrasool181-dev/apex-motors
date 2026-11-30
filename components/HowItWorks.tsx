import { Compass, ShieldCheck, FileCheck, KeyRound } from "lucide-react";

const STEPS = [
  {
    icon: Compass,
    step: "01",
    title: "Sourcing",
    desc: "We hunt down rare and premium machines through private networks, auctions, and direct dealer relationships.",
  },
  {
    icon: ShieldCheck,
    step: "02",
    title: "Inspection",
    desc: "Every vehicle passes a certified 150-point mechanical and cosmetic inspection before it earns a listing.",
  },
  {
    icon: FileCheck,
    step: "03",
    title: "Documentation",
    desc: "Full service history, title verification, and condition reports are compiled so you never guess.",
  },
  {
    icon: KeyRound,
    step: "04",
    title: "Delivery",
    desc: "Private viewings, transparent pricing, and white-glove delivery to your door.",
  },
];

export default function HowItWorks() {
  return (
    <section className="border-y border-white/5 bg-surface/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            How it works
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            From our garage to your driveway
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            A disciplined, four-stage process behind every vehicle we list. No
            surprises, no fine print.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, step, title, desc }) => (
            <div
              key={step}
              className="rounded-2xl border border-white/5 bg-surface p-6 transition hover:border-accent/30"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 ring-1 ring-accent/20">
                  <Icon className="h-5 w-5 text-accent" />
                </div>
                <span className="font-display text-2xl font-bold text-zinc-700">
                  {step}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
