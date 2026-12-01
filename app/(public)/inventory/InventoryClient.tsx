"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import type { Car } from "@/lib/types";
import CarCard from "@/components/CarCard";

export default function InventoryClient({
  cars,
  allMakes,
}: {
  cars: Car[];
  allMakes: string[];
}) {
  const [search, setSearch] = useState("");
  const [selectedMake, setSelectedMake] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedFuel, setSelectedFuel] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc" | "mileage">("newest");

  const filtered = useMemo(() => {
    let result = [...cars];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.make.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q) ||
          c.color.toLowerCase().includes(q)
      );
    }

    if (selectedMake !== "all") {
      result = result.filter((c) => c.make === selectedMake);
    }

    if (selectedStatus !== "all") {
      result = result.filter((c) => c.status === selectedStatus);
    }

    if (selectedFuel !== "all") {
      result = result.filter((c) => c.fuel === selectedFuel);
    }

    result.sort((a, b) => {
      if (sortBy === "newest") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "mileage") return a.mileage - b.mileage;
      return 0;
    });

    return result;
  }, [cars, search, selectedMake, selectedStatus, selectedFuel, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setSelectedMake("all");
    setSelectedStatus("all");
    setSelectedFuel("all");
    setSortBy("newest");
  };

  const hasActiveFilters =
    search || selectedMake !== "all" || selectedStatus !== "all" || selectedFuel !== "all";

  return (
    <div>
      {/* Filter Toolbar */}
      <div className="mb-8 rounded-2xl border border-white/10 bg-surface p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {/* Search */}
          <div className="relative md:col-span-3 lg:col-span-2">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search make, model, color..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-surface-2 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-accent focus:outline-none"
            />
          </div>

          {/* Make */}
          <div>
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-surface-2 py-2.5 px-3 text-sm text-white focus:border-accent focus:outline-none"
            >
              <option value="all">All Makes</option>
              {allMakes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-surface-2 py-2.5 px-3 text-sm text-white focus:border-accent focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>
          </div>

          {/* Fuel */}
          <div>
            <select
              value={selectedFuel}
              onChange={(e) => setSelectedFuel(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-surface-2 py-2.5 px-3 text-sm text-white focus:border-accent focus:outline-none"
            >
              <option value="all">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "price-asc" | "price-desc" | "mileage")}
              className="w-full rounded-xl border border-white/10 bg-surface-2 py-2.5 px-3 text-sm text-white focus:border-accent focus:outline-none"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="mileage">Lowest Mileage</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4 text-xs text-zinc-400">
            <span>Showing {filtered.length} matching vehicles</span>
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {cars.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-surface/30 py-24 text-center">
          <p className="font-display text-lg font-semibold text-white">No vehicles yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Our collection is being refreshed. Please check back soon or{" "}
            <Link
              href="/contact"
              className="font-medium text-accent hover:underline"
            >
              contact us
            </Link>{" "}
            to be notified the moment a new car lands.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-surface/30 py-24 text-center">
          <p className="font-display text-lg font-semibold text-white">No cars match your criteria</p>
          <p className="mt-1 text-sm text-zinc-500">Try adjusting your filters or search terms.</p>
          <button
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}
