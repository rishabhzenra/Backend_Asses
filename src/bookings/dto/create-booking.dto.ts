import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  customerName: string;

  @ApiProperty({ example: 'jane.doe@example.com' })
  @IsEmail()
  customerEmail: string;

  @ApiProperty({ example: '+1-555-0100' })
  @IsString()
  @Matches(/^[+()\-.\s\d]{7,20}$/, {
    message: 'customerPhone must be a valid phone number',
  })
  customerPhone: string;

  @ApiProperty({ description: 'ID of the service being booked' })
  @IsUUID()
  serviceId: string;

  @ApiProperty({
    example: '2026-08-01',
    description: 'Date in YYYY-MM-DD format',
  })
  @IsDateString({ strict: true })
  bookingDate: string;

  @ApiProperty({
    example: '14:30',
    description: '24-hour time in HH:mm format',
  })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'bookingTime must be in 24-hour HH:mm format',
  })
  bookingTime: string;

  @ApiPropertyOptional({ example: 'Please call before arriving.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
