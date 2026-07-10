import { ConflictException, UnauthorizedException } from '@nestjs/common';

export class DuplicateEmailException extends ConflictException {
  constructor(email: string) {
    super(`An account with the email "${email}" already exists`);
  }
}

export class InvalidCredentialsException extends UnauthorizedException {
  constructor() {
    super('Invalid email or password');
  }
}

export class BookingSlotTakenException extends ConflictException {
  constructor() {
    super('This service is already booked for the selected date and time');
  }
}

export class InvalidBookingTransitionException extends ConflictException {
  constructor(from: string, to: string) {
    super(`Booking cannot transition from ${from} to ${to}`);
  }
}
