import {
  Resolver,
  Query,
  Mutation,
  Args,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import {
  IsString,
  IsEmail,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsMongoId,
  IsOptional,
} from 'class-validator';
import { ReservationsService } from './reservations.service';
import { Reservation, ReservationStatus } from './schemas/reservation.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationFilterDto } from './dto/reservation-filter.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole } from '../users/schemas/user.schema';
import { ObjectType, Field, ID, InputType, Int } from '@nestjs/graphql';

@ObjectType()
export class ReservationType {
  @Field(() => ID)
  _id: string;

  @Field({ nullable: true })
  userId?: string;

  @Field()
  guestName: string;

  @Field()
  guestPhone: string;

  @Field()
  guestEmail: string;

  @Field(() => Date)
  arrivalTime: Date;

  @Field(() => Int)
  tableSize: number;

  @Field(() => String)
  status: ReservationStatus;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

@InputType()
export class CreateReservationInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsMongoId({ message: 'ID格式不正确' })
  userId?: string;

  @Field()
  @IsString({ message: '客人姓名必须是字符串' })
  guestName: string;

  @Field()
  @IsString({ message: '客人电话必须是字符串' })
  guestPhone: string;

  @Field()
  @IsEmail({}, { message: '邮箱格式不正确' })
  guestEmail: string;

  @Field(() => String)
  @IsDateString({}, { message: '到达时间格式不正确' })
  arrivalTime: string;

  @Field(() => Int)
  @IsInt({ message: '桌位大小必须是整数' })
  @Min(1, { message: '桌位大小至少为1' })
  @Max(20, { message: '桌位大小最多为20' })
  tableSize: number;
}

@InputType()
export class UpdateReservationInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString({ message: '姓名必须是字符串' })
  guestName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString({ message: '电话必须是字符串' })
  guestPhone?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  guestEmail?: string;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  arrivalTime?: Date;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt({ message: '桌位大小必须是整数' })
  @Min(1, { message: '桌位大小至少为1' })
  @Max(20, { message: '桌位大小最多为20' })
  tableSize?: number;

  @Field(() => ReservationStatus, { nullable: true })
  @IsOptional()
  status?: ReservationStatus;
}

@InputType()
export class ReservationFilterInput {
  @Field(() => ReservationStatus, { nullable: true })
  @IsOptional()
  status?: ReservationStatus;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  startDate?: Date;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  endDate?: Date;
}

@Resolver(() => ReservationType)
export class ReservationsResolver {
  constructor(private readonly reservationsService: ReservationsService) {}

  @ResolveField(() => String, { nullable: true })
  userId(@Parent() reservation: Reservation): string | null {
    return reservation.userId ? reservation.userId.toString() : null;
  }

  // 创建预订
  @Mutation(() => ReservationType)
  @UseGuards(JwtAuthGuard)
  async createReservation(
    @Args('input') input: CreateReservationInput,
    @CurrentUser() user: User,
  ): Promise<Reservation> {
    // 将字符串类型的arrivalTime转换为Date对象
    const arrivalTimeDate = new Date(input.arrivalTime);

    // 验证转换后的日期是否有效
    if (!input.arrivalTime || isNaN(arrivalTimeDate.getTime())) {
      throw new Error(`时间错误: ${input.arrivalTime}`);
    }

    // 将GraphQL输入转换为DTO
    const createReservationDto: CreateReservationDto = {
      ...input,
      arrivalTime: arrivalTimeDate,
      userId: user._id.toString(),
    };

    return this.reservationsService.create(createReservationDto);
  }

  // 获取所有预订
  @Query(() => [ReservationType])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  async getAllReservations(
    @Args('filter', { type: () => ReservationFilterInput, nullable: true })
    filter?: ReservationFilterInput,
  ): Promise<Reservation[]> {
    // 处理筛选参数

    // 只有当filter存在且不为空对象时才处理
    let filterDto: ReservationFilterDto | undefined = undefined;

    if (filter && Object.keys(filter).length > 0) {
      filterDto = {
        status:
          filter.status && filter.status !== null ? filter.status : undefined,
        startDate: filter.startDate ? filter.startDate : undefined,
        endDate: filter.endDate ? filter.endDate : undefined,
      };

      // 移除undefined的属性
      Object.keys(filterDto).forEach((key) => {
        if (filterDto![key] === undefined) {
          delete filterDto![key];
        }
      });

      // 如果处理后的filterDto为空，则设为undefined
      if (Object.keys(filterDto).length === 0) {
        filterDto = undefined;
      }
    }

    const result = await this.reservationsService.findAll(filterDto);

    return result;
  }

  // 获取用户的预订
  @Query(() => [ReservationType])
  @UseGuards(JwtAuthGuard)
  async getMyReservations(@CurrentUser() user: User): Promise<Reservation[]> {
    return this.reservationsService.findByUserId(user._id.toString());
  }

  // 更新预订
  @Mutation(() => ReservationType)
  @UseGuards(JwtAuthGuard)
  async updateReservation(
    @Args('id') id: string,
    @Args('input', { type: () => UpdateReservationInput })
    input: UpdateReservationInput,
    @CurrentUser() user: User,
  ): Promise<Reservation> {
    const updateDto: UpdateReservationDto = {
      ...input,
      status: input.status,
    };

    let result: Reservation;

    // 如果是员工，可以更新所有预订；否则只能更新自己的
    if (user.role === UserRole.STAFF) {
      result = await this.reservationsService.update(id, updateDto);
    } else {
      // 客人只能更新基本信息，不能更改状态
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { status, ...guestUpdateDto } = updateDto;

      result = await this.reservationsService.updateByUserId(
        user._id.toString(),
        id,
        guestUpdateDto,
      );
    }

    return result;
  }

  // 删除预订
  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async deleteReservation(
    @Args('id') id: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    // 如果是员工，可以删除所有预订；否则只能删除自己的
    if (user.role === UserRole.STAFF) {
      await this.reservationsService.remove(id);
    } else {
      await this.reservationsService.removeByUserId(user._id.toString(), id);
    }
    return true;
  }

  // 确认预订
  @Mutation(() => ReservationType)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STAFF)
  async approveReservation(@Args('id') id: string): Promise<Reservation> {
    return this.reservationsService.update(id, {
      status: ReservationStatus.APPROVED,
    });
  }

  // 拒绝预订
  @Mutation(() => ReservationType)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STAFF)
  async cancelReservation(@Args('id') id: string): Promise<Reservation> {
    return this.reservationsService.update(id, {
      status: ReservationStatus.CANCELLED,
    });
  }

  // 完成预订
  @Mutation(() => ReservationType)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STAFF)
  async completeReservation(@Args('id') id: string): Promise<Reservation> {
    return this.reservationsService.update(id, {
      status: ReservationStatus.COMPLETED,
    });
  }
}
