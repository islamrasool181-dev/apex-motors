"use client";

import { useState } from "react";
import { Car } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CarDetailClient({ car }: { car: Car }) {
  const images = car.images && car.images.length > 0 ? car.images : [];
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="space-y-4">
      {/* Main Image Showcase */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-surface">
        {images.length > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[activeIdx]}
            alt={`${car.title} — Photo ${activeIdx + 1}`}
            className="h-full w-full object-cover transition duration-500"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-zinc-600">
            No Images Available
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              onClick={() => setActiveIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white backdrop-blur-md transition hover:bg-black/80"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setActiveIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white backdrop-blur-md transition hover:bg-black/80"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-4 right-4 rounded-md bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
              {activeIdx + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div>
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            {car.title}: showing photo {activeIdx + 1} of {images.length}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIdx(idx)}
                aria-current={activeIdx === idx ? "true" : undefined}
                className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border transition ${
                  activeIdx === idx ? "border-accent ring-2 ring-accent/30" : "border-white/10 opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`${car.title} — Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
