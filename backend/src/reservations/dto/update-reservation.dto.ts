import { PartialType } from '@nestjs/mapped-types';
import {
  IsOptional,
  IsString,
  IsEmail,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CreateReservationDto } from './create-reservation.dto';
import { ReservationStatus } from '../schemas/reservation.schema';

export class UpdateReservationDto extends PartialType(CreateReservationDto) {
  @ApiProperty({ description: '客人姓名', required: false })
  @IsOptional()
  @IsString()
  guestName?: string;

  @ApiProperty({ description: '客人手机号', required: false })
  @IsOptional()
  @IsString()
  guestPhone?: string;

  @ApiProperty({ description: '客人邮箱', required: false })
  @IsOptional()
  @IsEmail()
  guestEmail?: string;

  @ApiProperty({ description: '到达时间', required: false })
  @IsOptional()
  @IsDateString()
  arrivalTime?: Date;

  @ApiProperty({
    description: '桌位大小',
    minimum: 1,
    maximum: 20,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  tableSize?: number;

  @ApiProperty({
    description: '预订状态',
    enum: ReservationStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(ReservationStatus)
  status?: ReservationStatus;
}
