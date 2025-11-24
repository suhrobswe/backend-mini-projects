import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { AccessRoles } from 'src/common/enum/roles.enum';
import { config } from 'src/config';
import { Response } from 'express';
import type { AdminRepository } from 'src/core/repository/admin.repository';
import { SignInDto } from 'src/common/dto/signIn.dto';
import { Admin } from 'src/core/entity/admin.entity';
import { IToken } from 'src/common/interface/token.interface';
import { ConfirmForgotPasswordDto } from 'src/common/dto/confirm-pass.dto';
import { ForgetPassDto } from 'src/common/dto/forget-password.dto';
import { VerifyOtpDto } from 'src/common/dto/verify-dto';
import { BaseService } from 'src/infrastructure/base/base.service';
import { CryptoService } from 'src/common/bcrypt/Crypto';
import { TokenService } from 'src/common/token/token';
import { MailService } from 'src/common/mail/mail.service';
import { getSuccessRes } from 'src/common/util/get-success-res';

@Injectable()
export class AdminService extends BaseService<
  CreateAdminDto,
  UpdateAdminDto,
  Admin
> {
  constructor(
    @InjectRepository(Admin) private readonly adminRepo: AdminRepository,
    private readonly crypto: CryptoService,
    private readonly tokenService: TokenService,
    private readonly mailerService: MailService,
  ) {
    super(adminRepo);
  }

  async onModuleInit(): Promise<void> {
    try {
      const existsSuperadmin = await this.adminRepo.findOne({
        where: { role: AccessRoles.ADMIN },
      });

      if (!existsSuperadmin) {
        const hashedPassword = await this.crypto.encrypt(config.ADMIN_PASSWORD);
        const superadmin = this.adminRepo.create({
          login: config.ADMIN_LOGIN,
          password: hashedPassword,
          role: AccessRoles.ADMIN,
          isActive: true,
        });
        await this.adminRepo.save(superadmin);
        console.log('Super admin created successfully');
      }
    } catch (error) {
      throw new InternalServerErrorException('Failed to create super admin');
    }
  }

  async createAdmin(createAdminDto: CreateAdminDto) {
    const { login, password, email } = createAdminDto;

    const existslogin = await this.adminRepo.findOne({
      where: { login },
    });
    if (existslogin) throw new ConflictException('login already exists');

    if (email) {
      const existsEmail = await this.adminRepo.findOne({ where: { email } });
      if (existsEmail) throw new ConflictException('Email already exists');
    }

    const hashedPassword = await this.crypto.encrypt(password);
    const newAdmin = this.adminRepo.create({
      login,
      password: hashedPassword,
      email,
      role: AccessRoles.ADMIN,
    });

    await this.adminRepo.save(newAdmin);
    return getSuccessRes(newAdmin, 201, 'Admin created successfully');
  }

  async updateAdmin(id: number, updateAdminDto: UpdateAdminDto, user: IToken) {
    const { login, password, email, isActive } = updateAdminDto;

    const admin = await this.adminRepo.findOne({ where: { id } });
    if (!admin) throw new NotFoundException('Admin not found');

    if (login) {
      const existslogin = await this.adminRepo.findOne({
        where: { login },
      });
      if (existslogin && existslogin.id !== id)
        throw new ConflictException('login already exists');
    }

    if (email) {
      const existsEmail = await this.adminRepo.findOne({ where: { email } });
      if (existsEmail && existsEmail.id !== id)
        throw new ConflictException('Email already exists');
    }

    let hashedPassword = admin.password;
    let is_active = admin.isActive;

    if (user.role === AccessRoles.ADMIN) {
      if (password) hashedPassword = await this.crypto.encrypt(password);
      if (typeof isActive === 'boolean') is_active = isActive;
    }

    const updateData: any = {};
    if (login) updateData.login = login;
    if (email) updateData.email = email;
    updateData.password = hashedPassword;
    updateData.isActive = is_active;

    await this.adminRepo.update(id, updateData);
    return this.getRepository.findOne({ where: { id } });
  }

  async signIn(signInDto: SignInDto, res: Response) {
    const { login, password } = signInDto;
    const admin = await this.adminRepo.findOne({ where: { login } });
    if (!admin) throw new BadRequestException('login or password incorrect');

    const isMatchPassword = await this.crypto.decrypt(password, admin.password);
    if (!isMatchPassword)
      throw new BadRequestException('login or password incorrect');

    const payload: IToken = {
      id: admin.id,
      isActive: admin.isActive,
      role: admin.role,
    };

    const accessToken = await this.tokenService.accessToken(payload);
    const refreshToken = await this.tokenService.refreshToken(payload);

    await this.tokenService.writeCookie(res, 'adminToken', refreshToken, 15);

    return getSuccessRes({ token: accessToken }, 200, 'Login successful');
  }

  async forgotPassword(dto: ForgetPassDto) {
    const admin = await this.adminRepo.findOne({ where: { email: dto.email } });
    if (!admin) throw new NotFoundException('Admin with this email not found');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    admin.otpCode = otp;
    admin.otpExpiresAt = new Date(Date.now() + 1000 * 60 * 5);
    await this.adminRepo.save(admin);

    await this.mailerService.sendMail(
      admin.email,
      'Password Reset OTP',
      `Your OTP code is: ${otp}`,
    );

    return { message: 'OTP sent to email successfully' };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const admin = await this.adminRepo.findOne({ where: { email: dto.email } });
    if (!admin) throw new NotFoundException('Admin with this email not found');

    if (!admin.otpCode || !admin.otpExpiresAt)
      throw new BadRequestException('OTP not found, please request a new one');

    if (admin.otpExpiresAt < new Date())
      throw new UnauthorizedException('OTP expired');

    if (admin.otpCode !== dto.otp)
      throw new UnauthorizedException('OTP incorrect');

    return { message: 'OTP verified successfully' };
  }

  async confirmForgotPassword(dto: ConfirmForgotPasswordDto) {
    const admin = await this.adminRepo.findOne({ where: { email: dto.email } });
    if (!admin) throw new NotFoundException('Admin with this email not found');

    if (
      !admin.otpCode ||
      !admin.otpExpiresAt ||
      admin.otpExpiresAt < new Date()
    )
      throw new UnauthorizedException('OTP expired or incorrect');

    const hashedPassword = await this.crypto.encrypt(dto.newPassword);
    admin.password = hashedPassword;
    admin.otpCode = null;
    admin.otpExpiresAt = null;
    await this.adminRepo.save(admin);

    return { message: 'Password reset successfully' };
  }
}
