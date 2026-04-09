import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AvailableQuerySchema, BookingSchema } from '@booking/schemas';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BookingsService } from './bookings.service';

interface AuthenticatedRequest {
  user: {
    id: string;
  };
}

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('available')
  async getAvailable(@Query() query: unknown) {
    const dto = AvailableQuerySchema.parse(query);
    return this.bookingsService.getAvailableSessions(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async book(@Body() body: unknown, @Request() req: AuthenticatedRequest) {
    const dto = BookingSchema.parse(body);
    return this.bookingsService.bookSession(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async getMyBookings(@Request() req: AuthenticatedRequest) {
    return this.bookingsService.getMyBookings(req.user.id);
  }
}
