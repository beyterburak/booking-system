"use client";

import { format } from "date-fns";
import { useLocale, useTranslations } from "next-intl";

import { formatSlotLabel, getDateLocale } from "@/lib/intl";

interface ConfirmModalProps {
  date: Date;
  timeSlot: string;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  date,
  timeSlot,
  isLoading,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const locale = useLocale();
  const t = useTranslations("booking");
  const dateLocale = getDateLocale(locale);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-4 shadow-2xl shadow-slate-900/15 sm:p-6">
        <h2 className="mb-1 text-lg font-semibold text-slate-900">
          {t("confirmTitle")}
        </h2>
        <p className="mb-5 text-sm text-slate-500">{t("confirmBody")}</p>

        <div className="mb-5 space-y-2 rounded-2xl bg-sky-50 p-3 sm:p-4">
          <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-start sm:justify-between">
            <span className="text-slate-500">{t("dateLabel")}</span>
            <span className="font-medium text-slate-900 sm:text-right">
              {format(date, "d MMMM yyyy, EEEE", { locale: dateLocale })}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">{t("timeLabel")}</span>
            <span className="font-medium text-slate-900">
              {formatSlotLabel(timeSlot)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">{t("durationLabel")}</span>
            <span className="font-medium text-slate-900">
              <span data-testid="booking-duration-value">{t("durationValue")}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onCancel}
            disabled={isLoading}
            type="button"
            data-testid="cancel-booking-button"
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            {t("cancel")}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            type="button"
            data-testid="confirm-booking-button"
            className="flex-1 rounded-xl bg-sky-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:opacity-50"
          >
            {isLoading ? t("loading") : t("confirmButton")}
          </button>
        </div>
      </div>
    </div>
  );
}
