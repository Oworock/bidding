'use client';

import React, { useState, useEffect } from 'react';
import { Activity, ShieldAlert, Cpu, Database, Network, Ban, Flag, Sparkles } from 'lucide-react';

export default function AdminConsole() {
  const [cpuLoad, setCpuLoad] = useState(12);
  const [connections, setConnections] = useState(482);
  const [bidsPerSec, setBidsPerSec] = useState(1.4);

  // Dynamic Telemetry Simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuLoad(Math.floor(Math.random() * 25) + 8); // 8% - 33%
      setConnections(Math.floor(Math.random() * 80) + 420); // 420 - 500
      setBidsPerSec(parseFloat((Math.random() * 3 + 0.5).toFixed(2))); // 0.5 - 3.5 B/s
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Mock list of fraud events flagged by AI Anomaly Engine
  const [flaggedBids, setFlaggedBids] = useState([
    {
      id: 'flag-1',
      bidderName: 'SnyperBot_2000',
      auctionTitle: 'Bored Ape Yacht Club #8824 NFT',
      amount: 49500,
      riskScore: 0.94,
      reason: 'RAPID_SEQUENCE_BID_BURST',
      status: 'PENDING'
    },
    {
      id: 'flag-2',
      bidderName: 'Anonymous_UserX',
      auctionTitle: 'Porsche 911 Carrera S Coupe',
      amount: 215000,
      riskScore: 0.88,
      reason: 'IP_ADDRESS_GEOLOCATION_MISMATCH',
      status: 'PENDING'
    }
  ]);

  const handleAction = (id: string, action: 'ban' | 'dismiss') => {
    setFlaggedBids(prev => prev.map(f => {
      if (f.id === id) {
        return { ...f, status: action === 'ban' ? 'RESOLVED_BANNED' : 'RESOLVED_DISMISSED' };
      }
      return f;
    }));
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <ShieldAlert size={28} className="text-cyber-pink" /> Super-Admin Console
        </h1>
        <p className="text-zinc-500 text-sm">Real-time system telemetry and AI-driven fraud monitoring queue.</p>
      </div>

      {/* Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* CPU Load */}
        <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-cyber-cyan">
            <Cpu size={24} />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">Cluster CPU Load</span>
            <div className="text-xl font-bold text-white font-mono">{cpuLoad}%</div>
          </div>
        </div>

        {/* WebSocket Connections */}
        <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-brand-500">
            <Network size={24} />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">WS Active Peers</span>
            <div className="text-xl font-bold text-white font-mono">{connections}</div>
          </div>
        </div>

        {/* ClickHouse Event Stream */}
        <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-cyber-neon">
            <Activity size={24} />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">Ingestion Stream</span>
            <div className="text-xl font-bold text-white font-mono">{bidsPerSec} Bids/s</div>
          </div>
        </div>

        {/* Database Connection Pool */}
        <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-cyber-gold">
            <Database size={24} />
          </div>
          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">DB Pool (Active)</span>
            <div className="text-xl font-bold text-white font-mono">14 / 150</div>
          </div>
        </div>

      </div>

      {/* Fraud Queue */}
      <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <ShieldAlert size={18} className="text-cyber-pink" /> Flagged Bid Anomaly Monitor Queue
          </h3>
          <span className="text-[10px] text-zinc-500 uppercase font-semibold">AI Realtime Feed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                <th className="pb-3 font-semibold">Risk Rating</th>
                <th className="pb-3 font-semibold">Suspect Profile</th>
                <th className="pb-3 font-semibold">Auction Scope</th>
                <th className="pb-3 font-semibold">Incriminated Offer</th>
                <th className="pb-3 font-semibold">Intended Violation</th>
                <th className="pb-3 font-semibold">Actions Control</th>
              </tr>
            </thead>
            <tbody>
              {flaggedBids.map((flag) => (
                <tr key={flag.id} className="border-b border-zinc-900/60 hover:bg-zinc-900/10 transition-colors">
                  <td className="py-4 font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${flag.riskScore >= 0.9 ? 'bg-red-950/40 text-red-500 border-red-800' : 'bg-amber-950/40 text-amber-500 border-amber-800'}`}>
                      {(flag.riskScore * 100).toFixed(0)}% Risk
                    </span>
                  </td>
                  <td className="py-4 text-white font-semibold flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyber-pink" />
                    {flag.bidderName}
                  </td>
                  <td className="py-4 text-zinc-400">{flag.auctionTitle}</td>
                  <td className="py-4 text-white font-bold font-mono">${flag.amount.toLocaleString()}</td>
                  <td className="py-4 font-mono text-zinc-500 text-[10px]">{flag.reason}</td>
                  <td className="py-4">
                    {flag.status === 'PENDING' ? (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleAction(flag.id, 'ban')}
                          className="px-2 py-1 rounded bg-red-600 hover:bg-red-500 font-bold text-white text-[10px] transition-colors flex items-center gap-1"
                        >
                          <Ban size={12} /> Ban User
                        </button>
                        <button 
                          onClick={() => handleAction(flag.id, 'dismiss')}
                          className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 font-bold text-zinc-400 hover:text-white text-[10px] transition-colors flex items-center gap-1"
                        >
                          <Flag size={12} /> Dismiss
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{flag.status.replace('RESOLVED_', '')}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
