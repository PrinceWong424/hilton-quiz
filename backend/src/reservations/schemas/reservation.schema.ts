import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Field, ObjectType, registerEnumType, Int } from '@nestjs/graphql';
import { User } from '../../users/schemas/user.schema';

// 预订状态
export enum ReservationStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

registerEnumType(ReservationStatus, {
  name: 'ReservationStatus',
  description: '预订状态',
});

// MongoDB
export type ReservationDocument = Reservation & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Reservation {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Field(() => String)
  @Prop({ required: true })
  guestName: string;

  @Field(() => String)
  @Prop({ required: true })
  guestPhone: string;

  @Field(() => String)
  @Prop({ required: true })
  guestEmail: string;

  @Field(() => Date)
  @Prop({ required: true })
  arrivalTime: Date;

  @Field(() => Int)
  @Prop({ required: true, min: 1, max: 20 })
  tableSize: number;

  @Field(() => ReservationStatus)
  @Prop({
    required: true,
    enum: ReservationStatus,
    default: ReservationStatus.REQUESTED,
  })
  status: ReservationStatus;

  @Field(() => Date)
  @Prop({ default: Date.now })
  createdAt: Date;

  @Field(() => Date)
  @Prop({ default: Date.now })
  updatedAt: Date;

  // 关联用户信息（可选）
  @Field(() => User, { nullable: true })
  user?: User;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
