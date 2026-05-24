import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service.js';
import { PrismaService } from '../prisma.service.js';

@Module({
  providers: [PaymentService, PrismaService],
  exports: [PaymentService],
})
export class PaymentModule {}
