import type { Metadata } from "next";
import GeneralInquiryForm from "./GeneralInquiryForm";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { SHOWROOM, phoneHref, emailHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact & Sell — Apex Motors",
  description: "Get in touch with Apex Motors or inquire about selling your car to us.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Get in touch
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Contact & Private Consignment
        </h1>
        <p className="mt-4 text-zinc-400">
          Whether you want to buy, schedule a viewing, or sell your vehicle, our
          team is ready to assist you.
        </p>
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-3">
        {/* Contact Info Sidebar */}
        <div className="space-y-6 rounded-2xl border border-white/10 bg-surface p-8">
          <h3 className="font-display text-xl font-bold text-white">Showroom Details</h3>

          <ul className="space-y-6 text-sm text-zinc-300">
            <li className="flex items-start gap-3.5">
              <Phone className="mt-0.5 h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="font-medium text-white">Phone Support</p>
                <a href={phoneHref()} className="mt-0.5 block text-zinc-400 hover:text-white transition">
                  {SHOWROOM.phoneDisplay}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <Mail className="mt-0.5 h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="font-medium text-white">Email</p>
                <a href={emailHref()} className="mt-0.5 block text-zinc-400 hover:text-white transition">
                  {SHOWROOM.email}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="font-medium text-white">Showroom Location</p>
                <p className="mt-0.5 text-zinc-400">{SHOWROOM.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <Clock className="mt-0.5 h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="font-medium text-white">Hours</p>
                <p className="mt-0.5 text-zinc-400 whitespace-pre-line">{SHOWROOM.hours}</p>
              </div>
            </li>
          </ul>

          <a
            href={buildWhatsAppLink("Hi Apex Motors, I'd like to talk about a vehicle.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,211,102,0.3)] transition hover:brightness-110"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Chat with us on WhatsApp
          </a>
        </div>

        {/* General Inquiry Form */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-surface p-8 sm:p-10">
          <h3 className="font-display text-xl font-bold text-white">Send Us a Message</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Fill out the form below and we will respond within 2 hours.
          </p>
          <GeneralInquiryForm />
        </div>
      </div>
    </div>
  );
}
