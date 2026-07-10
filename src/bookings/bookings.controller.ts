import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { QueryBookingsDto } from './dto/query-bookings.dto';
import { Booking } from './booking.entity';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Create a booking (no authentication required)' })
  @ApiBody({
    type: CreateBookingDto,
    examples: {
      default: {
        summary: 'Book a haircut for a future weekday afternoon',
        value: {
          customerName: 'Jane Doe',
          customerEmail: 'jane.doe@example.com',
          customerPhone: '+1-555-0100',
          serviceId: '00000000-0000-0000-0000-000000000000',
          bookingDate: '2027-01-15',
          bookingTime: '14:30',
          notes: 'Please call before arriving.',
        },
      },
    },
  })
  @ApiResponse({ status: 201, type: Booking })
  @ApiResponse({
    status: 400,
    description: 'Validation failed, past date/time, or inactive service',
  })
  @ApiResponse({
    status: 404,
    description: 'Referenced service does not exist',
  })
  @ApiResponse({
    status: 409,
    description: 'Service already booked for that date/time',
  })
  create(@Body() dto: CreateBookingDto): Promise<Booking> {
    return this.bookingsService.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List bookings (paginated, searchable, filterable)',
  })
  @ApiResponse({ status: 401, description: 'Missing or invalid access token' })
  findAll(@Query() query: QueryBookingsDto) {
    return this.bookingsService.findAll(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a booking by id' })
  @ApiResponse({ status: 200, type: Booking })
  @ApiResponse({ status: 401, description: 'Missing or invalid access token' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Booking> {
    return this.bookingsService.findOne(id);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a booking status (validates allowed transitions)',
  })
  @ApiResponse({ status: 200, type: Booking })
  @ApiResponse({ status: 401, description: 'Missing or invalid access token' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({
    status: 409,
    description: 'Status transition not allowed (e.g. cancelled → completed)',
  })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBookingStatusDto,
  ): Promise<Booking> {
    return this.bookingsService.updateStatus(id, dto.status);
  }

  @Patch(':id/cancel')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiResponse({ status: 200, type: Booking })
  @ApiResponse({ status: 401, description: 'Missing or invalid access token' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({
    status: 409,
    description: 'Booking is already completed and cannot be cancelled',
  })
  cancel(@Param('id', ParseUUIDPipe) id: string): Promise<Booking> {
    return this.bookingsService.cancel(id);
  }
}
