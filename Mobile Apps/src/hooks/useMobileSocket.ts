import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useNativeStore } from '../store/useNativeStore';

export const useMobileSocket = (auctionId?: string, onBidReceived?: (bid: any) => void) => {
  const socketRef = useRef<Socket | null>(null);
  const token = useNativeStore((state) => state.token);

  useEffect(() => {
    const socket = io('http://localhost:4000', {
      auth: { token: token ? `Bearer ${token}` : undefined },
      transports: ['websocket']
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Mobile App connected to WebSocket gateway');
      if (auctionId) {
        socket.emit('auction:join', { auctionId });
      }
    });

    socket.on('bid:update', (payload) => {
      console.log('Mobile App received bid update:', payload);
      if (onBidReceived) {
        onBidReceived(payload);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [auctionId, token]);

  return { socket: socketRef.current };
};
