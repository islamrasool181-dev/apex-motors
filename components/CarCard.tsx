import Link from "next/link";
import { Car, Gauge, Fuel, Cpu, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice, formatMileage } from "@/lib/format";
import type { Car as CarType } from "@/lib/types";

export default function CarCard({ car, priority = false }: { car: CarType; priority?: boolean }) {
  const sold = car.status === "sold";
  const reserved = car.status === "reserved";

  return (
    <Link
      href={`/cars/${car.id}`}
      className={cn(
        "card-hover group relative flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-surface transition duration-300",
        "hover:border-white/15 hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)]"
      )}
    >
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        {car.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={car.images[0]}
            alt={car.title}
            loading={priority ? "eager" : "lazy"}
            className="car-image h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
            <Car className="h-14 w-14 text-zinc-700" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />

        <div className="absolute left-4 top-4 flex items-center gap-2">
          {sold ? (
            <div className="rounded-md bg-zinc-900/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-zinc-400 ring-1 ring-white/10">
              Sold
            </div>
          ) : reserved ? (
            <div className="rounded-md bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 ring-1 ring-amber-500/30">
              Reserved
            </div>
          ) : (
            <div className="rounded-md bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400 ring-1 ring-emerald-500/30">
              Available
            </div>
          )}
          {car.featured && !sold && (
            <div className="rounded-md bg-accent/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent ring-1 ring-accent/30">
              ★ Featured
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
          <span>{car.make}</span>
          <span>·</span>
          <span>{car.year}</span>
        </div>
        <h3 className="mt-1.5 font-display text-lg font-semibold tracking-tight text-white">
          {car.model}
          {car.color ? <span className="text-zinc-500"> · {car.color}</span> : null}
        </h3>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-zinc-600" />
            {formatMileage(car.mileage)}
          </span>
          <span className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 text-zinc-600" />
            {car.fuel}
          </span>
          <span className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-zinc-600" />
            {car.transmission}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-600">
              {sold ? "Last price" : "Asking price"}
            </p>
            <p
              className={cn(
                "font-display text-2xl font-bold tracking-tight",
                sold ? "text-zinc-500 line-through" : "text-white"
              )}
            >
              {formatPrice(car.price)}
            </p>
          </div>
          {!sold && (
            <span className="flex items-center gap-1 text-sm font-medium text-accent opacity-0 transition duration-300 group-hover:opacity-100">
              View <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
