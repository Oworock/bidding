import { Module } from '@nestjs/common';
import { AuctionService } from './auction.service.js';
import { AuctionController } from './auction.controller.js';
import { PrismaService } from '../prisma.service.js';
import { RedisService } from '../redis.service.js';

@Module({
  controllers: [AuctionController],
  providers: [AuctionService, PrismaService, RedisService],
  exports: [AuctionService],
})
export class AuctionModule {}
