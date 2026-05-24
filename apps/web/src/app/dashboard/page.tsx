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
  
  // Media Upload States
  const [mediaList, setMediaList] = useState<{ id: string; url: string; type: 'image' | 'video'; name: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [listSuccess, setListSuccess] = useState(false);

  // Simulated Media File Ingestion
  const simulateFileUpload = (files: FileList | File[]) => {
    setUploading(true);
    setUploadProgress(0);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 8;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        const newMedia = Array.from(files).map((file) => {
          const type = file.type.startsWith('video/') ? 'video' : 'image';
          return {
            id: `media-${Math.random().toString(36).substring(7)}`,
            url: URL.createObjectURL(file),
            type: type as 'image' | 'video',
            name: file.name
          };
        });
        
        setMediaList((prev) => [...prev, ...newMedia]);
        setUploading(false);
        setUploadProgress(0);
      } else {
        setUploadProgress(progress);
      }
    }, 120);
  };

  const handleRemoveMedia = (id: string) => {
    setMediaList((prev) => prev.filter((item) => item.id !== id));
  };

  // Mock AI Generator that calls local description intelligence
  const handleAIGenerate = () => {
    if (!title) return;
    setIsGenerating(true);
    setTimeout(() => {
      setDescription(
        `This is a premium, verified listing for ${title}. Professionally inspected, high quality, and available for global bidding. Secure checkout and escrow guarantee.`
      );
      const mockImage = {
        id: `media-${Math.random().toString(36).substring(7)}`,
        url: `https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800`,
        type: 'image' as 'image' | 'video',
        name: 'ai-generated-shoe-catalog.jpg'
      };
      setMediaList(prev => [...prev, mockImage]);
      setIsGenerating(false);
    }, 1200);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !startingBid) return;

    const newAuctionId = `auction-${Math.random().toString(36).substring(7)}`;
    const defaultMedia = [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800', type: 'image' }];
    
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
        images: mediaList.length > 0 ? mediaList.map(m => m.url) : [defaultMedia[0].url],
        media: mediaList.length > 0 ? mediaList.map(m => ({ url: m.url, type: m.type })) : defaultMedia
      },
      highestBidder: null
    };

    setActiveAuctions([newAuction, ...activeAuctions]);
    setListSuccess(true);
    
    // Reset form
    setTitle('');
    setDescription('');
    setStartingBid('1000');
    setMediaList([]);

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
            </div>

            {/* Media Upload Dropzone Section */}
            <div className="space-y-2">
              <label className="text-xs text-zinc-400 font-semibold">Media Assets (Upload Images or Video)</label>
              
              <div 
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    simulateFileUpload(e.dataTransfer.files);
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                  dragOver ? 'border-brand-500 bg-brand-950/10' : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700'
                }`}
              >
                <input 
                  type="file" 
                  id="media-file-input" 
                  multiple 
                  accept="image/*,video/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      simulateFileUpload(e.target.files);
                    }
                  }}
                  className="hidden"
                />
                
                <label htmlFor="media-file-input" className="cursor-pointer space-y-2 block">
                  <div className="flex justify-center text-zinc-500">
                    <Image size={32} className="text-brand-500" />
                  </div>
                  <div className="text-xs text-zinc-400">
                    <span className="text-brand-500 font-bold">Click to upload</span> or drag and drop
                  </div>
                  <div className="text-[10px] text-zinc-600">Supports PNG, JPG, WEBP, MP4, MOV (Max 50MB)</div>
                </label>
              </div>

              {/* Upload Progress Bar */}
              {uploading && (
                <div className="space-y-1.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                  <div className="flex justify-between text-[10px] text-zinc-400 font-semibold">
                    <span className="flex items-center gap-1.5 animate-pulse">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-ping" />
                      Uploading files to storage node...
                    </span>
                    <span className="font-mono">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-brand-500 h-full rounded-full transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Uploaded media previews */}
              {mediaList.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {mediaList.map((media) => (
                    <div key={media.id} className="relative rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden h-24 group">
                      {media.type === 'video' ? (
                        <video 
                          src={media.url} 
                          className="w-full h-full object-cover" 
                          muted 
                          playsInline
                        />
                      ) : (
                        <img 
                          src={media.url} 
                          alt="preview" 
                          className="w-full h-full object-cover"
                        />
                      )}
                      
                      {/* Media type tag */}
                      <span className="absolute bottom-1 right-1 text-[8px] bg-black/80 px-1.5 py-0.5 rounded text-zinc-400 font-bold uppercase tracking-wider">
                        {media.type}
                      </span>

                      {/* Remove Overlay */}
                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(media.id)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold text-red-400 hover:text-red-300 transition-all"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
