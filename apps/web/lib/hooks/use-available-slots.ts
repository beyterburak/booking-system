import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { api } from "@/lib/api";

export interface Slot {
  timeSlot: string;
  available: boolean;
  duration: string;
  utcTime: string;
}

export function useAvailableSlots(date: Date | null) {
  const dateStr = date ? format(date, "yyyy-MM-dd") : null;
  const timeZone =
    typeof window === "undefined"
      ? "UTC"
      : Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  return useQuery<Slot[]>({
    queryKey: ["slots", dateStr, timeZone],
    queryFn: async () => {
      const response = await api.get<Slot[]>("/bookings/available", {
        params: { date: dateStr, timezone: timeZone },
      });

      return response.data;
    },
    enabled: Boolean(dateStr),
    staleTime: 0,
    refetchInterval: dateStr ? 5000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}
