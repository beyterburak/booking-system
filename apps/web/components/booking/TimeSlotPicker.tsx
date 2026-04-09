"use client";

import { useLocale } from "next-intl";

import type { Slot } from "@/lib/hooks/use-available-slots";
import { formatSlotLabel } from "@/lib/intl";

interface TimeSlotPickerProps {
  slots: Slot[];
  selected: string | null;
  onSelect: (slot: string) => void;
  isLoading: boolean;
}

export function TimeSlotPicker({
  slots,
  selected,
  onSelect,
  isLoading,
}: TimeSlotPickerProps) {
  const locale = useLocale();
  const isArabic = locale === "ar";

  if (isLoading) {
    return (
      <div
        dir={isArabic ? "rtl" : "ltr"}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-10 animate-pulse rounded-[8px] bg-slate-100"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5"
    >
      {slots.map(({ timeSlot, available }) => (
        <button
          key={timeSlot}
          data-testid={`slot-${timeSlot}`}
          disabled={!available}
          onClick={() => {
            if (available) {
              onSelect(timeSlot);
            }
          }}
          type="button"
          className={[
            "min-h-[40px] rounded-[8px] border px-2 py-2 text-[13px] font-medium transition-colors sm:text-[14px]",
            !available
              ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
              : selected === timeSlot
                ? "border-[#1f6ed4] bg-[#1f6ed4] text-white"
                : "border-[#c8c8cd] bg-white text-[#363636] hover:border-[#1f6ed4]",
          ].join(" ")}
        >
          {formatSlotLabel(timeSlot)}
        </button>
      ))}
    </div>
  );
}
