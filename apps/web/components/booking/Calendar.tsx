"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { getDateLocale } from "@/lib/intl";

interface CalendarProps {
  selected: Date | null;
  onSelect: (date: Date) => void;
}

export function Calendar({ selected, onSelect }: CalendarProps) {
  const locale = useLocale();
  const t = useTranslations("days");
  const [viewDate, setViewDate] = useState(new Date());
  const today = startOfDay(new Date());
  const dateLocale = getDateLocale(locale);
  const dayNames = [
    t("sun"),
    t("mon"),
    t("tue"),
    t("wed"),
    t("thu"),
    t("fri"),
    t("sat"),
  ];

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewDate), { weekStartsOn: 0 }),
    end: endOfWeek(endOfMonth(viewDate), { weekStartsOn: 0 }),
  });

  return (
    <div className="w-full select-none">
      <div className="mb-3 flex items-center justify-between text-[#a1a1aa] sm:mb-4">
        <button
          onClick={() => setViewDate(subMonths(viewDate, 1))}
          className="rounded-md p-1 transition-colors hover:bg-white hover:text-[#222] sm:p-1.5"
          type="button"
          data-testid="calendar-prev-month"
        >
          <span className="text-lg leading-none">&lt;</span>
        </button>
        <span className="text-[18px] font-semibold capitalize text-[#3b3b3b] sm:text-[20px]">
          {format(viewDate, "MMMM yyyy", { locale: dateLocale })}
        </span>
        <button
          onClick={() => setViewDate(addMonths(viewDate, 1))}
          className="rounded-md p-1 transition-colors hover:bg-white hover:text-[#222] sm:p-1.5"
          type="button"
          data-testid="calendar-next-month"
        >
          <span className="text-lg leading-none">&gt;</span>
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-0.5 sm:gap-1">
        {dayNames.map((dayName) => (
          <div
            key={dayName}
            className="py-1 text-center text-[9px] font-medium leading-none tracking-tight whitespace-nowrap text-[#545454] sm:text-[10px]"
          >
            {dayName}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {days.map((day) => {
          const isPast = isBefore(startOfDay(day), today);
          const isCurrentMonth = isSameMonth(day, viewDate);
          const isSelected = selected ? isSameDay(day, selected) : false;
          const isDisabled = isPast || !isCurrentMonth;

          return (
            <button
              key={day.toISOString()}
              data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
              disabled={isDisabled}
              onClick={() => {
                if (!isDisabled) {
                  onSelect(day);
                }
              }}
              type="button"
              className={[
                "aspect-square min-h-[34px] rounded-[9px] text-[13px] font-medium transition-colors sm:min-h-[38px] sm:text-[14px]",
                isDisabled
                  ? "cursor-not-allowed text-[#d3d3d8]"
                  : isSelected
                    ? "cursor-pointer bg-[#3b82f6] text-white"
                    : "cursor-pointer text-[#404756] hover:bg-white hover:text-[#1f6ed4]",
                isSelected
                  ? "shadow-[inset_0_0_0_1px_rgba(59,130,246,0.08)]"
                  : "",
                !isCurrentMonth ? "pointer-events-none opacity-0" : "",
              ].join(" ")}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
