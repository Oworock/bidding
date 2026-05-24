'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useStore } from '@/store/useStore';
import { useSocket } from '@/hooks/useSocket';
import { Hammer, History, AlertTriangle, CheckCircle, ChevronRight, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuctionDetailPage({ params }: { params: { id: string } }) {
  const { activeAuctions, balance, user, setBalance } = useStore();
  const [auction, setAuction] = useState<any>(null);
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [bidHistory, setBidHistory] = useState<any[]>([]);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExtended, setIsExtended] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);

  // 1. Fetch local auction metadata from store (loaded from dashboard/page)
  useEffect(() => {
    const selected = activeAuctions.find((a) => a.id === params.id);
    if (selected) {
      setAuction(selected);
      // Pre-set input to default minimum increment
      setBidAmount(selected.currentHighestBid + 500);
    }
  }, [params.id, activeAuctions]);

  // 2. Setup WebSocket connection for this specific room
  useSocket(params.id, (newBid) => {
    // Play alert sound for real-time vibe
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(660, audioCtx.currentTime); // high tone
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.log('Audio feedback not allowed by browser permissions yet');
    }

    // Append bid to feed history list
    setBidHistory((prev) => [newBid, ...prev]);

    // Check if end time got pushed
    if (auction && new Date(newBid.newEndTime).getTime() > new Date(auction.endTime).getTime()) {
      setIsExtended(true);
      setTimeout(() => setIsExtended(false), 5000);
    }
  });

  if (!auction) {
    return (
      <div className="text-center py-24 space-y-4">
        <div className="animate-spin h-8 w-8 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
        <p className="text-zinc-500">Resolving Live Auction Feeds...</p>
      </div>
    );
  }

  // Time remaining calculator
  const TimeRemaining = ({ endTime }: { endTime: string }) => {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
      const calculateTime = () => {
        const diff = new Date(endTime).getTime() - Date.now();
        if (diff <= 0) {
          setTimeLeft('EXPIRED');
          return;
        }
        const hours = Math.floor(diff / (3600 * 1000));
        const mins = Math.floor((diff % (3600 * 1000)) / (60 * 1000));
        const secs = Math.floor((diff % (60 * 1000)) / 1000);

        let format = '';
        if (hours > 0) format += `${hours}h `;
        if (mins > 0 || hours > 0) format += `${mins}m `;
        format += `${secs}s`;
        setTimeLeft(format);
      };

      calculateTime();
      const interval = setInterval(calculateTime, 1000);
      return () => clearInterval(interval);
    }, [endTime]);

    return <span className="font-mono text-xl font-extrabold text-white">{timeLeft}</span>;
  };

  const handlePlaceBid = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAlertMsg(null);

    // Validate bid parameters
    if (bidAmount <= auction.currentHighestBid) {
      setAlertMsg({ type: 'error', text: `Your bid must exceed the current highest bid of $${auction.currentHighestBid.toLocaleString()}` });
      return;
    }

    if (bidAmount > balance) {
      setAlertMsg({ type: 'error', text: 'Insufficient wallet balance. Please add funds.' });
      return;
    }

    // Trigger mock database update & call SocketGateway broadcast simulation locally
    const simulatedBidPayload = {
      bidId: `bid-${Math.random().toString(36).substring(7)}`,
      auctionId: auction.id,
      bidderId: user?.id || 'user-uuid-1',
      bidderName: user?.name || 'Elena Rostova',
      amount: bidAmount,
      // Check for anti-sniping duration trigger (30 seconds remaining)
      newEndTime: (() => {
        const timeRemaining = new Date(auction.endTime).getTime() - Date.now();
        if (timeRemaining <= 30000) {
          return new Date(new Date(auction.endTime).getTime() + 120000).toISOString(); // Extend by 2 mins
        }
        return auction.endTime;
      })(),
      timestamp: new Date().toISOString()
    };

    // Deduct user balance in state
    setBalance(balance - bidAmount);

    // Update auction in global Zustand store
    useStore.getState().updateAuctionBid(
      auction.id,
      simulatedBidPayload.amount,
      simulatedBidPayload.bidderId,
      simulatedBidPayload.bidderName,
      simulatedBidPayload.newEndTime
    );

    // Append to live details list
    setBidHistory((prev) => [simulatedBidPayload, ...prev]);

    setAlertMsg({ type: 'success', text: `Congratulations! Your bid of $${bidAmount.toLocaleString()} has been placed and locked successfully.` });
    
    // Set next default bid
    setBidAmount(bidAmount + 500);
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
        <a href="/" className="hover:text-white transition-colors">Home</a>
        <ChevronRight size={12} />
        <span className="hover:text-white transition-colors">Catalog</span>
        <ChevronRight size={12} />
        <span className="text-zinc-300 font-semibold">{auction.product.title}</span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Product Media & Info */}
        <div className="lg:col-span-2 space-y-6">
          {(() => {
            const mediaList = auction.product.media || 
              (auction.product.images || []).map((imgUrl: string) => ({ url: imgUrl, type: 'image' })) || 
              [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800', type: 'image' }];
            
            return (
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-dark-border bg-zinc-950 h-96 sm:h-[450px] flex items-center justify-center">
                  {mediaList[activeMediaIndex]?.type === 'video' ? (
                    <video 
                      src={mediaList[activeMediaIndex]?.url} 
                      className="w-full h-full object-cover" 
                      controls 
                      autoPlay 
                      loop 
                      muted
                    />
                  ) : (
                    <img 
                      src={mediaList[activeMediaIndex]?.url} 
                      alt={auction.product.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Media Carousel Thumbnails */}
                {mediaList.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto py-1">
                    {mediaList.map((m: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setActiveMediaIndex(idx)}
                        className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                          idx === activeMediaIndex ? 'border-brand-500 scale-105' : 'border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {m.type === 'video' ? (
                          <div className="relative w-full h-full">
                            <video 
                              src={m.url} 
                              className="w-full h-full object-cover pointer-events-none" 
                              muted 
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <span className="text-[10px] text-white">▶</span>
                            </div>
                          </div>
                        ) : (
                          <img 
                            src={m.url} 
                            alt="thumbnail" 
                            className="w-full h-full object-cover"
                          />
                        )}
                        {/* Badge */}
                        <span className="absolute bottom-1 right-1 text-[8px] font-bold bg-black/80 px-1 py-0.5 rounded text-zinc-400 capitalize">
                          {m.type}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{auction.product.title}</h1>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-900 border border-dark-border text-xs text-zinc-400">
              🏷️ Category: <span className="text-white font-semibold">{auction.product.category}</span>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed whitespace-pre-line">{auction.product.description}</p>
          </div>
        </div>

        {/* Right Side: Real-time Bidding Controls */}
        <div className="space-y-6">
          
          {/* Active Bidding Desk */}
          <div className="p-6 rounded-2xl border border-dark-border bg-gradient-to-b from-zinc-950 to-black space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 bg-cyber-pink/10 border-l border-b border-cyber-pink/20 rounded-bl-xl text-[10px] font-bold text-cyber-pink tracking-widest uppercase">
              Live Feed
            </div>

            {/* Countdown / Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-900 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase font-semibold">Highest Bid</span>
                <div className="text-2xl font-black text-white">${auction.currentHighestBid.toLocaleString()}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-900 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase font-semibold">Time Remaining</span>
                <div className="text-white"><TimeRemaining endTime={auction.endTime} /></div>
              </div>
            </div>

            {/* Anti-Sniping Notification Alert */}
            <AnimatePresence>
              {isExtended && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 p-3 bg-amber-950/40 border border-amber-800 text-amber-500 rounded-xl text-xs"
                >
                  <AlertTriangle size={16} />
                  <span><strong>Anti-Sniping Extended:</strong> Bidding is active. End-time pushed by 2 minutes.</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bid Input Panel */}
            <form onSubmit={handlePlaceBid} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-zinc-400 font-semibold">Submit Your Offer ($)</label>
                <div className="flex gap-2">
                  <input 
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(parseFloat(e.target.value))}
                    min={auction.currentHighestBid + 1}
                    className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border border-dark-border text-white text-base font-bold font-mono focus:border-brand-500 outline-none transition-all"
                  />
                  <button 
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 border border-brand-500 font-extrabold text-xs text-white transition-all flex items-center gap-1.5 glow-purple"
                  >
                    <Hammer size={16} /> Send Bid
                  </button>
                </div>
              </div>

              {/* Fast increment buttons */}
              <div className="grid grid-cols-3 gap-2">
                {[500, 1000, 2500].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => setBidAmount(auction.currentHighestBid + inc)}
                    className="py-2 rounded-lg bg-zinc-900 border border-dark-border text-[11px] font-semibold text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                  >
                    +${inc.toLocaleString()}
                  </button>
                ))}
              </div>
            </form>

            {/* Status alerts */}
            {alertMsg && (
              <div className={`p-4 rounded-xl border text-xs flex gap-2 ${alertMsg.type === 'success' ? 'bg-emerald-950/40 border-emerald-800 text-emerald-400' : 'bg-red-950/40 border-red-800 text-red-400'}`}>
                {alertMsg.type === 'success' ? <CheckCircle size={16} className="shrink-0" /> : <AlertTriangle size={16} className="shrink-0" />}
                <span>{alertMsg.text}</span>
              </div>
            )}
          </div>

          {/* Real-time Bid Log Stream */}
          <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <History size={16} className="text-brand-500" /> Bidding Activity Logs
            </h3>

            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {bidHistory.length === 0 ? (
                <div className="text-center py-6 text-zinc-600 text-xs">No active bids in this room. Place a bid above!</div>
              ) : (
                bidHistory.map((bh, index) => (
                  <div key={bh.bidId} className={`flex items-center justify-between p-2 rounded-lg text-xs ${index === 0 ? 'bg-brand-950/30 border border-brand-900/30 text-white font-medium' : 'text-zinc-400 bg-zinc-900/30'}`}>
                    <div className="flex items-center gap-2">
                      <User size={12} className="text-zinc-500" />
                      <span className="truncate max-w-[100px]">{bh.bidderName}</span>
                      {index === 0 && <span className="text-[9px] px-1.5 py-0.5 rounded bg-brand-900/60 text-brand-400 font-semibold border border-brand-800 uppercase">Top</span>}
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="font-bold">${bh.amount.toLocaleString()}</span>
                      <span className="text-[10px] text-zinc-500">{new Date(bh.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
