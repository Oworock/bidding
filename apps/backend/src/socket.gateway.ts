import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseFilters } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SocketGateway.name);

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    this.logger.log(`Client connecting: ${client.id}`);
    
    // Parse auth token from handshake query/headers
    const token = client.handshake.auth?.token || client.handshake.headers?.authorization;
    if (token) {
      try {
        const cleanToken = token.replace('Bearer ', '');
        const decoded = this.jwtService.verify(cleanToken, { secret: process.env.JWT_SECRET || 'supersecretkey' });
        client.data.user = decoded;
        this.logger.log(`Client authenticated: ${client.id} (User: ${decoded.email})`);
      } catch (err) {
        this.logger.warn(`Auth failed on socket connection: ${client.id}`);
        // Allow connection as guest for viewing
        client.data.user = null;
      }
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('auction:join')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { auctionId: string }
  ) {
    const { auctionId } = payload;
    if (!auctionId) return { error: 'Missing auctionId' };
    
    client.join(`auction:${auctionId}`);
    this.logger.log(`Client ${client.id} joined auction room: ${auctionId}`);
    return { success: true, room: `auction:${auctionId}` };
  }

  @SubscribeMessage('auction:leave')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { auctionId: string }
  ) {
    const { auctionId } = payload;
    if (!auctionId) return { error: 'Missing auctionId' };

    client.leave(`auction:${auctionId}`);
    this.logger.log(`Client ${client.id} left auction room: ${auctionId}`);
    return { success: true };
  }

  // Broadcaster utility function to push bid updates to room subscribers
  broadcastBidUpdate(auctionId: string, payload: any) {
    this.server.to(`auction:${auctionId}`).emit('bid:update', payload);
  }

  broadcastAuctionStatus(auctionId: string, status: string) {
    this.server.to(`auction:${auctionId}`).emit('auction:status', { auctionId, status });
  }
}
