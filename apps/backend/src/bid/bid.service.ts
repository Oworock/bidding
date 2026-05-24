import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { RedisService } from '../redis.service.js';
import { SocketGateway } from '../socket.gateway.js';
import { PlaceBidDto, BidStatus } from '@auctiox/common';
import { randomUUID } from 'crypto';

@Injectable()
export class BidService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    private readonly socketGateway: SocketGateway
  ) {}

  async placeBid(bidderId: string, bidderName: string, dto: PlaceBidDto) {
    // 1. Fetch auction config to read current database settings
    const auction = await this.prisma.auction.findUnique({
      where: { id: dto.auctionId }
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    const bidId = randomUUID();

    // 2. Process the bid via atomic Lua script execution in Redis
    const result = await this.redisService.executeBid(
      dto.auctionId,
      bidId,
      bidderId,
      bidderName,
      dto.amount,
      auction.antiSnipingDurationSecs,
      auction.antiSnipingExtensionSecs
    );

    if (!result.success) {
      throw new BadRequestException(`Bid placement rejected: ${result.error}`);
    }

    const newEndTime = new Date(result.newEndTime! * 1000);

    // 3. Persist bid record to PostgreSQL asynchronously (simulated write-behind queue)
    // We execute this immediately here but in production we can push to Kafka or run in a background task
    const bidRecord = await this.prisma.bid.create({
      data: {
        id: bidId,
        auctionId: dto.auctionId,
        bidderId,
        amount: dto.amount,
        isProxy: dto.isProxy,
        maxProxyAmount: dto.maxProxyAmount || null,
        status: BidStatus.ACCEPTED
      }
    });

    // 4. Update the auction state (highest bid + potential end time extension) in database
    await this.prisma.auction.update({
      where: { id: dto.auctionId },
      data: {
        currentHighestBid: dto.amount,
        highestBidderId: bidderId,
        endTime: newEndTime
      }
    });

    // 5. Broadcast real-time updates over WebSockets
    const broadcastPayload = {
      bidId,
      auctionId: dto.auctionId,
      bidderId,
      bidderName,
      amount: dto.amount,
      newEndTime: newEndTime.toISOString(),
      timestamp: new Date().toISOString()
    };

    this.socketGateway.broadcastBidUpdate(dto.auctionId, broadcastPayload);

    if (result.extended) {
      this.socketGateway.broadcastAuctionStatus(dto.auctionId, 'EXTENDED');
    }

    return {
      success: true,
      bid: bidRecord,
      newEndTime: newEndTime.toISOString(),
      extended: result.extended
    };
  }
}
