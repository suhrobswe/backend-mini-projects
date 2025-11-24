import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  UseGuards,
  Res,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { AccessRoles } from 'src/common/enum/roles.enum';
import { SignInDto } from 'src/common/dto/signIn.dto';
import type { Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { QueryPaginationDto } from 'src/common/dto/query-pagination.dto';
import { ILike, Repository } from 'typeorm';
import { ForgetPassDto } from 'src/common/dto/forget-password.dto';
import { Admin } from 'src/core/entity/admin.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfirmForgotPasswordDto } from 'src/common/dto/confirm-pass.dto';
import { VerifyOtpDto } from 'src/common/dto/verify-dto';
import { MailService } from 'src/common/mail/mail.service';
import { AuthGuard } from 'src/common/guard/auth.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { CookieGetter } from 'src/common/decorator/get-cooki.decorator';
import { GetRequestUser } from 'src/common/decorator/get-request-user.decorator';
import type { IToken } from 'src/common/interface/token.interface';
@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly authService: AuthService,
    private readonly emailService: MailService,
    @InjectRepository(Admin) private readonly adminRepo: Repository<Admin>,
  ) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN)
  @Post()
  @ApiBearerAuth()
  create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.createAdmin(createAdminDto);
  }

  @Post('signin')
  @ApiOperation({ summary: 'Admin login (get tokens)' })
  @ApiResponse({
    status: HttpStatus.OK,
    schema: {
      example: {
        accessToken: 'jwt_token_here',
        refreshToken: 'refresh_token_here',
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    schema: {
      example: { message: 'Invalid credentials', error: 'Unauthorized' },
    },
  })
  signIn(
    @Body() signInDto: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.adminService.signIn(signInDto, res);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN)
  @Get()
  @ApiBearerAuth()
  findAll() {
    return this.adminService.findAll({
      where: { role: AccessRoles.ADMIN, isDeleted: false },
      order: { createdAt: 'DESC' },
      select: { id: true, login: true, isActive: true },
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN)
  @Get('pagination')
  @ApiBearerAuth()
  findAllWithPagination(@Query() queryDto: QueryPaginationDto) {
    const { query, page, limit } = queryDto;
    const where = query
      ? {
          login: ILike(`%${query}%`),
          role: AccessRoles.ADMIN,
          isDeleted: false,
        }
      : { role: AccessRoles.ADMIN, isDeleted: false };

    return this.adminService.findAllWithPagination({
      where,
      order: { createdAt: 'DESC' },
      select: { id: true, login: true, isActive: true },
      skip: page,
      take: limit,
    });
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN, 'ID')
  @Get(':id')
  @ApiBearerAuth()
  findOne(@Param('id') id: string) {
    return this.adminService.findOneById(+id, {
      where: {
        role: AccessRoles.ADMIN,
      },
    });
  }

  @Post('token')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get new access token via refresh token' })
  @ApiResponse({
    status: HttpStatus.OK,
    schema: { example: { accessToken: 'new_access_token' } },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    schema: {
      example: { message: 'Invalid refresh token', error: 'Unauthorized' },
    },
  })
  newToken(@CookieGetter('adminToken') token: string) {
    return this.authService.newToken(this.adminService.getRepository, token);
  }

  @Post('signout')
  @ApiBearerAuth()
  signOut(
    @CookieGetter('adminToken') token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.signOut(
      this.adminService.getRepository,
      token,
      res,
      'adminToken',
    );
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN, 'ID')
  @Patch(':id')
  @ApiBearerAuth()
  update(
    @Param('id') id: string,
    @Body() updateAdminDto: UpdateAdminDto,
    @GetRequestUser('user') user: IToken,
  ) {
    return this.adminService.updateAdmin(+id, updateAdminDto, user);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN)
  @Patch('delete/:id')
  @ApiBearerAuth()
  async softDelete(@Param('id') id: string) {
    await this.adminService.findOneById(+id);
    await this.adminService.getRepository.update({ id }, { isDeleted: true });
    return this.adminService.findOneById(+id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(AccessRoles.ADMIN)
  @Delete(':id')
  @ApiBearerAuth()
  remove(@Param('id') id: string) {
    return this.adminService.delete(+id);
  }

  @ApiOperation({ summary: 'forget-password' })
  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgetPassDto) {
    return this.adminService.forgotPassword(dto);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.adminService.verifyOtp(dto);
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ConfirmForgotPasswordDto) {
    return this.adminService.confirmForgotPassword(dto);
  }
}
