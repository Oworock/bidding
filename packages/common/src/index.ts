import { z } from 'zod';

export enum UserRole {
  GUEST = 'GUEST',
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  AUCTIONEER = 'AUCTIONEER',
  VENDOR = 'VENDOR',
  MODERATOR = 'MODERATOR',
  SUPPORT = 'SUPPORT',
  FINANCE = 'FINANCE',
  SUPERADMIN = 'SUPERADMIN',
  ENTERPRISE = 'ENTERPRISE'
}

export enum AuctionType {
  ENGLISH = 'ENGLISH',     // Rising price, highest bid wins
  DUTCH = 'DUTCH',         // Falling price, first bidder wins
  SEALED_BID = 'SEALED',   // Bids hidden, highest bidder wins
  REVERSE = 'REVERSE',     // Seller competes to offer lowest price
  PENNY = 'PENNY',         // Bids increase price by $0.01, extends timer
  BUY_NOW = 'BUY_NOW'      // Fixed price purchase
}

export enum AuctionStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum BidStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  OUTBID = 'OUTBID',
  WON = 'WON'
}

// Validation schemas
export const RegisterUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.nativeEnum(UserRole).default(UserRole.BUYER)
});

export const LoginUserSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export const CreateProductSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string(),
  images: z.array(z.string().url()).min(1, 'At least one image is required')
});

export const CreateAuctionSchema = z.object({
  productId: z.string().uuid(),
  type: z.nativeEnum(AuctionType),
  startingBid: z.number().positive(),
  reservePrice: z.number().nonnegative().optional(),
  buyNowPrice: z.number().positive().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  antiSnipingDurationSecs: z.number().default(30),
  antiSnipingExtensionSecs: z.number().default(120)
});

export const PlaceBidSchema = z.object({
  auctionId: z.string().uuid(),
  amount: z.number().positive(),
  isProxy: z.boolean().default(false),
  maxProxyAmount: z.number().positive().optional()
});

export type RegisterUserDto = z.infer<typeof RegisterUserSchema>;
export type LoginUserDto = z.infer<typeof LoginUserSchema>;
export type CreateProductDto = z.infer<typeof CreateProductSchema>;
export type CreateAuctionDto = z.infer<typeof CreateAuctionSchema>;
export type PlaceBidDto = z.infer<typeof PlaceBidSchema>;

// Interfaces for WebSockets and real-time state synchronization
export interface BidEventPayload {
  bidId: string;
  auctionId: string;
  bidderId: string;
  bidderName: string;
  amount: number;
  newEndTime: string;
  timestamp: string;
}

export interface AuctionRoomState {
  auctionId: string;
  currentHighestBid: number;
  highestBidderId: string | null;
  highestBidderName: string | null;
  endTime: string;
  status: AuctionStatus;
  bidHistory: BidEventPayload[];
}
