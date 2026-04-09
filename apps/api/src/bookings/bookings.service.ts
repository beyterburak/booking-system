import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { AvailableQueryDto, BookingDto } from '@booking/schemas';
import { and, asc, eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

import { DRIZZLE } from '../db/db.module';
import * as schema from '../db/schema';
import { ALL_SLOTS } from './slots.config';

@Injectable()
export class BookingsService {
  constructor(
    @Inject(DRIZZLE)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async getAvailableSessions(query: AvailableQueryDto) {
    const { date, timezone } = query;
    const todayInZone = this.getTodayInTimezone(timezone);

    if (date < todayInZone) {
      throw new BadRequestException('Cannot query slots for a past date');
    }

    const bookedSlots = await this.db
      .select({ timeSlot: schema.bookings.timeSlot })
      .from(schema.bookings)
      .where(
        and(
          eq(schema.bookings.date, date),
          eq(schema.bookings.status, 'confirmed'),
        ),
      );

    const bookedSet = new Set(bookedSlots.map((booking) => booking.timeSlot));

    return ALL_SLOTS.map((slot) => ({
      timeSlot: slot,
      available: !bookedSet.has(slot),
      duration: '60min',
      utcTime: this.toUtcIsoString(date, slot, timezone),
    }));
  }

  async bookSession(userId: string, dto: BookingDto) {
    if (!ALL_SLOTS.includes(dto.timeSlot as (typeof ALL_SLOTS)[number])) {
      throw new BadRequestException('Invalid time slot');
    }

    try {
      const [booking] = await this.db
        .insert(schema.bookings)
        .values({
          userId,
          date: dto.date,
          timeSlot: dto.timeSlot,
          duration: dto.duration,
          status: 'confirmed',
        })
        .returning();

      return {
        message: 'Booking created successfully',
        booking,
      };
    } catch (error: unknown) {
      const databaseCode =
        typeof error === 'object' && error !== null && 'cause' in error
          ? (error.cause as { code?: string } | null | undefined)?.code
          : undefined;

      if (
        typeof error === 'object' &&
        error !== null &&
        ((('code' in error ? error.code : undefined) as string | undefined) ===
          '23505' ||
          databaseCode === '23505')
      ) {
        throw new ConflictException(
          `The ${dto.timeSlot} slot on ${dto.date} is already booked`,
        );
      }

      throw error;
    }
  }

  async getMyBookings(userId: string) {
    return this.db
      .select()
      .from(schema.bookings)
      .where(eq(schema.bookings.userId, userId))
      .orderBy(asc(schema.bookings.date), asc(schema.bookings.timeSlot));
  }

  private getTodayInTimezone(timezone: string) {
    try {
      return formatInTimeZone(new Date(), timezone, 'yyyy-MM-dd');
    } catch {
      throw new BadRequestException('Invalid timezone');
    }
  }

  private toUtcIsoString(date: string, slot: string, timezone: string) {
    try {
      return fromZonedTime(`${date}T${slot}:00`, timezone).toISOString();
    } catch {
      throw new BadRequestException('Invalid timezone');
    }
  }
}
