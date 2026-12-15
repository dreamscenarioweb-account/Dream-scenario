// Helpers for contact and social links, so a missing link is hidden instead of
// showing an icon that goes nowhere.

/**
 * Turns what an admin typed into a working web address, or "" when it isn't one.
 * "www.tiktok.com/@name" and "tiktok.com/@name" get "https://" added;
 * empty values and "#" placeholders give "".
 */
export const socialHref = (url?: string): string => {
  const value = (url || "").trim();
  if (/^https?:\/\/[^\s.]+\.\S+$/i.test(value)) return value;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(value)) return `https://${value}`;
  return "";
};

/** Phone number in international form without "+" or spaces, e.g. "070 401 5150" -> "94704015150" (Sri Lanka). */
export const phoneDigits = (phone?: string): string => {
  // Use only the first number ("070 ... / 077 ..."), drop any extension and a "(0)" trunk digit.
  const first = (phone || "").split(/[/,;]|ext|\bx\b/i)[0].replace(/\(0\)/g, "");
  let digits = first.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `94${digits.slice(1)}`;
  else if (digits.length === 9) digits = `94${digits}`;
  return digits.length >= 10 && digits.length <= 15 ? digits : "";
};

/** True for a Sri Lankan mobile number (the only kind that can have WhatsApp here). */
const isSriLankanMobile = (digits: string) => /^947\d{8}$/.test(digits);

/** "tel:" link that opens the phone app, or "" when there is no usable number. */
export const telHref = (phone?: string): string => {
  const digits = phoneDigits(phone);
  return digits ? `tel:+${digits}` : "";
};

/** WhatsApp chat link for the number, or "" when there is no usable number. */
export const whatsappHref = (phone?: string): string => {
  const digits = phoneDigits(phone);
  // Sri Lankan landlines can't use WhatsApp; numbers from other countries are allowed.
  if (!digits || (digits.startsWith("94") && !isSriLankanMobile(digits))) return "";
  return `https://wa.me/${digits}`;
};

/** "mailto:" link, or "" when the value isn't an email address. */
export const mailtoHref = (email?: string): string =>
  email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? `mailto:${email.trim()}` : "";
