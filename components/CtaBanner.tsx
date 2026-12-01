import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { SHOWROOM, phoneHref } from "@/lib/contact";

export default function CtaBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-surface via-surface-2 to-background p-8 sm:p-14">
        <div
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-[100px]"
          aria-hidden
        />

        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Can&apos;t find the exact car you&apos;re after?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Tell us the make, model, and spec you want. Our sourcing team
              works a private network worldwide and will bring it to you — or
              sell you your car through our consignment program.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_var(--accent-glow)] transition hover:brightness-110"
            >
              Request a sourcing search
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <a
              href={phoneHref()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10"
            >
              <PhoneCall className="h-4 w-4" />
              {SHOWROOM.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
