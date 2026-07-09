import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { ObjectLiteral, Repository } from 'typeorm';
import { BookingsService } from './bookings.service';
import { Booking } from './booking.entity';
import { BookingStatus } from './enums/booking-status.enum';
import { ServicesService } from '../services/services.service';
import { Service } from '../services/service.entity';
import { CreateBookingDto } from './dto/create-booking.dto';

type MockRepo<T extends ObjectLiteral> = Partial<
  Record<keyof Repository<T>, jest.Mock>
>;

const createMockRepo = <T extends ObjectLiteral>(): MockRepo<T> => ({
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  createQueryBuilder: jest.fn(),
});

const activeService: Service = {
  id: 'service-1',
  title: 'Haircut',
  description: 'A haircut',
  duration: 30,
  price: 20,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('BookingsService', () => {
  let service: BookingsService;
  let bookingsRepository: MockRepo<Booking>;
  let servicesService: { findOne: jest.Mock };

  const futureDate = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  };

  const buildQueryBuilder = (existing: Booking | null) => ({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(existing),
  });

  beforeEach(async () => {
    bookingsRepository = createMockRepo<Booking>();
    servicesService = { findOne: jest.fn().mockResolvedValue(activeService) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: getRepositoryToken(Booking), useValue: bookingsRepository },
        { provide: ServicesService, useValue: servicesService },
      ],
    }).compile();

    service = module.get(BookingsService);
  });

  describe('create', () => {
    const baseDto: CreateBookingDto = {
      customerName: 'Jane Doe',
      customerEmail: 'jane@example.com',
      customerPhone: '+1-555-0100',
      serviceId: 'service-1',
      bookingDate: futureDate(),
      bookingTime: '10:00',
    };

    it('rejects a booking date/time in the past', async () => {
      bookingsRepository.createQueryBuilder!.mockReturnValue(
        buildQueryBuilder(null),
      );

      await expect(
        service.create({ ...baseDto, bookingDate: '2000-01-01' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects a booking against an inactive service', async () => {
      servicesService.findOne.mockResolvedValueOnce({
        ...activeService,
        isActive: false,
      });

      await expect(service.create(baseDto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects a duplicate booking for the same service/date/time', async () => {
      bookingsRepository.createQueryBuilder!.mockReturnValue(
        buildQueryBuilder({ id: 'existing' } as Booking),
      );

      await expect(service.create(baseDto)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('creates a booking with PENDING status when all rules pass', async () => {
      bookingsRepository.createQueryBuilder!.mockReturnValue(
        buildQueryBuilder(null),
      );
      bookingsRepository.create!.mockImplementation(
        (data: Partial<Booking>) => data,
      );
      bookingsRepository.save!.mockImplementation((data: Partial<Booking>) =>
        Promise.resolve({ id: 'booking-1', ...data }),
      );

      const result = await service.create(baseDto);

      expect(result.status).toBe(BookingStatus.PENDING);
      expect(bookingsRepository.save).toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    const pendingBooking = (): Booking =>
      ({ id: 'b1', status: BookingStatus.PENDING }) as Booking;

    it('allows PENDING -> CONFIRMED', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(pendingBooking());
      bookingsRepository.save!.mockImplementation((b) => Promise.resolve(b));

      const result = await service.updateStatus('b1', BookingStatus.CONFIRMED);
      expect(result.status).toBe(BookingStatus.CONFIRMED);
    });

    it('rejects CANCELLED -> COMPLETED', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 'b1',
        status: BookingStatus.CANCELLED,
      } as Booking);

      await expect(
        service.updateStatus('b1', BookingStatus.COMPLETED),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('rejects COMPLETED -> any status', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 'b1',
        status: BookingStatus.COMPLETED,
      } as Booking);

      await expect(
        service.updateStatus('b1', BookingStatus.CONFIRMED),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('cancel', () => {
    it('cancels a PENDING booking', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 'b1',
        status: BookingStatus.PENDING,
      } as Booking);
      bookingsRepository.save!.mockImplementation((b) => Promise.resolve(b));

      const result = await service.cancel('b1');
      expect(result.status).toBe(BookingStatus.CANCELLED);
    });

    it('rejects cancelling an already COMPLETED booking', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 'b1',
        status: BookingStatus.COMPLETED,
      } as Booking);

      await expect(service.cancel('b1')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });
});
