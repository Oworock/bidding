import { Controller, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { BidService } from './bid.service.js';
import { PlaceBidDto } from '@auctiox/common';
import { JwtService } from '@nestjs/jwt';

@Controller('bids')
export class BidController {
  constructor(
    private readonly bidService: BidService,
    private readonly jwtService: JwtService
  ) {}

  @Post()
  async placeBid(
    @Headers('authorization') authHeader: string,
    @Body() dto: PlaceBidDto
  ) {
    if (!authHeader) {
      throw new BadRequestException('Authorization header is required');
    }
    const token = authHeader.replace('Bearer ', '');
    try {
      const decoded = this.jwtService.verify(token);
      return this.bidService.placeBid(decoded.sub, decoded.name, dto);
    } catch (err) {
      throw new BadRequestException('Invalid authorization token');
    }
  }
}
