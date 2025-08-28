import { IsOptional, IsEnum, IsDate } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ReservationStatus } from '../schemas/reservation.schema';

export class ReservationFilterDto {
  @ApiProperty({
    description: '预订状态筛选',
    enum: ReservationStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(ReservationStatus, { message: '预订状态值无效' })
  status?: ReservationStatus;

  @ApiProperty({
    description: '日期',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate({ message: '请输入日期格式' })
  startDate?: Date;

  @ApiProperty({
    description: '结束日期',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate({ message: '请输入有效的结束日期格式' })
  endDate?: Date;
}
