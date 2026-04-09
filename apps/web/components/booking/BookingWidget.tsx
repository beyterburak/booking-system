"use client";

import { format, startOfDay } from "date-fns";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/lib/auth-context";
import { useAvailableSlots } from "@/lib/hooks/use-available-slots";
import { useBookSession } from "@/lib/hooks/use-book-session";
import { getDateLocale } from "@/lib/intl";

import { Calendar } from "./Calendar";
import { ConfirmModal } from "./ConfirmModal";
import { TimeSlotPicker } from "./TimeSlotPicker";

type Step = "calendar" | "slots" | "confirm" | "success";

function getDefaultBookingDate() {
  return startOfDay(new Date());
}

export function BookingWidget({ locale }: { locale: string }) {
  const t = useTranslations("booking");
  const router = useRouter();
  const [step, setStep] = useState<Step>("calendar");
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    getDefaultBookingDate,
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [successfulBooking, setSuccessfulBooking] = useState<{
    date: Date;
    timeSlot: string;
  } | null>(null);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const { user, loading: authLoading } = useAuth();
  const dateLocale = getDateLocale(locale);
  const textDir = locale === "ar" ? "rtl" : "ltr";

  const {
    data: slots,
    isError: slotsError,
    isLoading: slotsLoading,
    isFetching: slotsRefreshing,
  } = useAvailableSlots(selectedDate);
  const bookMutation = useBookSession();
  const currentSlot = selectedSlot
    ? slots?.find((slot) => slot.timeSlot === selectedSlot)
    : null;
  const isSelectedSlotAvailable = currentSlot?.available !== false;
  const resolvedSelectedSlot = isSelectedSlotAvailable ? selectedSlot : null;
  const resolvedStep =
    step === "confirm" && !resolvedSelectedSlot ? "slots" : step;
  const isShowingSuccess = resolvedStep === "success";
  const visibleSlotNotice =
    !isShowingSuccess && !isSelectedSlotAvailable && selectedSlot
      ? t("slotTakenNotice")
      : slotNotice;

  function handleDateSelect(date: Date) {
    setSelectedDate(date);
    setSelectedSlot(null);
    setSuccessfulBooking(null);
    setSlotNotice(null);
    setStep("slots");
  }

  function handleSlotSelect(slot: string) {
    setSelectedSlot(slot);
    setSuccessfulBooking(null);
    setSlotNotice(null);
    setStep("slots");
  }

  function resetFlow() {
    setStep("calendar");
    setSelectedDate(getDefaultBookingDate());
    setSelectedSlot(null);
    setSuccessfulBooking(null);
    setSlotNotice(null);
  }

  function openConfirmation() {
    if (!selectedDate || !selectedSlot) {
      return;
    }

    if (!resolvedSelectedSlot) {
      setSlotNotice(t("slotTakenNotice"));
      return;
    }

    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }

    setStep("confirm");
  }

  function submitBooking() {
    if (!selectedDate || !selectedSlot) {
      return;
    }

    if (!resolvedSelectedSlot) {
      setSlotNotice(t("slotTakenNotice"));
      setStep("slots");
      return;
    }

    const bookingDate = selectedDate;
    const bookingTimeSlot = resolvedSelectedSlot;

    bookMutation.mutate(
      { date: bookingDate, timeSlot: bookingTimeSlot },
      {
        onSuccess: () => {
          setSuccessfulBooking({
            date: bookingDate,
            timeSlot: bookingTimeSlot,
          });
          setSelectedSlot(null);
          setSlotNotice(null);
          setStep("success");
        },
        onError: (error: unknown) => {
          const message =
            (error as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Something went wrong";

          alert(message);
          setStep("slots");
        },
      },
    );
  }

  return (
    <div className="w-full max-w-full space-y-4 lg:max-w-[275px]">
      <section className="rounded-[14px] bg-[#f5f5f7] px-4 py-4 sm:px-5">
        <div dir={textDir} className="mb-4 text-right">
          <h2 className="text-[24px] font-bold leading-none text-[#262626] sm:text-[28px] md:text-[31px]">
            {t("availableDays")}
          </h2>
          <p className="mt-2 text-[12px] leading-5 text-[#5f5f61] sm:text-[14px]">
            {t("sessionDuration")}
          </p>
        </div>
        <Calendar selected={selectedDate} onSelect={handleDateSelect} />
      </section>

      <section className="rounded-[14px] bg-[#f5f5f7] px-4 py-4 sm:px-5">
        <div dir={textDir} className="text-right">
          <h2 className="text-[24px] font-bold leading-none text-[#262626] sm:text-[28px] md:text-[31px]">
            {t("availableTimes")}
          </h2>
          <p className="mt-2 text-[12px] leading-5 text-[#5f5f61] sm:text-[14px]">
            {t("timezoneNote")}
          </p>
          <p className="mt-1 text-[11px] leading-5 text-[#6a6a72] sm:text-[12px]">
            {slotsRefreshing ? "* " : ""}
            {t("liveUpdates")}
          </p>
        </div>

        <div className="mt-4">
          <TimeSlotPicker
            slots={slots ?? []}
            selected={resolvedSelectedSlot}
            onSelect={handleSlotSelect}
            isLoading={slotsLoading}
          />
        </div>

        {slotsError ? (
          <p
            dir={textDir}
            className="mt-3 rounded-[8px] bg-rose-50 px-3 py-2 text-right text-[12px] text-rose-700"
          >
            {t("slotLoadError")}
          </p>
        ) : null}

        {!slotsLoading && !slotsError && (slots?.length ?? 0) === 0 ? (
          <p
            dir={textDir}
            className="mt-3 rounded-[8px] bg-slate-100 px-3 py-2 text-right text-[12px] text-slate-600"
          >
            {t("noTimesAvailable")}
          </p>
        ) : null}

        {visibleSlotNotice ? (
          <p
            data-testid="slot-notice"
            dir={textDir}
            className="mt-3 rounded-[8px] bg-amber-50 px-3 py-2 text-right text-[12px] text-amber-700"
          >
            {visibleSlotNotice}
          </p>
        ) : null}

        <button
          onClick={openConfirmation}
          disabled={
            !selectedDate ||
            !resolvedSelectedSlot ||
            bookMutation.isPending ||
            authLoading
          }
          type="button"
          data-testid="book-session-button"
          className="mt-5 w-full rounded-[8px] bg-[#1f6ed4] py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#1b60b8] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {t("bookSession")}
        </button>
      </section>

      {isShowingSuccess && successfulBooking ? (
        <div className="rounded-[14px] border border-emerald-200 bg-emerald-50 p-4 text-center shadow-sm sm:p-5">
          <h2 className="text-lg font-semibold text-emerald-900">
            {t("successTitle")}
          </h2>
          <p className="mt-2 text-sm text-emerald-800">
            {format(successfulBooking.date, "d MMMM yyyy", {
              locale: dateLocale,
            })}
            {` | ${successfulBooking.timeSlot}`}
          </p>
          <button
            onClick={resetFlow}
            type="button"
            data-testid="new-booking-button"
            className="mt-4 text-sm font-medium text-emerald-700 hover:underline"
          >
            {t("newBooking")}
          </button>
        </div>
      ) : null}

      {resolvedStep === "confirm" && selectedDate && resolvedSelectedSlot ? (
        <ConfirmModal
          date={selectedDate}
          timeSlot={resolvedSelectedSlot}
          isLoading={bookMutation.isPending}
          onConfirm={submitBooking}
          onCancel={() => setStep("slots")}
        />
      ) : null}
    </div>
  );
}
