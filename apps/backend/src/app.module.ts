import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { AuctionModule } from './auction/auction.module.js';
import { BidModule } from './bid/bid.module.js';
import { PaymentModule } from './payment/payment.module.js';
import { AIModule } from './ai/ai.module.js';
import { PrismaService } from './prisma.service.js';
import { RedisService } from './redis.service.js';
import { SocketGateway } from './socket.gateway.js';

@Module({
  imports: [
    AuthModule,
    AuctionModule,
    BidModule,
    PaymentModule,
    AIModule,
  ],
  providers: [
    PrismaService,
    RedisService,
    SocketGateway,
  ],
  exports: [
    PrismaService,
    RedisService,
    SocketGateway,
  ],
})
export class AppModule {}
