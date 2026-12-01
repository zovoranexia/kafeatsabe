import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { LOCALE_CODES, toLocale } from '@kafe/shared';
import { ClientIp, Public } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { PublicService } from './public.service';

enum InquiryTypeDto {
  CONTACT = 'CONTACT',
  WHOLESALE = 'WHOLESALE',
  EXPORT = 'EXPORT',
}

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class CreateInquiryDto {
  @IsOptional() @IsEnum(InquiryTypeDto) type?: InquiryTypeDto;
  @trim() @IsString() @MinLength(2) @MaxLength(120) name: string;
  @trim() @IsEmail() @MaxLength(200) email: string;
  @trim() @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @trim() @IsOptional() @IsString() @MaxLength(120) company?: string;
  @trim() @IsOptional() @IsString() @MaxLength(80) country?: string;
  @trim() @IsString() @MinLength(5) @MaxLength(4000) message: string;
  @IsOptional() @IsIn(LOCALE_CODES as unknown as string[]) locale?: string;
  /** Honeypot — real users never fill this in. */
  @IsOptional() @IsString() @MaxLength(200) website?: string;
}

@ApiTags('public')
@Public()
@Controller('public')
export class PublicController {
  constructor(
    private readonly svc: PublicService,
    private readonly prisma: PrismaService,
  ) {}

  /** Everything the layout needs in one round trip: dictionary, scenes, site settings, locations. */
  @Get('bootstrap')
  bootstrap(@Query('locale') locale?: string) {
    return this.svc.bootstrap(toLocale(locale));
  }

  @Get('i18n/:locale')
  i18n(@Param('locale') locale: string) {
    return this.svc.dictionary(toLocale(locale));
  }

  @Get('scenes')
  scenes(@Query('locale') locale?: string) {
    return this.svc.scenes(toLocale(locale));
  }

  @Get('menu')
  menu(@Query('locale') locale?: string) {
    return this.svc.menu(toLocale(locale));
  }

  @Get('events')
  events(@Query('locale') locale?: string) {
    return this.svc.events(toLocale(locale));
  }

  @Get('locations')
  locations(@Query('locale') locale?: string) {
    return this.svc.locations(toLocale(locale));
  }

  @Get('services')
  services(@Query('locale') locale?: string) {
    return this.svc.services(toLocale(locale));
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('inquiries')
  @HttpCode(201)
  async createInquiry(@Body() dto: CreateInquiryDto, @ClientIp() ip?: string) {
    if (dto.website) return { ok: true }; // honeypot tripped: pretend success, store nothing
    await this.prisma.inquiry.create({
      data: {
        type: dto.type ?? 'CONTACT',
        name: dto.name,
        email: dto.email.toLowerCase(),
        phone: dto.phone || null,
        company: dto.company || null,
        country: dto.country || null,
        message: dto.message,
        locale: toLocale(dto.locale),
        ipAddress: ip,
      },
    });
    return { ok: true };
  }
}
