/**
 * WhatsApp integration helpers.
 *
 * The showroom's WhatsApp number is configurable:
 *   - Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local (digits only,
 *     international format, e.g. "15550123456" for +1 555 012 3456).
 *   - If unset, falls back to DEFAULT_WHATSAPP_NUMBER below.
 */

const DEFAULT_WHATSAPP_NUMBER = "15550123456"; // +1 (555) 012-3456

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP_NUMBER;
  // wa.me requires digits only (no "+", spaces, or dashes).
  return raw.replace(/\D/g, "") || DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppLink(message: string): string {
  const number = getWhatsAppNumber();
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildCarInquiryMessage(year: number, title: string, make: string, model: string): string {
  return `Hi Apex Motors, I'm interested in the ${year} ${title} (${make} ${model}) listed on your site. Is it still available?`;
}
