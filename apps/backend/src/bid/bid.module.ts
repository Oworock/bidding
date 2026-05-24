import { Module } from '@nestjs/common';
import { BidService } from './bid.service.js';
import { BidController } from './bid.controller.js';
import { PrismaService } from '../prisma.service.js';
import { RedisService } from '../redis.service.js';
import { SocketGateway } from '../socket.gateway.js';

@Module({
  controllers: [BidController],
  providers: [BidService, PrismaService, RedisService, SocketGateway],
  exports: [BidService],
})
export class BidModule {}
