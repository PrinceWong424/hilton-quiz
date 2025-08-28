import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';

// 用户角色枚举
export enum UserRole {
  GUEST = 'guest',
  STAFF = 'staff',
  ADMIN = 'admin',
}

// 注册 GraphQL 枚举
registerEnumType(UserRole, {
  name: 'UserRole',
  description: '用户角色',
});

// MongoDB 文档类型
export type UserDocument = User & Document;

@ObjectType()
@Schema({ timestamps: true })
export class User {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Field(() => String)
  @Prop({ required: true })
  name: string;

  @Field(() => UserRole)
  @Prop({ required: true, enum: UserRole, default: UserRole.GUEST })
  role: UserRole;

  @Field(() => String)
  @Prop({ required: true })
  phone: string;

  @Field(() => Date)
  @Prop({ default: Date.now })
  createdAt: Date;

  @Field(() => Date)
  @Prop({ default: Date.now })
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
