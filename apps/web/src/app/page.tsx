'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { useSocket } from '@/hooks/useSocket';
import { Search, SlidersHorizontal, Flame, Sparkles, TrendingUp, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

// Mock listings if API hasn't loaded yet
const mockAuctions = [
  {
    id: 'auction-1-uuid',
    startingBid: 8500,
    currentHighestBid: 12400,
    endTime: new Date(Date.now() + 3600 * 1000 * 2.5).toISOString(), // 2.5 hours
    status: 'ACTIVE',
    product: {
      title: 'Patek Philippe Nautilus Reference 5711/1A-010',
      description: 'Rare blue dial Nautilus stainless steel luxury timepiece in immaculate condition with box and papers.',
      category: 'Luxury Watches',
      images: ['https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&q=80&w=800']
    },
    highestBidder: { name: 'James Carter' }
  },
  {
    id: 'auction-2-uuid',
    startingBid: 45000,
    currentHighestBid: 49500,
    endTime: new Date(Date.now() + 1800 * 1000).toISOString(), // 30 minutes
    status: 'ACTIVE',
    product: {
      title: 'Bored Ape Yacht Club #8824 NFT Collection',
      description: 'Original Yuga Labs Bored Ape digital collectible with rare laser eyes and crown properties.',
      category: 'Digital Assets & NFTs',
      images: ['https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=800']
    },
    highestBidder: { name: 'CryptoWhale_99' }
  },
  {
    id: 'auction-3-uuid',
    startingBid: 180000,
    currentHighestBid: 215000,
    endTime: new Date(Date.now() + 120 * 1000).toISOString(), // 2 minutes (perfect for anti-sniping demonstration)
    status: 'ACTIVE',
    product: {
      title: 'Porsche 911 Carrera S Coupe (992 generation)',
      description: 'Chalk grey paintwork, custom premium black wheels, and carbon interior options. Clean title.',
      category: 'Exotic Vehicles',
      images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800']
    },
    highestBidder: { name: 'Elena Rostova' }
  }
];

export default function HomePage() {
  const { activeAuctions, setActiveAuctions } = useStore();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  
  // Establish root WS connection to listen for real-time bid updates
  useSocket();

  useEffect(() => {
    // Check if we already have items loaded, otherwise seed mock items
    if (activeAuctions.length === 0) {
      setActiveAuctions(mockAuctions);
    }
  }, [activeAuctions, setActiveAuctions]);

  // Remaining time component helper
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

    const isUrgent = timeLeft.includes('s') && !timeLeft.includes('h') && !timeLeft.includes('m') && parseInt(timeLeft) < 60;

    return (
      <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded-full ${isUrgent ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' : 'bg-zinc-900 text-zinc-400 border border-zinc-800'}`}>
        ⏰ {timeLeft}
      </span>
    );
  };

  const filteredAuctions = activeAuctions.filter(auction => {
    const matchesSearch = auction.product.title.toLowerCase().includes(search.toLowerCase()) || 
                          auction.product.category.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-dark-border bg-gradient-to-b from-zinc-900 to-black p-8 sm:p-12 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-900/30 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-900/40 border border-brand-500/30 text-xs font-medium text-brand-500"
          >
            <Sparkles size={12} /> AI-Powered Auction Infrastructure
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight"
          >
            Bid Globally. Win Instantly. <br />
            Secured by <span className="bg-gradient-to-r from-brand-500 to-cyber-cyan bg-clip-text text-transparent">Smart Contracts</span>.
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-zinc-400 text-base sm:text-lg max-w-xl mx-auto"
          >
            Participate in real-time, sub-10ms latency auctions for luxury watches, vehicles, collectibles, and digital assets.
          </motion.p>
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-4 pt-6 max-w-lg mx-auto">
            <div className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-900">
              <div className="text-xl font-bold text-white flex justify-center items-center gap-1"><Flame size={16} className="text-amber-500" /> 12K+</div>
              <div className="text-[10px] text-zinc-500 uppercase">Active Bidders</div>
            </div>
            <div className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-900">
              <div className="text-xl font-bold text-white flex justify-center items-center gap-1"><TrendingUp size={16} className="text-cyber-cyan" /> $42M+</div>
              <div className="text-[10px] text-zinc-500 uppercase">Total Settled</div>
            </div>
            <div className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-900">
              <div className="text-xl font-bold text-white flex justify-center items-center gap-1"><Trophy size={16} className="text-brand-500" /> 99.9%</div>
              <div className="text-[10px] text-zinc-500 uppercase">KYC Trust Score</div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Filter and Search Controls */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-zinc-900 border border-dark-border px-4 py-2.5 rounded-full w-full md:max-w-md">
          <Search size={18} className="text-zinc-500" />
          <input 
            type="text" 
            placeholder="Search watches, vehicles, NFTs..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-sm text-white placeholder-zinc-500 w-full"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${filter === 'all' ? 'bg-white text-black border-white' : 'bg-transparent text-zinc-400 border-dark-border hover:text-white'}`}
          >
            All Listings
          </button>
          <button 
            onClick={() => setFilter('live')}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${filter === 'live' ? 'bg-cyber-pink text-white border-cyber-pink' : 'bg-transparent text-zinc-400 border-dark-border hover:text-white'}`}
          >
            🔥 Hot Auctions
          </button>
          <button 
            className="px-4 py-2 rounded-full text-xs font-semibold border bg-transparent text-zinc-400 border-dark-border hover:text-white transition-all flex items-center gap-1.5"
          >
            <SlidersHorizontal size={14} /> Filter
          </button>
        </div>
      </section>

      {/* Live Auctions Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyber-pink animate-ping" /> Live Catalog
          </h2>
          <span className="text-xs text-zinc-500 font-medium">{filteredAuctions.length} auctions active</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredAuctions.map((auction) => (
            <div 
              key={auction.id} 
              className="group rounded-2xl border border-dark-border bg-zinc-950 overflow-hidden hover:border-brand-500/50 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Product Thumbnail */}
              <div className="relative h-48 bg-zinc-900 overflow-hidden">
                <img 
                  src={auction.product.images[0]} 
                  alt={auction.product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-[10px] font-bold text-white border border-zinc-800 uppercase">
                    {auction.product.category}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <TimeRemaining endTime={auction.endTime} />
                </div>
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-white text-base group-hover:text-brand-500 transition-colors line-clamp-1">
                    {auction.product.title}
                  </h3>
                  <p className="text-zinc-500 text-xs line-clamp-2 leading-relaxed">
                    {auction.product.description}
                  </p>
                </div>

                {/* Bidding Info */}
                <div className="flex items-center justify-between pt-3 border-t border-zinc-900">
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase font-medium">Current Bid</span>
                    <div className="text-lg font-extrabold text-white">${auction.currentHighestBid.toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-500 uppercase font-medium">Top Bidder</span>
                    <div className="text-xs font-semibold text-cyber-cyan truncate max-w-[120px]">{auction.highestBidder?.name || 'No bids placed'}</div>
                  </div>
                </div>

                {/* Place Bid Link */}
                <a 
                  href={`/auctions/${auction.id}`}
                  className="w-full py-2.5 rounded-xl bg-zinc-900 border border-dark-border group-hover:bg-brand-600 group-hover:border-brand-500 text-center text-xs font-bold text-white transition-all flex items-center justify-center gap-1.5"
                >
                  <Trophy size={14} /> Bid & View Panel
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
