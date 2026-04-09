"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { login, register } = useAuth();
  const locale = useLocale();
  const authT = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const brandTitle = locale === "ar" ? "المستشار" : "Al-Mustashar";
  const homeLabel = locale === "ar" ? "الرئيسية" : "Home";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(searchParams.get("mode") === "register" ? "register" : "login");
  }, [searchParams]);

  async function handleSubmit() {
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }

      router.push(`/${locale}`);
    } catch (authError: unknown) {
      const message =
        (authError as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? authT("genericError");

      setError(message);
    } finally {
      setLoading(false);
    }
  }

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
              {mode === "login" ? authT("login") : authT("register")}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[276px_minmax(0,1fr)]">
            <aside className="space-y-4">
              <div className="rounded-[14px] bg-[#f5f5f7] p-4 sm:p-5">
                <div className="rounded-[14px] border border-[#e4e4e7] bg-white px-5 py-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1f6ed4]">
                    {authT("welcome")}
                  </p>
                  <h2 className="mt-3 text-[24px] font-bold tracking-tight text-[#202020]">
                    {brandTitle}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-[#666670]">
                    {mode === "login"
                      ? "Access your bookings and continue scheduling sessions."
                      : "Create your account to start booking and manage sessions."}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-2 rounded-[10px] bg-[#f5f5f7] p-1.5">
                    <button
                      onClick={() => setMode("login")}
                      type="button"
                      className={[
                        "rounded-[8px] px-3 py-2 text-sm font-medium transition-colors",
                        mode === "login"
                          ? "bg-white text-[#202020] shadow-sm"
                          : "text-[#666670] hover:text-[#202020]",
                      ].join(" ")}
                    >
                      {authT("login")}
                    </button>
                    <button
                      onClick={() => setMode("register")}
                      type="button"
                      data-testid="auth-toggle-mode"
                      className={[
                        "rounded-[8px] px-3 py-2 text-sm font-medium transition-colors",
                        mode === "register"
                          ? "bg-white text-[#202020] shadow-sm"
                          : "text-[#666670] hover:text-[#202020]",
                      ].join(" ")}
                    >
                      {authT("register")}
                    </button>
                  </div>

                  <button
                    onClick={() => router.push(`/${locale}`)}
                    type="button"
                    className="mt-4 w-full rounded-[8px] border border-[#d9d9de] px-4 py-3 text-sm font-medium text-[#202020] transition-colors hover:bg-[#f7f7f8]"
                  >
                    {homeLabel}
                  </button>

                  <div className="mt-4 rounded-[10px] bg-[#f5f5f7] px-4 py-3 text-xs leading-5 text-[#7a7a83]">
                    {mode === "login"
                      ? "Sign in to view your profile and manage existing bookings."
                      : "Register once to book new sessions and track them from your profile."}
                  </div>
                </div>
              </div>
            </aside>

            <section className="rounded-[14px] bg-[#f5f5f7] p-4 sm:p-5">
              <div className="rounded-[14px] border border-[#e4e4e7] bg-white px-5 py-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.35)] sm:px-7 sm:py-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1f6ed4]">
                  {authT("welcome")}
                </p>
                <h2 className="mt-3 text-[28px] font-bold tracking-tight text-[#202020]">
                  {mode === "login" ? authT("login") : authT("register")}
                </h2>

                <div className="mt-6 space-y-3">
                  {mode === "register" ? (
                    <input
                      data-testid="auth-name-input"
                      placeholder={authT("name")}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="w-full rounded-[10px] border border-[#d9d9de] bg-[#fbfbfc] px-4 py-3 text-sm text-[#252525] outline-none transition-colors placeholder:text-[#8c8c94] focus:border-[#1f6ed4]"
                    />
                  ) : null}
                  <input
                    data-testid="auth-email-input"
                    type="email"
                    placeholder={authT("email")}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-[10px] border border-[#d9d9de] bg-[#fbfbfc] px-4 py-3 text-sm text-[#252525] outline-none transition-colors placeholder:text-[#8c8c94] focus:border-[#1f6ed4]"
                  />
                  <input
                    data-testid="auth-password-input"
                    type="password"
                    placeholder={authT("password")}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-[10px] border border-[#d9d9de] bg-[#fbfbfc] px-4 py-3 text-sm text-[#252525] outline-none transition-colors placeholder:text-[#8c8c94] focus:border-[#1f6ed4]"
                  />
                </div>

                {error ? (
                  <p className="mt-3 rounded-[10px] bg-rose-50 px-3 py-2 text-sm text-rose-600">
                    {error}
                  </p>
                ) : null}

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  type="button"
                  data-testid="auth-submit"
                  className="mt-5 w-full rounded-[8px] bg-[#1f6ed4] py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#1b60b8] disabled:opacity-50"
                >
                  {loading
                    ? authT("loading")
                    : mode === "login"
                      ? authT("login")
                      : authT("register")}
                </button>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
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
