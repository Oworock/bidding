import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { RegisterUserDto, LoginUserDto, UserRole } from '@auctiox/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterUserDto & { tenantDomain?: string }) {
    // 1. Resolve tenant or create default tenant if none exists
    const domain = dto.tenantDomain || 'auctiox.com';
    let tenant = await this.prisma.tenant.findUnique({
      where: { domain }
    });

    if (!tenant) {
      tenant = await this.prisma.tenant.create({
        data: {
          name: 'AuctioX Global',
          domain,
          configuration: {}
        }
      });
    }

    // 2. Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });

    if (existingUser) {
      throw new BadRequestException('Email is already registered');
    }

    // 3. Hash password
    const passwordHash = await bcrypt.hash(dto.password, 10);

    // 4. Create user
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name,
        role: dto.role || UserRole.BUYER,
        tenantId: tenant.id
      }
    });

    // 5. Generate token
    const token = this.generateToken(user);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        kycVerified: user.kycVerified
      }
    };
  }

  async login(dto: LoginUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = this.generateToken(user);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        kycVerified: user.kycVerified
      }
    };
  }

  private generateToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId
    };
    return this.jwtService.sign(payload);
  }

  async validateUserToken(token: string) {
    try {
      const decoded = this.jwtService.verify(token);
      return decoded;
    } catch (err) {
      return null;
    }
  }
}
