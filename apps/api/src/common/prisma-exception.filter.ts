import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

/** Maps common Prisma errors to proper HTTP responses instead of opaque 500s. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Unexpected database error';
    switch (exception.code) {
      case 'P2002':
        status = HttpStatus.CONFLICT;
        message = `A record with the same ${(exception.meta?.target as string[] | undefined)?.join(', ') ?? 'value'} already exists`;
        break;
      case 'P2025':
        status = HttpStatus.NOT_FOUND;
        message = 'Record not found';
        break;
      case 'P2003':
        status = HttpStatus.CONFLICT;
        message = 'This record is referenced by other data and cannot be changed or deleted';
        break;
    }
    res.status(status).json({ statusCode: status, message, error: HttpStatus[status] });
  }
}
