import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Database-level safety net for the "no duplicate booking for the same
 * service/date/time" rule. It is a partial unique index so cancelled
 * bookings don't block re-booking the same slot. The application layer
 * (BookingsService.assertNoDuplicate) enforces the same rule up front to
 * return a friendly 409 instead of surfacing a raw constraint violation.
 */
export class AddUniqueActiveBookingSlotIndex1783621370304 implements MigrationInterface {
  name = 'AddUniqueActiveBookingSlotIndex1783621370304';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_active_booking_slot"
      ON "bookings" ("serviceId", "bookingDate", "bookingTime")
      WHERE "status" != 'CANCELLED'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_active_booking_slot"`);
  }
}
