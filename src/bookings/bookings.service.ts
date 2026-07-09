import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { BookingStatus } from './enums/booking-status.enum';
import { CreateBookingDto } from './dto/create-booking.dto';
import { QueryBookingsDto } from './dto/query-bookings.dto';
import { ServicesService } from '../services/services.service';
import {
  paginate,
  PaginatedResult,
} from '../common/interfaces/paginated-result.interface';

const ALLOWED_STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.PENDING]: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  [BookingStatus.CONFIRMED]: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
  [BookingStatus.CANCELLED]: [],
  [BookingStatus.COMPLETED]: [],
};

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
    private readonly servicesService: ServicesService,
  ) {}

  async create(dto: CreateBookingDto): Promise<Booking> {
    const service = await this.servicesService.findOne(dto.serviceId);

    if (!service.isActive) {
      throw new BadRequestException('This service is not currently active');
    }

    this.assertNotInPast(dto.bookingDate, dto.bookingTime);
    await this.assertNoDuplicate(
      dto.serviceId,
      dto.bookingDate,
      dto.bookingTime,
    );

    const booking = this.bookingsRepository.create({
      ...dto,
      status: BookingStatus.PENDING,
    });

    return this.bookingsRepository.save(booking);
  }

  async findAll(query: QueryBookingsDto): Promise<PaginatedResult<Booking>> {
    const { page, limit, status, serviceId, customerEmail, search } = query;

    const qb = this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.service', 'service');

    if (status) {
      qb.andWhere('booking.status = :status', { status });
    }

    if (serviceId) {
      qb.andWhere('booking.serviceId = :serviceId', { serviceId });
    }

    if (customerEmail) {
      qb.andWhere('LOWER(booking.customerEmail) = LOWER(:customerEmail)', {
        customerEmail,
      });
    }

    if (search) {
      qb.andWhere(
        '(LOWER(booking.customerName) LIKE :search OR LOWER(booking.customerEmail) LIKE :search)',
        { search: `%${search.toLowerCase()}%` },
      );
    }

    qb.orderBy('booking.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();

    return paginate(items, total, page, limit);
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: { service: true },
    });
    if (!booking) {
      throw new NotFoundException(`Booking with id "${id}" not found`);
    }
    return booking;
  }

  async updateStatus(id: string, newStatus: BookingStatus): Promise<Booking> {
    const booking = await this.findOne(id);
    this.assertTransitionAllowed(booking.status, newStatus);
    booking.status = newStatus;
    return this.bookingsRepository.save(booking);
  }

  async cancel(id: string): Promise<Booking> {
    const booking = await this.findOne(id);
    this.assertTransitionAllowed(booking.status, BookingStatus.CANCELLED);
    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepository.save(booking);
  }

  private assertTransitionAllowed(
    from: BookingStatus,
    to: BookingStatus,
  ): void {
    if (!ALLOWED_STATUS_TRANSITIONS[from].includes(to)) {
      throw new ConflictException(
        `Booking cannot transition from ${from} to ${to}`,
      );
    }
  }

  private assertNotInPast(bookingDate: string, bookingTime: string): void {
    const bookingDateTime = new Date(`${bookingDate}T${bookingTime}:00`);
    if (bookingDateTime.getTime() < Date.now()) {
      throw new BadRequestException(
        'bookingDate/bookingTime cannot be in the past',
      );
    }
  }

  private async assertNoDuplicate(
    serviceId: string,
    bookingDate: string,
    bookingTime: string,
  ): Promise<void> {
    const existing = await this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.serviceId = :serviceId', { serviceId })
      .andWhere('booking.bookingDate = :bookingDate', { bookingDate })
      .andWhere('booking.bookingTime = :bookingTime', { bookingTime })
      .andWhere('booking.status != :cancelled', {
        cancelled: BookingStatus.CANCELLED,
      })
      .getOne();

    if (existing) {
      throw new ConflictException(
        'This service is already booked for the selected date and time',
      );
    }
  }
}
