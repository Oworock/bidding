import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { RedisService } from '../redis.service.js';
import { CreateProductDto, CreateAuctionDto, AuctionStatus } from '@auctiox/common';

@Injectable()
export class AuctionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService
  ) {}

  async createProduct(sellerId: string, dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        sellerId,
        title: dto.title,
        description: dto.description,
        category: dto.category,
        images: dto.images
      }
    });
  }

  async createAuction(dto: CreateAuctionDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const existingAuction = await this.prisma.auction.findUnique({
      where: { productId: dto.productId }
    });

    if (existingAuction) {
      throw new BadRequestException('Product already has an auction configured');
    }

    const auction = await this.prisma.auction.create({
      data: {
        productId: dto.productId,
        type: dto.type,
        startingBid: dto.startingBid,
        reservePrice: dto.reservePrice || null,
        buyNowPrice: dto.buyNowPrice || null,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        status: AuctionStatus.DRAFT,
        antiSnipingDurationSecs: dto.antiSnipingDurationSecs,
        antiSnipingExtensionSecs: dto.antiSnipingExtensionSecs,
        currentHighestBid: dto.startingBid
      },
      include: {
        product: true
      }
    });

    return auction;
  }

  async activateAuction(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId }
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    const updatedAuction = await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: AuctionStatus.ACTIVE },
      include: { product: true }
    });

    // Seed the Redis cache for live bidding speed
    const endTimeUnix = Math.floor(new Date(updatedAuction.endTime).getTime() / 1000);
    await this.redisService.initializeAuctionCache(
      updatedAuction.id,
      updatedAuction.startingBid,
      endTimeUnix,
      AuctionStatus.ACTIVE
    );

    return updatedAuction;
  }

  async listActiveAuctions() {
    return this.prisma.auction.findMany({
      where: { status: AuctionStatus.ACTIVE },
      include: {
        product: true,
        highestBidder: {
          select: { id: true, name: true }
        }
      }
    });
  }

  async getAuctionDetails(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        product: true,
        highestBidder: {
          select: { id: true, name: true }
        },
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: {
            bidder: {
              select: { id: true, name: true }
            }
          }
        }
      }
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    return auction;
  }
}
