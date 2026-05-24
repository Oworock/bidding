'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { ArrowUpRight, ArrowDownLeft, ShieldCheck, Wallet, RefreshCw, AlertCircle } from 'lucide-react';

export default function WalletPage() {
  const { balance, addBalance } = useStore();
  const [depositAmount, setDepositAmount] = useState<string>('5000');
  const [depositSuccess, setDepositSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Mock list of escrows held
  const mockEscrows = [
    {
      id: 'esc-1',
      title: 'Patek Philippe Nautilus Watch Purchase',
      amount: 12400.0,
      status: 'HELD',
      releaseDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toLocaleDateString()
    },
    {
      id: 'esc-2',
      title: 'Tesla Model S Plaid Auction Deposit',
      amount: 5000.0,
      status: 'RELEASED',
      releaseDate: 'Released 2 days ago'
    }
  ];

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;
    
    addBalance(amt);
    setDepositSuccess(true);
    setTimeout(() => setDepositSuccess(false), 4000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <Wallet size={28} className="text-brand-500" /> Digital Ledger Wallet
        </h1>
        <p className="text-zinc-500 text-sm">Fund secure deposits, monitor active escrow holdings, and settle transactions.</p>
      </div>

      {/* Grid Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Balance Card */}
        <div className="md:col-span-2 p-6 rounded-2xl border border-dark-border bg-gradient-to-tr from-brand-950/20 via-zinc-950 to-zinc-950 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Spendable Liquid Balance</span>
            <div className="text-4xl sm:text-5xl font-black text-white">
              {mounted ? `$${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '$25,000.00'}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500 border-t border-zinc-900 pt-4">
            <ShieldCheck size={16} className="text-cyber-neon" />
            <span>Funds are secured in multi-signature escrow vaults. FDIC insured equivalents.</span>
          </div>
        </div>

        {/* Deposit Actions */}
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white">Refill Wallet Instantly</h3>
          
          <form onSubmit={handleDeposit} className="space-y-3">
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-zinc-500 font-bold text-sm">$</span>
              <input 
                type="number" 
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full pl-7 pr-3 py-3 rounded-xl bg-zinc-900 border border-dark-border text-white font-bold outline-none focus:border-brand-500 transition-all text-sm"
              />
            </div>
            
            <button 
              type="submit"
              className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs transition-colors flex items-center justify-center gap-1"
            >
              <ArrowUpRight size={14} /> Add Mock Deposit
            </button>
          </form>

          {depositSuccess && (
            <div className="p-3 bg-emerald-950/30 border border-emerald-800 text-emerald-400 text-xs rounded-xl text-center">
              Deposit of ${parseFloat(depositAmount).toLocaleString()} processed successfully!
            </div>
          )}
        </div>

      </div>

      {/* Escrow Tracker and Ledger Logs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Held Escrows */}
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <ShieldCheck size={16} className="text-cyber-cyan" /> Secure Escrow Vaults
          </h3>
          
          <div className="space-y-3">
            {mockEscrows.map((escrow) => (
              <div key={escrow.id} className="p-4 rounded-xl border border-zinc-900 bg-zinc-900/20 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-white">{escrow.title}</div>
                    <div className="text-[10px] text-zinc-500">ID: {escrow.id}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${escrow.status === 'HELD' ? 'bg-amber-950/40 text-amber-500 border-amber-800' : 'bg-emerald-950/40 text-emerald-500 border-emerald-800'}`}>
                    {escrow.status}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs pt-2 border-t border-zinc-900/60">
                  <span className="font-bold text-white">${escrow.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  <span className="text-[10px] text-zinc-500">{escrow.releaseDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ledger Transaction History */}
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <RefreshCw size={16} className="text-brand-500" /> Transaction Ledger History
          </h3>

          <div className="space-y-3.5">
            <div className="flex items-center justify-between py-2 border-b border-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-950/30 text-emerald-400">
                  <ArrowDownLeft size={16} />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-white">Stripe Card Refill</div>
                  <div className="text-[9px] text-zinc-500">Completed • May 23, 2026</div>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-400 font-mono">+$5,000.00</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-950/30 text-red-400">
                  <ArrowUpRight size={16} />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-white">Auction Bid Hold</div>
                  <div className="text-[9px] text-zinc-500">Completed • May 22, 2026</div>
                </div>
              </div>
              <span className="text-xs font-bold text-red-400 font-mono">-$12,400.00</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
