import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BookingWidget } from "@/components/booking/BookingWidget";

const CONSULTANT = {
  name: { ar: "سارة أحمد", en: "Sara Ahmed" },
  title: {
    ar: "مؤسس، مستثمر، شريك في أكبر شركات التقنية بالمملكة، خبرة 35 عاماً",
    en: "Founder, investor, partner at top technology companies in KSA, 35 years of experience",
  },
  bio: {
    ar: "متخصصة في تطوير وإدارة المنتجات الرقمية. مهتمة في البزنس ولي عدة تجارب فيه. مستثمرة، معدة ومقدمة بودكاست سوالف بزنس.",
    en: "Specialist in digital product development and management. Deeply interested in business with several ventures and operator experience. Investor and host of the Sawalef Business podcast.",
  },
  topics: {
    ar: [
      "اشتراك e-com",
      "اعتماد الوسائط الرقمية / المنصة",
      "بناء + تحجيم SaaS",
      "الاستثمار المبكر",
      "استراتيجيات نمو تويتر",
      "بناء المجتمع",
    ],
    en: [
      "e-com subscription",
      "Digital media adoption / platform",
      "Build and scale SaaS",
      "Early-stage investment",
      "Twitter growth strategies",
      "Community building",
    ],
  },
};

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

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const isArabic = locale === "ar";
  const lang = isArabic ? "ar" : "en";
  const textDir = isArabic ? "rtl" : "ltr";
  const textAlignClass = isArabic ? "text-right" : "text-left";
  const contentWidthClass = isArabic ? "ml-auto" : "mr-auto";
  const socialAlignClass = isArabic ? "justify-end" : "justify-start";
  const navT = await getTranslations({ locale, namespace: "nav" });
  const profileT = await getTranslations({ locale, namespace: "profile" });

  return (
    <div className="min-h-screen bg-[#222222]">
      <main className="mx-auto w-full max-w-[1130px] px-3 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-4 lg:px-11 lg:pb-7 lg:pt-5">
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
              {navT("title")}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[276px_minmax(0,1fr)]">
            <div>
              <BookingWidget locale={locale} />
            </div>

            <section className="overflow-hidden rounded-[14px] bg-[#f5f5f7]">
              <div className="flex flex-col-reverse gap-5 px-4 pb-4 pt-5 sm:px-6 md:flex-row md:items-start md:justify-between md:gap-5 lg:gap-6 lg:px-7">
                <div
                  dir={textDir}
                  className={`flex-1 ${textAlignClass} md:pt-1`}
                >
                  <h2 className="text-[24px] font-bold leading-none text-[#1f1f1f] sm:text-[26px] lg:text-[29px]">
                    {CONSULTANT.name[lang]}
                  </h2>
                  <p
                    className={`mt-2 max-w-[420px] text-[13px] leading-6 text-[#444] sm:text-[14px] ${contentWidthClass}`}
                  >
                    {CONSULTANT.title[lang]}
                  </p>

                  <div
                    dir="ltr"
                    className={`mt-3 flex items-center gap-2 ${socialAlignClass}`}
                  >
                    <SocialIcon label="LinkedIn">
                      <LinkedInIcon />
                    </SocialIcon>
                    <SocialIcon label="Instagram">
                      <InstagramIcon />
                    </SocialIcon>
                    <SocialIcon label="X">
                      <XIcon />
                    </SocialIcon>
                  </div>

                  <p className="mt-3 text-[14px] font-semibold text-[#222] sm:text-[15px]">
                    {profileT("availableForSessions")}
                  </p>
                </div>

                <div className="mx-auto shrink-0 rounded-full bg-[#d8bfe8] p-[6px] md:mx-0">
                  <div className="overflow-hidden rounded-full">
                    <Image
                      src="/consultant-portrait.svg"
                      alt={CONSULTANT.name[lang]}
                      width={116}
                      height={116}
                      className="h-[92px] w-[92px] sm:h-[108px] sm:w-[108px] lg:h-[116px] lg:w-[116px]"
                    />
                  </div>
                </div>
              </div>

              <div
                dir={textDir}
                className={`border-t border-[#e4e4e7] px-4 pb-5 pt-5 sm:px-6 lg:px-7 ${textAlignClass}`}
              >
                <section>
                  <h3 className="mb-2 text-[15px] font-semibold text-[#1f1f1f]">
                    {profileT("about")}
                  </h3>
                  <p
                    className={`max-w-[490px] text-[13px] leading-7 text-[#3f3f46] sm:text-[14px] ${contentWidthClass}`}
                  >
                    {CONSULTANT.bio[lang]}
                  </p>
                </section>

                <section className="mt-4">
                  <h3 className="mb-2 text-[15px] font-semibold text-[#1f1f1f]">
                    {profileT("bio")}
                  </h3>
                  <p className="mb-2 text-[13px] text-[#65656b]">
                    {profileT("advicePrefix")}
                  </p>
                  <ul className="space-y-1 text-[13px] leading-7 text-[#303038] sm:text-[14px]">
                    {CONSULTANT.topics[lang].map((topic) => (
                      <li key={topic}>{`- ${topic}`}</li>
                    ))}
                  </ul>
                </section>

                <section className="mt-5 space-y-1 text-[12px] leading-7 text-[#55555c] sm:text-[13px]">
                  <p>{profileT("closingOne")}</p>
                  <p>{profileT("closingTwo")}</p>
                </section>
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

function SocialIcon({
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
      className="flex h-[18px] w-[18px] items-center justify-center rounded-[4px] bg-[#d9d9dd] text-[#505050] transition-colors hover:bg-[#cfd0d5]"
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

function LinkedInIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M2.1 3.7V8H0.8V3.7H2.1Z" fill="currentColor" />
      <path
        d="M1.46 0.9C1.88 0.9 2.21 1.24 2.21 1.66C2.21 2.09 1.88 2.42 1.46 2.42C1.03 2.42 0.7 2.09 0.7 1.66C0.7 1.24 1.03 0.9 1.46 0.9Z"
        fill="currentColor"
      />
      <path
        d="M3.2 3.7H4.45V4.29H4.47C4.64 3.96 5.05 3.62 5.68 3.62C6.99 3.62 7.23 4.48 7.23 5.6V8H5.92V5.88C5.92 5.37 5.91 4.72 5.22 4.72C4.52 4.72 4.41 5.27 4.41 5.84V8H3.1L3.2 3.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <rect
        x="1.1"
        y="1.1"
        width="7.8"
        height="7.8"
        rx="2"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="5" cy="5" r="1.9" stroke="currentColor" strokeWidth="1" />
      <circle cx="7.35" cy="2.65" r="0.45" fill="currentColor" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path
        d="M1.2 1.1H2.95L5.05 3.99L7.39 1.1H8.3L5.45 4.6L8.8 8.9H7.05L4.8 5.88L2.31 8.9H1.4L4.4 5.28L1.2 1.1Z"
        fill="currentColor"
      />
    </svg>
  );
}
