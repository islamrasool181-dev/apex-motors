import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabase, hasSupabaseConfig } from "@/lib/supabase";
import { getDemoCarById } from "@/lib/demo-cars";
import { formatPrice, formatMileage } from "@/lib/format";
import { buildCarInquiryMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import { Gauge, CheckCircle, Shield, ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import CarDetailClient from "./CarDetailClient";
import CarInquiryForm from "./CarInquiryForm";

async function resolveCar(id: string) {
  if (hasSupabaseConfig()) {
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .eq("id", id)
      .single();
    // A failed fetch (placeholder URL, network error) returns null data —
    // fall back to demo data so demo inventory cards stay clickable. A
    // genuine "row not found" on a working Supabase returns no error and we
    // let that 404.
    if (data) return data;
    if (error) console.warn("Supabase car fetch failed, using demo data:", error.message);
  }
  return getDemoCarById(id);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const car = await resolveCar(id);
  if (!car) return { title: "Car Not Found — Apex Motors" };
  return {
    title: `${car.year} ${car.title} — Apex Motors`,
    description: `Inspect and inquire about this ${car.year} ${car.make} ${car.model} at Apex Motors.`,
  };
}

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const car = await resolveCar(id);

  if (!car) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link
        href="/inventory"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to inventory
      </Link>

      <div className="grid gap-12 lg:grid-cols-3">
        {/* Left 2 Cols: Images & Details */}
        <div className="lg:col-span-2 space-y-8">
          <CarDetailClient car={car} />

          {/* Specifications Card */}
          <div className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold tracking-tight text-white">Vehicle Specifications</h2>
            <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Make</p>
                <p className="mt-1 font-medium text-white">{car.make}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Model</p>
                <p className="mt-1 font-medium text-white">{car.model}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Year</p>
                <p className="mt-1 font-medium text-white">{car.year}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Mileage</p>
                <p className="mt-1 font-medium text-white">{formatMileage(car.mileage)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Fuel Type</p>
                <p className="mt-1 font-medium text-white">{car.fuel}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Transmission</p>
                <p className="mt-1 font-medium text-white">{car.transmission}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Exterior Color</p>
                <p className="mt-1 font-medium text-white">{car.color}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">VIN</p>
                <p className="mt-1 font-mono text-xs text-zinc-300">{car.vin || "Confidential"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">Condition</p>
                <p className="mt-1 font-medium text-emerald-400 capitalize">Certified 150-Point</p>
              </div>
            </div>
          </div>

          {/* Description */}
          {car.description && (
            <div className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold tracking-tight text-white">Seller Description</h2>
              <p className="mt-4 leading-relaxed text-zinc-300 whitespace-pre-line">{car.description}</p>
            </div>
          )}

          {/* Features */}
          {car.features && car.features.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold tracking-tight text-white">Equipment & Features</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {car.features.map((feature: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-3 rounded-xl border border-white/5 bg-surface-2 px-4 py-3">
                    <CheckCircle className="h-4 w-4 text-accent shrink-0" />
                    <span className="text-sm font-medium text-zinc-200">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Price & Inquiry Sidebar */}
        <div>
          <div className="sticky top-24 rounded-2xl border border-white/10 bg-surface p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                {car.status === "sold" ? "Sold Price" : "Asking Price"}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                  car.status === "available"
                    ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                    : car.status === "reserved"
                    ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {car.status}
              </span>
            </div>

            <div className="mt-3">
              <p className={`font-display text-4xl font-bold tracking-tight ${car.status === "sold" ? "text-zinc-500 line-through" : "text-white"}`}>
                {formatPrice(car.price)}
              </p>
            </div>

            <div className="mt-6 border-t border-white/5 pt-6 space-y-4">
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Shield className="h-4 w-4 text-accent shrink-0" />
                <span>Verified Clean Title & History</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Gauge className="h-4 w-4 text-accent shrink-0" />
                <span>{formatMileage(car.mileage)} Verified Odometer</span>
              </div>
            </div>

            {car.status === "sold" ? (
              /* Sold vehicles are not contactable as available stock —
                 show a notice and steer to the live inventory instead. */
              <div className="mt-8 rounded-xl border border-white/10 bg-surface-2 p-5">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-4 w-4 text-zinc-500 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-zinc-300">
                      This vehicle has been sold.
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                      We regularly add comparable vehicles. Browse the live
                      collection or tell us what you&apos;re looking for and we&apos;ll
                      source it for you.
                    </p>
                    <div className="mt-4 flex flex-col gap-2">
                      <Link
                        href="/inventory"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                      >
                        Browse available vehicles
                      </Link>
                      <Link
                        href="/contact"
                        className="inline-flex items-center justify-center rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-white/5"
                      >
                        Request a similar car
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* WhatsApp Fast Track */}
                <a
                  href={buildWhatsAppLink(
                    buildCarInquiryMessage(car.year, car.title, car.make, car.model)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,211,102,0.3)] transition hover:brightness-110"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Quick Question? WhatsApp Us
                </a>

                {/* Inquiry Form */}
                <div className="mt-8 border-t border-white/5 pt-6">
                  <h3 className="font-display text-lg font-semibold text-white">
                    {car.status === "reserved" ? "Reserved — Join the Waitlist" : "Inquire About This Car"}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    {car.status === "reserved"
                      ? "This vehicle is under contract. Leave your details and we'll contact you if the deal changes."
                      : "Send a message directly to our showroom team."}
                  </p>
                  <CarInquiryForm carId={car.id} carTitle={`${car.year} ${car.title}`} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
