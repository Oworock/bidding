'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { Wallet, Hammer, User, LogOut, LayoutDashboard, Settings } from 'lucide-react';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, balance, logout } = useStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <html lang="en" className="dark">
      <body className="bg-dark-bg text-dark-text min-h-screen flex flex-col font-sans antialiased selection:bg-brand-500 selection:text-white">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 w-full border-b border-dark-border glass-panel">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2 text-xl font-bold tracking-wider text-white">
              <span className="p-2 bg-gradient-to-tr from-brand-600 to-cyber-cyan rounded-lg glow-purple">
                <Hammer size={20} className="text-white" />
              </span>
              AUCTIO<span className="text-brand-500">X</span>
            </a>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="/" className="text-sm font-medium hover:text-brand-500 transition-colors">Auctions</a>
              <a href="/wallet" className="text-sm font-medium hover:text-brand-500 transition-colors flex items-center gap-1">
                <Wallet size={16} /> Wallet
              </a>
              <a href="/dashboard" className="text-sm font-medium hover:text-brand-500 transition-colors flex items-center gap-1">
                <LayoutDashboard size={16} /> Seller Studio
              </a>
              <a href="/admin" className="text-sm font-medium hover:text-brand-500 transition-colors flex items-center gap-1 text-cyber-pink">
                <Settings size={16} /> Admin Console
              </a>
            </nav>

            {/* Auth & Wallet Indicators */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-dark-border">
                <Wallet size={16} className="text-cyber-cyan" />
                <span className="text-xs font-medium text-zinc-400">Balance:</span>
                <span className="text-sm font-bold text-white">
                  {mounted ? `$${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '$25,000.00'}
                </span>
              </div>

              {mounted ? (
                user ? (
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col text-right hidden sm:flex">
                      <span className="text-xs font-semibold text-white">{user.name}</span>
                      <span className="text-[10px] text-zinc-500 capitalize">{user.role}</span>
                    </div>
                    <div className="p-2 rounded-full bg-zinc-900 border border-dark-border">
                      <User size={18} className="text-brand-500" />
                    </div>
                    <button 
                      onClick={logout}
                      className="p-2 rounded-full bg-zinc-900 hover:bg-red-950 border border-dark-border text-zinc-400 hover:text-red-500 transition-all"
                      title="Log Out"
                    >
                      <LogOut size={16} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      // Quick simulated login for demonstration
                      useStore.getState().setAuth('mock-jwt-token', {
                        id: 'user-uuid-1',
                        email: 'demo@auctiox.com',
                        name: 'Elena Rostova',
                        role: 'SUPERADMIN',
                        kycVerified: true
                      });
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-full transition-all border border-brand-500 glow-purple"
                  >
                    Quick Sign In
                  </button>
                )
              ) : (
                <div className="w-24 h-8 bg-zinc-900 rounded-full border border-dark-border animate-pulse" />
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Pages */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-dark-border bg-black/40 py-6 text-center text-xs text-zinc-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>© 2026 AuctioX Global Inc. All rights reserved. Built using Next.js & NestJS WebSockets.</div>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">API Docs</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
