"use client";

import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { getDateLocale } from "@/lib/intl";

interface Booking {
  id: string;
  date: string;
  timeSlot: string;
  duration: string;
  status: string;
  createdAt: string;
}

export default function ProfilePage() {
  const { user, loading, logout } = useAuth();
  const locale = useLocale();
  const t = useTranslations("profilePage");
  const router = useRouter();
  const dateLocale = getDateLocale(locale);
  const profileLabel = locale === "ar" ? "الملف الشخصي" : "Profile";

  useEffect(() => {
    if (!loading && !user) {
      router.push(`/${locale}/login`);
    }
  }, [loading, locale, router, user]);

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["my-bookings"],
    queryFn: async () => (await api.get("/bookings/my")).data,
    enabled: !!user,
  });

  if (loading || !user) {
    return (
      <main className="min-h-screen bg-[#222222]">
        <div className="mx-auto flex min-h-[720px] w-full max-w-[1130px] items-center justify-center px-3 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-4 lg:px-11 lg:pb-7 lg:pt-5">
          <section className="flex min-h-[680px] w-full items-center justify-center bg-white">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
          </section>
        </div>
      </main>
    );
  }

  const today = new Date().toISOString().split("T")[0];
  const safeBookings = bookings ?? [];
  const upcoming = safeBookings.filter((booking) => booking.date >= today);
  const past = safeBookings.filter((booking) => booking.date < today);

  return (
    <main className="min-h-screen bg-[#222222]">
      <div className="mx-auto w-full max-w-[1130px] px-3 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-4 lg:px-11 lg:pb-7 lg:pt-5">
        <section className="min-h-[680px] bg-white px-4 pb-6 pt-5 sm:px-6 sm:pb-8 sm:pt-6 lg:px-[34px] lg:pb-10 lg:pt-[30px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-7">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <HeaderIcon label="Ideas">
                <IdeasIcon />
              </HeaderIcon>
              <HeaderIcon label="Chat">
                <ChatIcon />
              </HeaderIcon>
              <HeaderIcon label="Notifications">
                <BellIcon />
              </HeaderIcon>
            </div>

            <h1 className="text-[24px] font-bold tracking-tight text-[#202020] sm:text-[28px] lg:text-[32px]">
              {profileLabel}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[276px_minmax(0,1fr)]">
            <aside className="space-y-4">
              <div className="rounded-[14px] bg-[#f5f5f7] p-4 sm:p-5">
                <div className="rounded-[14px] border border-[#e4e4e7] bg-white px-5 py-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#d8bfe8] text-2xl font-semibold text-[#51356a]">
                      {(user.name?.[0] ?? user.email[0]).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-lg font-semibold text-[#202020]">
                        {user.name || "-"}
                      </p>
                      <p className="truncate text-sm text-[#666670]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {[
                      { label: t("total"), value: safeBookings.length },
                      { label: t("upcoming"), value: upcoming.length },
                      { label: t("past"), value: past.length },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        className="rounded-[12px] bg-[#f5f5f7] px-2 py-3 text-center"
                      >
                        <p className="text-lg font-semibold text-[#202020]">
                          {value}
                        </p>
                        <p className="mt-1 text-[11px] text-[#666670]">
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-[#f5f5f7] p-4 sm:p-5">
                <div className="rounded-[14px] border border-[#e4e4e7] bg-white px-5 py-5">
                  <div className="space-y-3">
                    <button
                      onClick={() => router.push(`/${locale}`)}
                      type="button"
                      className="w-full rounded-[8px] border border-[#d9d9de] px-4 py-3 text-sm font-medium text-[#202020] transition-colors hover:bg-[#f7f7f8]"
                    >
                      {t("backHome")}
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        router.push(`/${locale}/login`);
                      }}
                      type="button"
                      data-testid="logout-button"
                      className="w-full rounded-[8px] border border-[#f1cccc] px-4 py-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      {t("logout")}
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            <section className="space-y-4">
              <BookingsPanel
                title={t("upcomingTitle")}
                bookings={upcoming}
                isLoading={bookingsLoading}
                emptyText={t("upcomingEmpty")}
                dateLocale={dateLocale}
              />

              <BookingsPanel
                title={t("pastTitle")}
                bookings={past}
                isLoading={bookingsLoading}
                emptyText={t("pastEmpty")}
                isPast
                dateLocale={dateLocale}
              />
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

function BookingsPanel({
  title,
  bookings,
  isLoading,
  emptyText,
  isPast = false,
  dateLocale,
}: {
  title: string;
  bookings: Booking[];
  isLoading: boolean;
  emptyText: string;
  isPast?: boolean;
  dateLocale: ReturnType<typeof getDateLocale>;
}) {
  return (
    <div className="rounded-[14px] bg-[#f5f5f7] p-4 sm:p-5">
      <div className="rounded-[14px] border border-[#e4e4e7] bg-white px-5 py-5 sm:px-6">
        <h2 className="mb-4 text-[15px] font-semibold text-[#202020]">{title}</h2>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-[12px] bg-[#ededf0]"
              />
            ))}
          </div>
        ) : null}

        {!isLoading && bookings.length === 0 ? (
          <p className="text-sm text-[#8b8b94]">{emptyText}</p>
        ) : null}

        {!isLoading && bookings.length > 0 ? (
          <div className="space-y-2">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className={[
                  "flex flex-col items-start gap-3 rounded-[12px] px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
                  isPast ? "bg-[#f1f1f3]" : "bg-[#edf4ff]",
                ].join(" ")}
              >
                <div>
                  <p
                    className={`text-sm font-medium ${
                      isPast ? "text-[#666670]" : "text-[#202020]"
                    }`}
                  >
                    {format(parseISO(booking.date), "d MMMM yyyy, EEEE", {
                      locale: dateLocale,
                    })}
                  </p>
                  <p className="mt-1 text-xs text-[#8b8b94]">
                    {booking.timeSlot}
                    {" · "}
                    {booking.duration}
                  </p>
                </div>
                <span
                  className={[
                    "rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                    isPast
                      ? "bg-[#dfe0e5] text-[#666670]"
                      : "bg-[#dbeafe] text-[#1f6ed4]",
                  ].join(" ")}
                >
                  {booking.status}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function HeaderIcon({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-full text-[#1b1b1b] transition-transform hover:scale-105"
    >
      {children}
    </button>
  );
}

function IdeasIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2.5C7.377 2.5 5.25 4.627 5.25 7.25C5.25 9.108 6.322 10.715 7.879 11.49C8.23 11.665 8.5 12.016 8.5 12.408V13H11.5V12.408C11.5 12.016 11.77 11.665 12.121 11.49C13.678 10.715 14.75 9.108 14.75 7.25C14.75 4.627 12.623 2.5 10 2.5Z"
        stroke="#1A1A1A"
        strokeWidth="1.4"
      />
      <path
        d="M8.75 15.2H11.25"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M9 17H11"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M3 7.5H1.8"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M18.2 7.5H17"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 3.2C6.244 3.2 3.2 5.838 3.2 9.1C3.2 10.472 3.74 11.733 4.648 12.75L4.2 15.8L7.164 14.39C8.036 14.746 9 14.95 10 14.95C13.756 14.95 16.8 12.312 16.8 9.05C16.8 5.788 13.756 3.2 10 3.2Z"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="7.25" cy="9.1" r="0.85" fill="#1A1A1A" />
      <circle cx="10" cy="9.1" r="0.85" fill="#1A1A1A" />
      <circle cx="12.75" cy="9.1" r="0.85" fill="#1A1A1A" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 3C8.067 3 6.5 4.567 6.5 6.5V8.15C6.5 8.923 6.227 9.672 5.728 10.262L4.8 11.36V12.2H15.2V11.36L14.272 10.262C13.773 9.672 13.5 8.923 13.5 8.15V6.5C13.5 4.567 11.933 3 10 3Z"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M8.35 14.2C8.615 14.943 9.246 15.45 10 15.45C10.754 15.45 11.385 14.943 11.65 14.2"
        stroke="#1A1A1A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
