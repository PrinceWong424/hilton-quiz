import {
  IsString,
  IsEmail,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsMongoId,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateReservationDto {
  @ApiProperty({
    description: '用户ID',
  })
  @IsMongoId({ message: '用户ID格式不正确' })
  userId: string;

  @ApiProperty({ description: '客人姓名', example: '用户' })
  @IsString({ message: '客人姓名必须是字符串' })
  guestName: string;

  @ApiProperty({ description: '客人电话', example: '13800000000' })
  @IsString({ message: '客人电话必须是字符串' })
  guestPhone: string;

  @ApiProperty({ description: '客人邮箱', example: 'guest@example.com' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  guestEmail: string;

  @ApiProperty({ description: '到达时间', example: '2024-01-15T19:00:00.000Z' })
  @IsDateString({}, { message: '请输入有效的日期时间格式' })
  arrivalTime: Date;

  @ApiProperty({
    description: '人数',
    example: 4,
    minimum: 1,
    maximum: 20,
  })
  @Type(() => Number)
  @IsInt({ message: '桌位大小必须是整数' })
  @Min(1, { message: '桌位大小至少为1人' })
  @Max(20, { message: '桌位大小最多为20人' })
  tableSize: number;
}
