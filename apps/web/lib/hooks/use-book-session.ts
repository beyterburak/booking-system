import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

import { api } from "@/lib/api";

interface BookPayload {
  date: Date;
  timeSlot: string;
}

export function useBookSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ date, timeSlot }: BookPayload) => {
      const response = await api.post("/bookings", {
        date: format(date, "yyyy-MM-dd"),
        timeSlot,
      });

      return response.data;
    },
    onSuccess: (_, { date }) => {
      queryClient.invalidateQueries({
        queryKey: ["slots", format(date, "yyyy-MM-dd")],
      });
    },
  });
}
