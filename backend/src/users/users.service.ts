import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  // 创建用户
  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, ...userData } = createUserDto;

    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('邮箱已被注册');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = new this.userModel({
      ...userData,
      email,
      password: hashedPassword,
      role: UserRole.GUEST,
    });

    return user.save();
  }

  // 根据邮箱查找用户
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  // 根据ID查找用户
  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).select('-password -__v');
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return user;
  }

  // 验证用户密码
  async validatePassword(
    user: UserDocument,
    password: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  // 创建账户
  async createStaffAccounts(): Promise<void> {
    // 检查是否已有用户数据
    const userCount = await this.userModel.countDocuments();
    if (userCount > 0) {
      return;
    }

    const staffAccounts = [
      {
        email: 'admin@hilton.com',
        password: '123456',
        name: '系统管理员',
        role: UserRole.ADMIN,
        phone: '4001234567',
      },
      {
        email: 'staff@hilton.com',
        password: '123456',
        name: '员工',
        role: UserRole.STAFF,
        phone: '4001234567',
      },
    ];

    const users: any[] = [];

    for (const account of staffAccounts) {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      users.push({
        email: account.email,
        password: hashedPassword,
        name: account.name,
        role: account.role,
        phone: account.phone,
      });
    }

    await this.userModel.insertMany(users);
  }
}
