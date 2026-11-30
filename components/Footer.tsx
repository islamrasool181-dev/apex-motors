import Link from "next/link";
import { Car, Mail, MapPin, Phone } from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";
import { SHOWROOM, phoneHref, emailHref } from "@/lib/contact";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#050507]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent">
                <Car className="h-5 w-5 text-white" strokeWidth={2.2} />
              </div>
              <span className="font-display text-lg font-bold">
                APEX <span className="text-accent">MOTORS</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-500">
              A curated collection of inspected, certified vehicles. Every car
              in our inventory is personally sourced, documented, and ready for
              the road.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-zinc-400 transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/inventory"
                  className="text-zinc-400 transition hover:text-white"
                >
                  Inventory
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-zinc-400 transition hover:text-white"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
              Contact
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-zinc-600" />
                <a href={phoneHref()} className="transition hover:text-white">
                  {SHOWROOM.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-zinc-600" />
                <a href={emailHref()} className="transition hover:text-white">
                  {SHOWROOM.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <a
                  href={buildWhatsAppLink("Hi Apex Motors, I have a question about your inventory.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-[#25D366]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-zinc-600" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-zinc-600" />
                <span>{SHOWROOM.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-zinc-600 sm:flex-row">
          <p>© {new Date().getFullYear()} Apex Motors. All rights reserved.</p>
          <p>Built for serious car enthusiasts.</p>
        </div>
      </div>
    </footer>
  );
}
