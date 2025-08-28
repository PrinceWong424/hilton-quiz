import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: '用户邮箱', example: 'user@example.com' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email: string;

  @ApiProperty({
    description: '用户密码',
    example: 'password123',
    minLength: 6,
  })
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度至少6位' })
  password: string;

  @ApiProperty({ description: '用户姓名', example: '用户' })
  @IsString({ message: '姓名必须是字符串' })
  name: string;

  @ApiProperty({
    description: '用户电话',
    example: '13888888888',
    required: false,
  })
  @IsOptional()
  @IsString({ message: '电话必须是字符串' })
  phone?: string;
}
