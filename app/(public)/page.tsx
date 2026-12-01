import type { Metadata } from "next";
import Link from "next/link";
import { supabase, hasSupabaseConfig } from "@/lib/supabase";
import { DEMO_CARS } from "@/lib/demo-cars";
import type { Car } from "@/lib/types";
import CarCard from "@/components/CarCard";
import HowItWorks from "@/components/HowItWorks";
import CtaBanner from "@/components/CtaBanner";
import { ArrowRight, ShieldCheck, FileCheck, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Apex Motors — Premium Car Showroom",
};

async function fetchAllCars(): Promise<Car[]> {
  let cars: Car[] | null = null;

  if (hasSupabaseConfig()) {
    const { data, error } = await supabase.from("cars").select("*");
    if (error) {
      console.warn("Failed to fetch cars, showing demo data:", error.message);
    }
    // `data` is null when the request failed (placeholder URL, network
    // error) — fall back to demo data. A successful empty table returns
    // [] and we keep that as the real "no cars" state.
    cars = data;
  } else {
    cars = null;
  }

  return cars ?? DEMO_CARS;
}

export default async function HomePage() {
  const allCars = await fetchAllCars();

  // Preferred showcase: flagged-as-featured cars first, newest fills the rest.
  const available = allCars.filter((c) => c.status === "available");
  const featured = [
    ...available.filter((c) => c.featured).slice(0, 4),
    ...available
      .filter((c) => !c.featured)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
  ].slice(0, 4);

  const soldCars = allCars
    .filter((c) => c.status === "sold")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 3);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]" />
          <div
            className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)`,
              backgroundSize: "64px 64px",
            }}
          />
        </div>

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-20 pt-24 text-center sm:px-6 lg:px-8 lg:pt-32">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-zinc-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {featured.length > 0 ? "Now accepting private viewings" : "Showroom open"}
          </div>

          <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Curated machines.
            <br />
            <span className="bg-gradient-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent">
              Zero compromise.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
            Every vehicle in our inventory is hand-selected, thoroughly
            inspected, and documented. Browse the collection or contact us
            directly for a private walkthrough.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/inventory"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_var(--accent-glow)] transition hover:brightness-110"
            >
              Browse Inventory
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className="border-y border-white/5 bg-surface/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            {
              icon: ShieldCheck,
              title: "150-Point Inspection",
              desc: "Every car is inspected by a certified mechanic before listing.",
            },
            {
              icon: FileCheck,
              title: "Full Service History",
              desc: "Transparent documentation and complete ownership records.",
            },
            {
              icon: Clock,
              title: "7-Day Money-Back",
              desc: "Complete your purchase with confidence and peace of mind.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 ring-1 ring-accent/20">
                <Icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED FLEET */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              The Fleet
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Featured Vehicles
            </h2>
          </div>
          <Link
            href="/inventory"
            className="hidden items-center gap-1.5 text-sm font-medium text-zinc-400 transition hover:text-white sm:flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-surface/30 py-24 text-center">
            <p className="font-display text-xl font-semibold text-zinc-300">
              New arrivals coming soon
            </p>
            <p className="mt-2 max-w-sm text-sm text-zinc-500">
              We&apos;re currently sourcing our next batch of premium vehicles. Join
              the waitlist or reach out to be notified the moment a new car
              lands.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              Get in touch <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.map((car, i) => (
              <CarCard key={car.id} car={car} priority={i < 2} />
            ))}
          </div>
        )}
      </section>

      {/* RECENTLY SOLD */}
      {soldCars.length > 0 && (
        <section className="border-y border-white/5 bg-surface/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Just Sold
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                  Recently Sold
                </h2>
                <p className="mt-2 text-sm text-zinc-500">
                  Proof of momentum — vehicles we&apos;ve placed in the right hands.
                </p>
              </div>
              <Link
                href="/inventory"
                className="hidden items-center gap-1.5 text-sm font-medium text-zinc-400 transition hover:text-white sm:flex"
              >
                Browse available <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {soldCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <HowItWorks />

      {/* CTA BANNER */}
      <CtaBanner />
    </div>
  );
}
