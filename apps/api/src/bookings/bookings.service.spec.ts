import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { DRIZZLE } from '../db/db.module';
import { BookingsService } from './bookings.service';

const mockDb = {
  select: jest.fn().mockReturnThis(),
  from: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  values: jest.fn().mockReturnThis(),
  returning: jest.fn(),
};

describe('BookingsService', () => {
  let service: BookingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BookingsService, { provide: DRIZZLE, useValue: mockDb }],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    jest.clearAllMocks();
  });

  describe('getAvailableSessions', () => {
    it('throws BadRequestException for a past date', async () => {
      await expect(
        service.getAvailableSessions({ date: '2020-01-01', timezone: 'UTC' }),
      ).rejects.toThrow(BadRequestException);
    });

    it("returns booked slots with 'available: false'", async () => {
      mockDb.where.mockResolvedValueOnce([{ timeSlot: '09:00' }]);

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().slice(0, 10);

      const result = await service.getAvailableSessions({
        date,
        timezone: 'UTC',
      });

      const nineAm = result.find((slot) => slot.timeSlot === '09:00');
      const tenAm = result.find((slot) => slot.timeSlot === '10:00');

      expect(nineAm?.available).toBe(false);
      expect(tenAm?.available).toBe(true);
    });

    it("returns all slots with 'available: true' when none are booked", async () => {
      mockDb.where.mockResolvedValueOnce([]);

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().slice(0, 10);

      const result = await service.getAvailableSessions({
        date,
        timezone: 'UTC',
      });

      expect(result.every((slot) => slot.available)).toBe(true);
    });
  });

  describe('bookSession', () => {
    const userId = 'user-uuid-123';
    const validDto = {
      date: '2099-06-15',
      timeSlot: '09:00',
      duration: '60min',
    };

    it('throws BadRequestException for an invalid slot', async () => {
      await expect(
        service.bookSession(userId, { ...validDto, timeSlot: '07:00' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('returns the created booking on success', async () => {
      const fakeBooking = {
        id: 'booking-1',
        ...validDto,
        userId,
        status: 'confirmed',
      };
      mockDb.returning.mockResolvedValueOnce([fakeBooking]);

      const result = await service.bookSession(userId, validDto);

      expect(result.booking).toEqual(fakeBooking);
      expect(result.message).toContain('successfully');
    });

    it('throws ConflictException for a unique constraint violation', async () => {
      const pgError = Object.assign(new Error('unique violation'), {
        cause: { code: '23505' },
      });
      mockDb.returning.mockRejectedValueOnce(pgError);

      await expect(service.bookSession(userId, validDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('rethrows other database errors', async () => {
      const dbError = new Error('connection error');
      mockDb.returning.mockRejectedValueOnce(dbError);

      await expect(service.bookSession(userId, validDto)).rejects.toThrow(
        'connection error',
      );
    });
  });
});
