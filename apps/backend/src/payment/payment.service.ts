import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { TransactionStatus, EscrowStatus } from '@auctiox/database';

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async createEscrow(auctionId: string, buyerId: string, amount: number) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: { product: true }
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    // Process split payout / commission calculation (e.g. 5% platform fee)
    const commissionFee = amount * 0.05;
    const sellerPayout = amount - commissionFee;

    // Create transactional record
    const transaction = await this.prisma.transaction.create({
      data: {
        auctionId,
        buyerId,
        sellerId: auction.product.sellerId,
        amount,
        status: TransactionStatus.PENDING,
        paymentGatewayRef: `ch_${Math.random().toString(36).substring(7)}`,
        escrow: {
          create: {
            amount: sellerPayout,
            status: EscrowStatus.HELD,
            releaseDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Hold for 7 days
          }
        }
      },
      include: {
        escrow: true
      }
    });

    return transaction;
  }

  async releaseEscrow(escrowId: string) {
    const escrow = await this.prisma.escrow.findUnique({
      where: { id: escrowId }
    });

    if (!escrow) {
      throw new NotFoundException('Escrow not found');
    }

    return this.prisma.escrow.update({
      where: { id: escrowId },
      data: {
        status: EscrowStatus.RELEASED,
        releaseDate: new Date()
      }
    });
  }
}
