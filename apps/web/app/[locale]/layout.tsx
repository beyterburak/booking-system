import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { locales } from "@/i18n";
import { Navbar } from "@/components/Navbar";

import { Providers } from "../providers";

export const metadata: Metadata = {
  title: "Al-Mustashar | المستشار",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!locales.includes(locale as (typeof locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Providers>
        <div lang={locale} dir="ltr" className="min-h-full">
          <Navbar />
          {children}
        </div>
      </Providers>
    </NextIntlClientProvider>
  );
}
