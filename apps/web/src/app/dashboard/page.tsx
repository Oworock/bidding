'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { PlusCircle, BarChart3, Tag, Compass, Sparkles, Image, CheckCircle } from 'lucide-react';

export default function SellerDashboard() {
  const { activeAuctions, setActiveAuctions } = useStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Collectibles');
  const [startingBid, setStartingBid] = useState('1000');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [listSuccess, setListSuccess] = useState(false);

  // Mock AI Generator that calls local description intelligence
  const handleAIGenerate = () => {
    if (!title) return;
    setIsGenerating(true);
    setTimeout(() => {
      setDescription(
        `This is a premium, verified listing for ${title}. Professionally inspected, high quality, and available for global bidding. Secure checkout and escrow guarantee.`
      );
      setImageUrl(`https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800`); // mock shoe image
      setIsGenerating(false);
    }, 1200);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !startingBid) return;

    const newAuctionId = `auction-${Math.random().toString(36).substring(7)}`;
    const newAuction = {
      id: newAuctionId,
      startingBid: parseFloat(startingBid),
      currentHighestBid: parseFloat(startingBid),
      endTime: new Date(Date.now() + 3600 * 1000 * 24).toISOString(), // 24 hours from now
      status: 'ACTIVE',
      product: {
        title,
        description,
        category,
        images: [imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800']
      },
      highestBidder: null
    };

    setActiveAuctions([newAuction, ...activeAuctions]);
    setListSuccess(true);
    
    // Reset form
    setTitle('');
    setDescription('');
    setStartingBid('1000');
    setImageUrl('');

    setTimeout(() => setListSuccess(false), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <BarChart3 size={28} className="text-brand-500" /> Seller Studio
        </h1>
        <p className="text-zinc-500 text-sm">Monitor active listings, create product catalogs, and leverage AI tags suggestions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Listing Intake Form */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <PlusCircle size={18} className="text-brand-500" /> Catalog New Auction Item
            </h3>
            <span className="text-[10px] text-zinc-500 uppercase font-medium">Verify credentials</span>
          </div>

          <form onSubmit={handleCreateListing} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-semibold">Item Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Vintage Rolex Chronograph"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-brand-500 transition-all"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-semibold">Listing Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-brand-500 transition-all"
                >
                  <option>Luxury Watches</option>
                  <option>Exotic Vehicles</option>
                  <option>Digital Assets & NFTs</option>
                  <option>Collectibles</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-semibold">Starting Bid ($)</label>
                <input 
                  type="number" 
                  value={startingBid}
                  onChange={(e) => setStartingBid(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-brand-500 transition-all"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-semibold">Image URL</label>
                <input 
                  type="text" 
                  placeholder="Paste Unsplash or media image path"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-brand-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs text-zinc-400 font-semibold">Catalog Description</label>
                <button 
                  type="button"
                  onClick={handleAIGenerate}
                  disabled={!title || isGenerating}
                  className="text-xs text-brand-500 hover:text-brand-400 disabled:text-zinc-600 font-bold flex items-center gap-1 transition-colors"
                >
                  <Sparkles size={12} className={isGenerating ? 'animate-spin' : ''} /> {isGenerating ? 'Drafting Description...' : 'Draft via AI description'}
                </button>
              </div>
              <textarea 
                rows={4}
                placeholder="Detail state, specifications, origin history, and shipping escrows..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-brand-500 transition-all"
                required
              />
            </div>

            <button 
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 border border-brand-500 font-extrabold text-xs text-white transition-all glow-purple"
            >
              Configure and Activate Auction
            </button>
          </form>

          {listSuccess && (
            <div className="p-4 bg-emerald-950/30 border border-emerald-800 text-emerald-400 text-xs rounded-xl flex gap-2 items-center justify-center">
              <CheckCircle size={16} />
              <span>Listing launched live successfully. Synced to Redis clusters!</span>
            </div>
          )}
        </div>

        {/* Studio Metrics Panel */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
            <h3 className="font-bold text-sm text-white">Seller Analytics Overview</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase">Revenue</span>
                <div className="text-lg font-bold text-white">$148.5K</div>
              </div>
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase">Items Sold</span>
                <div className="text-lg font-bold text-white">42</div>
              </div>
            </div>

            <div className="space-y-2 border-t border-zinc-900 pt-4">
              <div className="flex justify-between items-center text-xs text-zinc-400">
                <span>Commissions (5%)</span>
                <span className="font-bold text-white">$7,425.00</span>
              </div>
              <div className="flex justify-between items-center text-xs text-zinc-400">
                <span>KYC Level Trust</span>
                <span className="font-bold text-cyber-neon">Level 3 (Verified)</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <Tag size={16} className="text-brand-500" /> Active Inventory ({activeAuctions.length})
            </h3>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {activeAuctions.map((a) => (
                <div key={a.id} className="flex justify-between items-center p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
                  <span className="text-white truncate max-w-[120px]">{a.product.title}</span>
                  <span className="font-mono text-zinc-400 font-bold">${a.currentHighestBid.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
