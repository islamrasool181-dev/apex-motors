import type { Metadata } from "next";
import { supabase, hasSupabaseConfig } from "@/lib/supabase";
import { DEMO_CARS } from "@/lib/demo-cars";
import type { Car } from "@/lib/types";
import InventoryClient from "./InventoryClient";

export const metadata: Metadata = {
  title: "Inventory — Apex Motors",
  description: "Browse all available vehicles at Apex Motors showroom.",
};

export default async function InventoryPage() {
  let cars: Car[];

  if (hasSupabaseConfig()) {
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase inventory fetch failed, showing demo data:", error.message);
    }
    // `data` is null when the request failed (bad/placeholder URL, network
    // error) — fall back to demo data. A successful empty table returns [],
    // which we keep as the real "no cars" state.
    cars = data ?? DEMO_CARS;
  } else {
    // Supabase is not configured yet — show demo data so the page renders
    // real content and stays testable.
    cars = DEMO_CARS;
  }

  const allMakes = Array.from(new Set(cars.map((c) => c.make))).sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Inventory
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
          The Collection
        </h1>
        <p className="mt-3 max-w-xl text-zinc-400">
          Every vehicle below is personally inspected and certified. Filter by
          your criteria or reach out for a vehicle we don&apos;t yet carry.
        </p>
      </div>
      <InventoryClient cars={cars} allMakes={allMakes} />
    </div>
  );
}
