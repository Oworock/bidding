import { Controller, Post, Get, Body, Param, Headers, BadRequestException } from '@nestjs/common';
import { AuctionService } from './auction.service.js';
import { CreateProductDto, CreateAuctionDto } from '@auctiox/common';
import { JwtService } from '@nestjs/jwt';

@Controller('auctions')
export class AuctionController {
  constructor(
    private readonly auctionService: AuctionService,
    private readonly jwtService: JwtService
  ) {}

  private getUserIdFromToken(authHeader: string): string {
    if (!authHeader) {
      throw new BadRequestException('Authorization header missing');
    }
    const token = authHeader.replace('Bearer ', '');
    try {
      const decoded = this.jwtService.verify(token);
      return decoded.sub;
    } catch (err) {
      throw new BadRequestException('Invalid authorization token');
    }
  }

  @Post('products')
  async createProduct(
    @Headers('authorization') authHeader: string,
    @Body() dto: CreateProductDto
  ) {
    const userId = this.getUserIdFromToken(authHeader);
    return this.auctionService.createProduct(userId, dto);
  }

  @Post()
  async createAuction(
    @Headers('authorization') authHeader: string,
    @Body() dto: CreateAuctionDto
  ) {
    this.getUserIdFromToken(authHeader); // Verify auth
    return this.auctionService.createAuction(dto);
  }

  @Post(':id/activate')
  async activateAuction(
    @Headers('authorization') authHeader: string,
    @Param('id') id: string
  ) {
    this.getUserIdFromToken(authHeader); // Verify auth
    return this.auctionService.activateAuction(id);
  }

  @Get('active')
  async listActiveAuctions() {
    return this.auctionService.listActiveAuctions();
  }

  @Get(':id')
  async getAuctionDetails(@Param('id') id: string) {
    return this.auctionService.getAuctionDetails(id);
  }
}
