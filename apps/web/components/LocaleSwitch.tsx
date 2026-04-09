"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";

export function LocaleSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale() {
    const nextLocale = locale === "ar" ? "en" : "ar";
    const nextPath = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${nextLocale}`);
    router.push(nextPath || `/${nextLocale}`);
  }

  return (
    <button
      onClick={switchLocale}
      type="button"
      data-testid="locale-switch"
      aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className="rounded-full border border-[#d9d9de] bg-white px-3 py-1 text-[11px] font-semibold text-[#4b4b52] transition-colors hover:border-[#bfc0c6] hover:bg-[#f7f7f8]"
    >
      {locale === "ar" ? "EN" : "عربي"}
    </button>
  );
}
