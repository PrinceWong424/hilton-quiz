/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Reservation,
  ReservationDocument,
  ReservationStatus,
} from './schemas/reservation.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationFilterDto } from './dto/reservation-filter.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name)
    private reservationModel: Model<ReservationDocument>,
  ) {}

  // 创建预订
  async create(
    createReservationDto: CreateReservationDto,
  ): Promise<Reservation> {
    const { arrivalTime, tableSize, userId } = createReservationDto;

    // 验证预订时间
    const arrivalDate = new Date(arrivalTime);
    const currentDate = new Date();

    if (arrivalDate <= currentDate) {
      throw new BadRequestException('预订时间不能是过去时间');
    }

    // 验证桌位大小
    if (tableSize < 1 || tableSize > 20) {
      throw new BadRequestException('桌位大小必须在1-20人之间');
    }

    return this.reservationModel.create({
      ...createReservationDto,
      userId: new Types.ObjectId(userId),
      status: ReservationStatus.REQUESTED,
    });
  }

  // 获取所有预订（支持筛选）
  async findAll(filter?: ReservationFilterDto): Promise<Reservation[]> {
    const query: any = {};

    if (filter?.status) {
      query.status = filter.status;
    }

    // 日期筛选
    if (filter?.startDate || filter?.endDate) {
      query.arrivalTime = {};

      if (filter.startDate) {
        query.arrivalTime.$gte = new Date(filter.startDate);
      }

      if (filter.endDate) {
        query.arrivalTime.$lte = new Date(filter.endDate);
      }
    }

    const result = await this.reservationModel
      .find(query)
      .populate('userId', 'name email phone')
      .sort({ arrivalTime: 1 })
      .exec();

    return result;
  }

  // 根据用户ID获取预订
  async findByUserId(userId: string): Promise<Reservation[]> {
    if (!userId) {
      return [];
    }

    return this.reservationModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ arrivalTime: -1 })
      .exec();
  }

  // 根据ID获取预订
  async findById(id: string): Promise<Reservation> {
    const reservation = await this.reservationModel
      .findById(id)
      .populate('userId', 'name email phone')
      .exec();

    if (!reservation) {
      throw new NotFoundException('预订不存在');
    }

    return reservation;
  }

  // 更新预订
  async update(
    id: string,
    updateReservationDto: UpdateReservationDto,
  ): Promise<Reservation> {
    // 如果更新包含 arrivalTime，需要进行验证
    if (updateReservationDto.arrivalTime) {
      // 验证预订时间（不能是过去时间）
      const arrivalDate = new Date(updateReservationDto.arrivalTime);
      const currentDate = new Date();

      if (arrivalDate <= currentDate) {
        throw new BadRequestException('预订时间不能是过去时间');
      }
    }

    // 如果更新包含 tableSize，需要进行验证
    if (updateReservationDto.tableSize) {
      if (
        updateReservationDto.tableSize < 1 ||
        updateReservationDto.tableSize > 20
      ) {
        throw new BadRequestException('桌位大小必须在1-20人之间');
      }
    }

    const reservation = await this.reservationModel.findByIdAndUpdate(
      id,
      { ...updateReservationDto, updatedAt: new Date() },
      { new: true },
    );

    if (!reservation) {
      throw new NotFoundException('预订不存在');
    }

    return reservation;
  }

  // 更新预订状态
  async updateStatus(
    id: string,
    status: ReservationStatus,
  ): Promise<Reservation> {
    const reservation = await this.reservationModel.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true },
    );

    if (!reservation) {
      throw new NotFoundException('预订不存在');
    }

    return reservation;
  }

  // 删除预订
  async remove(id: string): Promise<void> {
    const result = await this.reservationModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('预订不存在');
    }
  }

  // 根据用户ID删除预订
  async removeByUserId(userId: string, reservationId: string): Promise<void> {
    const result = await this.reservationModel.deleteOne({
      _id: reservationId,
      userId: new Types.ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new NotFoundException('预订不存在或无权限删除');
    }
  }

  // 根据用户ID更新预订
  async updateByUserId(
    userId: string,
    reservationId: string,
    updateReservationDto: Partial<UpdateReservationDto>,
  ): Promise<Reservation> {
    // 如果更新包含 arrivalTime，需要进行验证
    if (updateReservationDto.arrivalTime) {
      // 验证预订时间（不能是过去时间）
      const arrivalDate = new Date(updateReservationDto.arrivalTime);
      const currentDate = new Date();

      if (arrivalDate <= currentDate) {
        throw new BadRequestException('预订时间不能是过去时间');
      }
    }

    // 如果更新包含 tableSize，需要进行验证
    if (updateReservationDto.tableSize) {
      if (
        updateReservationDto.tableSize < 1 ||
        updateReservationDto.tableSize > 20
      ) {
        throw new BadRequestException('桌位大小必须在1-20人之间');
      }
    }

    // 构建查询条件
    const query = { _id: reservationId, userId: new Types.ObjectId(userId) };

    // 构建更新数据
    const updateData = { ...updateReservationDto, updatedAt: new Date() };

    const reservation = await this.reservationModel.findOneAndUpdate(
      query,
      updateData,
      { new: true },
    );

    if (!reservation) {
      throw new NotFoundException('预订不存在或无权限更新');
    }

    return reservation;
  }

  // 取消预订
  async cancel(reservationId: string, userId: string): Promise<Reservation> {
    const reservation = await this.reservationModel.findById(reservationId);

    if (!reservation) {
      throw new NotFoundException('预订不存在');
    }

    // 检查用户权限
    if (
      !reservation.userId ||
      !userId ||
      reservation.userId.toString() !== userId
    ) {
      throw new BadRequestException('无权限取消此预订');
    }

    const updatedReservation = await this.reservationModel
      .findByIdAndUpdate(
        reservationId,
        { status: ReservationStatus.CANCELLED, updatedAt: new Date() },
        { new: true },
      )
      .exec();

    if (!updatedReservation) {
      throw new NotFoundException('预订更新失败');
    }

    return updatedReservation;
  }

  // 根据用户查找预订
  async findByUser(userId: string): Promise<Reservation[]> {
    return this.reservationModel
      .find({ userId })
      .sort({ arrivalTime: -1 })
      .exec();
  }
}
