import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '@/store/useStore';

export const useSocket = (auctionId?: string, onBidPlaced?: (payload: any) => void) => {
  const socketRef = useRef<Socket | null>(null);
  const token = useStore((state) => state.token);
  const updateAuctionBid = useStore((state) => state.updateAuctionBid);

  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
    
    // Connect to WebSocket gateway
    const socket = io(socketUrl, {
      auth: {
        token: token ? `Bearer ${token}` : undefined
      }
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to AuctioX WebSocket Gateway');
      if (auctionId) {
        socket.emit('auction:join', { auctionId });
      }
    });

    // Listen for live bids
    socket.on('bid:update', (payload: any) => {
      console.log('Received bid update via websocket:', payload);
      // Update global Zustand store state
      updateAuctionBid(
        payload.auctionId,
        payload.amount,
        payload.bidderId,
        payload.bidderName,
        payload.newEndTime
      );

      // Trigger custom callback
      if (onBidPlaced) {
        onBidPlaced(payload);
      }
    });

    socket.on('auction:status', (payload: { auctionId: string; status: string }) => {
      console.log(`Auction ${payload.auctionId} status updated: ${payload.status}`);
    });

    return () => {
      if (auctionId) {
        socket.emit('auction:leave', { auctionId });
      }
      socket.disconnect();
    };
  }, [auctionId, token, updateAuctionBid, onBidPlaced]);

  const joinAuctionRoom = (id: string) => {
    if (socketRef.current) {
      socketRef.current.emit('auction:join', { auctionId: id });
    }
  };

  const leaveAuctionRoom = (id: string) => {
    if (socketRef.current) {
      socketRef.current.emit('auction:leave', { auctionId: id });
    }
  };

  return {
    socket: socketRef.current,
    joinAuctionRoom,
    leaveAuctionRoom
  };
};
