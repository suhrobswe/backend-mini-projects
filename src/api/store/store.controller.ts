import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  UseGuards,
  Query,
} from '@nestjs/common';
import { StoreService } from './store.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import type { Response } from 'express';
import { AccessRoles } from 'src/common/enum/roles.enum';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { AuthGuard } from 'src/common/guard/auth.guard';
import { QueryPaginationDto } from 'src/common/dto/query-pagination.dto';
import { ILike } from 'typeorm';
import { ConfirmForgotPasswordDto } from 'src/common/dto/confirm-pass.dto';
import { VerifyOtpDto } from 'src/common/dto/verify-dto';
import { ForgetPassDto } from 'src/common/dto/forget-password.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { SignInDto } from 'src/common/dto/signIn.dto';
@ApiTags('Store')
@Controller('store')
@UseGuards(AuthGuard, RolesGuard)
@Roles(AccessRoles.ADMIN)
@ApiBearerAuth()
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Post()
  create(@Body() createStoreDto: CreateStoreDto) {
    return this.storeService.createStore(createStoreDto);
  }

  @Post('signin')
  signIn(
    @Body() signInDto: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.storeService.signIn(signInDto, res);
  }

  @Get()
  findAll() {
    return this.storeService.findAll();
  }

  @Get('pagination')
  async findAllWithPagination(@Query() queryDto: QueryPaginationDto) {
    const { query, limit, page } = queryDto;

    const where: any = {
      role: AccessRoles.STORE,
      isDeleted: false,
    };

    if (query) {
      where.login = ILike(`%${query}%`);
    }

    return this.storeService.findAllWithPagination({
      where,
      order: { createdAt: 'DESC' },
      select: { id: true, login: true, isActive: true },
      skip: page,
      take: limit,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storeService.findOneById(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateStoreDto: UpdateStoreDto) {
    return this.storeService.updateStore(+id, updateStoreDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.storeService.delete(+id);
  }

  @ApiOperation({ summary: 'forget-password' })
  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgetPassDto) {
    return this.storeService.forgotPassword(dto);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.storeService.verifyOtp(dto);
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ConfirmForgotPasswordDto) {
    return this.storeService.confirmForgotPassword(dto);
  }
}
