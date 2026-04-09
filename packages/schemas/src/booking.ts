import { z } from "zod";

export const BookingSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
  duration: z.string().default("60min"),
});

export const AvailableQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  timezone: z.string().optional().default("UTC"),
});

export type BookingDto = z.infer<typeof BookingSchema>;
export type AvailableQueryDto = z.infer<typeof AvailableQuerySchema>;
