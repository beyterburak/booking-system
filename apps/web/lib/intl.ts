import { arSA, enUS } from "date-fns/locale";

export function isArabicLocale(locale: string) {
  return locale === "ar";
}

export function getDateLocale(locale: string) {
  return isArabicLocale(locale) ? arSA : enUS;
}

export function formatSlotLabel(timeSlot: string) {
  const [hours, minutes] = timeSlot.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const twelveHour = hours % 12 || 12;

  return `${String(twelveHour).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0",
  )} ${period}`;
}
