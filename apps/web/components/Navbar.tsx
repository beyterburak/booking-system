"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth-context";

import { LocaleSwitch } from "./LocaleSwitch";

export function Navbar() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const navT = useTranslations("nav");
  const authT = useTranslations("auth");
  const profileT = useTranslations("profilePage");
  const { user, loading, logout } = useAuth();
  const homeLabel = locale === "ar" ? "الرئيسية" : "Home";
  const profileLabel = locale === "ar" ? "الملف الشخصي" : "Profile";

  const primaryLinks = user
    ? [
        { href: `/${locale}`, label: homeLabel },
        { href: `/${locale}/profile`, label: profileLabel },
      ]
    : [
        { href: `/${locale}`, label: homeLabel },
        { href: `/${locale}/login`, label: authT("login") },
      ];

  function isActive(href: string) {
    return pathname === href;
  }

  function handleLogout() {
    logout();
    router.push(`/${locale}/login`);
  }

  return (
    <header className="bg-[#222222] px-4 py-3 text-[#bfbfbf] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1130px] flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] font-medium tracking-tight sm:text-[12px]">
          {navT("title")}
        </span>

        <div className="flex flex-wrap items-center justify-end gap-2 text-[11px] sm:text-[12px]">
          <LocaleSwitch />

          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={[
                "rounded-full px-3 py-1 transition-colors",
                isActive(link.href)
                  ? "bg-white/10 text-white"
                  : "text-[#d2d2d2] hover:bg-white/10 hover:text-white",
              ].join(" ")}
            >
              {link.label}
            </Link>
          ))}

          {!loading && !user ? (
            <Link
              href={`/${locale}/login?mode=register`}
              className="rounded-full bg-white px-3 py-1 font-medium text-[#222222] transition-colors hover:bg-[#ededed]"
            >
              {authT("register")}
            </Link>
          ) : null}

          {!loading && user ? (
            <button
              onClick={handleLogout}
              type="button"
              className="rounded-full px-3 py-1 text-[#f2b4b4] transition-colors hover:bg-white/10 hover:text-[#ffd3d3]"
            >
              {profileT("logout")}
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
