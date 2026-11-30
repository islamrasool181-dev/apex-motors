import { getWhatsAppNumber } from "@/lib/whatsapp";

/**
 * Showroom contact constants.
 *
 * Single source of truth for the phone/email shown in the Footer, Contact
 * page and CTA banner, so every customer-facing surface links to the same
 * numbers. Override via env vars once real credentials exist.
 */
export const SHOWROOM = {
  name: "Apex Motors",
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? "+1 (555) 012-3456",
  phoneLink: process.env.NEXT_PUBLIC_PHONE_LINK ?? "tel:+15550123456",
  email: process.env.NEXT_PUBLIC_SHOWROOM_EMAIL ?? "sales@apexmotors.com",
  address: "123 Auto Lane, Your City",
  hours: "Mon–Sat: 9:00 AM – 7:00 PM",
  whatsappNumber: getWhatsAppNumber(),
};

export function phoneHref(): string {
  return SHOWROOM.phoneLink;
}

export function emailHref(): string {
  return `mailto:${SHOWROOM.email}`;
}
