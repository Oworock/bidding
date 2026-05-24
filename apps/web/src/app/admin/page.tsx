'use client';

import React, { useState, useEffect } from 'react';
import { 
  Activity, ShieldAlert, Cpu, Database, Network, Ban, Flag, 
  Settings, Users, Hammer, Wallet, HelpCircle, ShieldCheck, 
  AlertTriangle, Play, Pause, XCircle, CheckCircle, RefreshCw 
} from 'lucide-react';

export default function AdminConsole() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'telemetry' | 'users' | 'auctions' | 'payments' | 'disputes' | 'projects'>('telemetry');
  
  // Tenants state
  const [tenants, setTenants] = useState([
    { id: 'tnt-1', name: 'US-East Bidding Engine', domain: 'us-east.auctiox.com', status: 'ACTIVE', dbPool: 8, region: 'us-east-1' },
    { id: 'tnt-2', name: 'EU-Central Auction Portal', domain: 'eu-central.auctiox.com', status: 'ACTIVE', dbPool: 5, region: 'eu-central-1' },
    { id: 'tnt-3', name: 'Asia-Pacific Enterprise Node', domain: 'apac.auctiox.com', status: 'SUSPENDED', dbPool: 0, region: 'ap-southeast-1' }
  ]);

  // System core modules state
  const [modules, setModules] = useState([
    { id: 'mod-ws', name: 'WebSockets Live Ingestion', desc: 'Real-time bidding streams and anti-sniping timers', enabled: true },
    { id: 'mod-kyc', name: 'KYC & AML Verification Service', desc: 'Checks client passports and scans global watchlist databases', enabled: true },
    { id: 'mod-esc', name: 'Escrow Deposit Hold Engine', desc: 'Locks winning offers inside ledger contract pools', enabled: true },
    { id: 'mod-stripe', name: 'Stripe Payment Processing Gateway', desc: 'Processes fiat withdrawals, refills, and card auths', enabled: true },
    { id: 'mod-notif', name: 'Email & SMS Notifications', desc: 'Sends outbox reminders for outbid warnings and payments', enabled: true },
    { id: 'mod-ai', name: 'AI Fraud & Sniping Detector', desc: 'Analyzes microsecond bidding bursts to ban automated accounts', enabled: true }
  ]);

  // Overridable params state
  const [paramsConfig, setParamsConfig] = useState({
    maxBidLimit: 1000000,
    antiSnipingSec: 30,
    platformFee: 5,
    escrowReleaseDays: 7
  });

  // Modal control
  const [showAddTenant, setShowAddTenant] = useState(false);
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantDomain, setNewTenantDomain] = useState('');
  const [newTenantRegion, setNewTenantRegion] = useState('us-east-1');

  // Success toast
  const [toastMsg, setToastMsg] = useState('');

  const handleToggleModule = (modId: string) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        const nextState = !m.enabled;
        setToastMsg(`Module "${m.name}" state updated to ${nextState ? 'ENABLED' : 'DISABLED'} in cluster config.`);
        setTimeout(() => setToastMsg(''), 3000);
        return { ...m, enabled: nextState };
      }
      return m;
    }));
  };

  const handleToggleTenantStatus = (tenantId: string) => {
    setTenants(prev => prev.map(t => {
      if (t.id === tenantId) {
        const nextStatus = t.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        setToastMsg(`Tenant "${t.name}" status set to ${nextStatus}.`);
        setTimeout(() => setToastMsg(''), 3000);
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTenantName || !newTenantDomain) return;
    const newTenant = {
      id: `tnt-${Math.random().toString(36).substring(7)}`,
      name: newTenantName,
      domain: newTenantDomain,
      status: 'ACTIVE',
      dbPool: 5,
      region: newTenantRegion
    };
    setTenants(prev => [...prev, newTenant]);
    setNewTenantName('');
    setNewTenantDomain('');
    setToastMsg(`Registered new tenant "${newTenant.name}" successfully!`);
    setTimeout(() => setToastMsg(''), 3000);
    setShowAddTenant(false);
  };

  const handleSaveParams = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMsg('Platform configuration parameters updated and synced across all nodes.');
    setTimeout(() => setToastMsg(''), 3000);
  };
  
  // Telemetry state simulation
  const [cpuLoad, setCpuLoad] = useState(12);
  const [connections, setConnections] = useState(482);
  const [bidsPerSec, setBidsPerSec] = useState(1.4);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setCpuLoad(Math.floor(Math.random() * 25) + 8);
      setConnections(Math.floor(Math.random() * 80) + 420);
      setBidsPerSec(parseFloat((Math.random() * 3 + 0.5).toFixed(2)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Project Management states
  const [users, setUsers] = useState([
    { id: 'usr-1', name: 'Elena Rostova', email: 'elena@auctiox.com', role: 'SUPERADMIN', status: 'ACTIVE', kyc: 'VERIFIED' },
    { id: 'usr-2', name: 'James Carter', email: 'james@carter.com', role: 'BUYER', status: 'ACTIVE', kyc: 'VERIFIED' },
    { id: 'usr-3', name: 'CryptoWhale_99', email: 'whale@crypto.org', role: 'SELLER', status: 'ACTIVE', kyc: 'PENDING' },
    { id: 'usr-4', name: 'SnyperBot_2000', email: 'bot@snyper.io', role: 'BUYER', status: 'FLAGGED', kyc: 'UNVERIFIED' }
  ]);

  const [auctions, setAuctions] = useState([
    { id: 'auction-1-uuid', title: 'Patek Philippe Nautilus 5711', currentBid: 12400, bidsCount: 14, status: 'ACTIVE' },
    { id: 'auction-2-uuid', title: 'Bored Ape Yacht Club #8824 NFT', currentBid: 49500, bidsCount: 28, status: 'ACTIVE' },
    { id: 'auction-3-uuid', title: 'Porsche 911 Carrera S Coupe', currentBid: 215000, bidsCount: 42, status: 'PAUSED' }
  ]);

  const [payments, setPayments] = useState([
    { id: 'esc-1', buyer: 'James Carter', seller: 'CryptoWhale_99', amount: 12400, fee: 620, status: 'HELD' },
    { id: 'esc-2', buyer: 'Elena Rostova', seller: 'James Carter', amount: 5000, fee: 250, status: 'RELEASED' }
  ]);

  const [disputes, setDisputes] = useState([
    { id: 'dsp-1', reporter: 'James Carter', accused: 'CryptoWhale_99', item: 'Rolex Submariner Watch', status: 'OPEN', description: 'Item received does not match visual catalog condition.' }
  ]);

  const handleUserStatus = (userId: string, status: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
  };

  const handleAuctionStatus = (auctionId: string, status: string) => {
    setAuctions(prev => prev.map(a => a.id === auctionId ? { ...a, status } : a));
  };

  const handlePaymentRelease = (paymentId: string, status: string) => {
    setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status } : p));
  };

  const handleDisputeResolve = (disputeId: string, resolution: string) => {
    setDisputes(prev => prev.map(d => d.id === disputeId ? { ...d, status: resolution } : d));
  };

  if (!mounted) return null; // Avoid hydration mismatch

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <ShieldAlert size={28} className="text-cyber-pink" /> Super-Admin Console
        </h1>
        <p className="text-zinc-500 text-sm">Real-time system telemetry and production project management center.</p>
      </div>

      {/* Project Management Navigation Menu */}
      <nav className="flex border-b border-dark-border gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('telemetry')}
          className={`px-4 py-2.5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all ${activeTab === 'telemetry' ? 'border-cyber-cyan text-cyber-cyan' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
        >
          <Activity size={14} /> Telemetry & Fraud Status
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all ${activeTab === 'users' ? 'border-brand-500 text-brand-500' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
        >
          <Users size={14} /> Manage Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('auctions')}
          className={`px-4 py-2.5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all ${activeTab === 'auctions' ? 'border-cyber-pink text-cyber-pink' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
        >
          <Hammer size={14} /> Manage Auctions ({auctions.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2.5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all ${activeTab === 'payments' ? 'border-cyber-gold text-cyber-gold' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
        >
          <Wallet size={14} /> Escrows & Fees ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('disputes')}
          className={`px-4 py-2.5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all ${activeTab === 'disputes' ? 'border-amber-500 text-amber-500' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
        >
          <HelpCircle size={14} /> Disputes Queue ({disputes.filter(d => d.status === 'OPEN').length})
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`px-4 py-2.5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all ${activeTab === 'projects' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
        >
          <Settings size={14} /> Project Modules & Tenants
        </button>
      </nav>

      {/* Tab Contents */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          {/* Telemetry Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-cyber-cyan"><Cpu size={24} /></div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-semibold">Cluster CPU Load</span>
                <div className="text-xl font-bold text-white font-mono">{cpuLoad}%</div>
              </div>
            </div>
            <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-brand-500"><Network size={24} /></div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-semibold">WS Active Peers</span>
                <div className="text-xl font-bold text-white font-mono">{connections}</div>
              </div>
            </div>
            <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-cyber-neon"><Activity size={24} /></div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-semibold">Ingestion Stream</span>
                <div className="text-xl font-bold text-white font-mono">{bidsPerSec} Bids/s</div>
              </div>
            </div>
            <div className="p-5 rounded-2xl border border-dark-border bg-zinc-950 flex items-center gap-4">
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-cyber-gold"><Database size={24} /></div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-semibold">DB Pool (Active)</span>
                <div className="text-xl font-bold text-white font-mono">14 / 150</div>
              </div>
            </div>
          </div>

          {/* Flagged Bids Queue */}
          <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
            <h3 className="font-bold text-sm text-white">AI Real-time Anomaly Monitor Feed</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Risk Rating</th>
                    <th className="pb-3 font-semibold">Suspect Profile</th>
                    <th className="pb-3 font-semibold">Intended Violation</th>
                    <th className="pb-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-zinc-900/60 hover:bg-zinc-900/10">
                    <td className="py-4"><span className="px-2 py-0.5 rounded text-[10px] font-mono border bg-red-950/40 text-red-500 border-red-800">94% Risk</span></td>
                    <td className="py-4 text-white font-semibold">SnyperBot_2000</td>
                    <td className="py-4 font-mono text-zinc-500 text-[10px]">RAPID_SEQUENCE_BID_BURST</td>
                    <td className="py-4">
                      <button onClick={() => handleUserStatus('usr-4', 'BANNED')} className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-[10px]">Ban Account</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white">Platform Registered Accounts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">KYC Status</th>
                  <th className="pb-3">Account Status</th>
                  <th className="pb-3">Management Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-zinc-900/60 hover:bg-zinc-900/10">
                    <td className="py-4 text-white font-semibold">{u.name}</td>
                    <td className="py-4 text-zinc-400">{u.email}</td>
                    <td className="py-4 text-zinc-300 font-mono">{u.role}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.kyc === 'VERIFIED' ? 'bg-emerald-950/40 text-cyber-neon border border-emerald-800' : 'bg-amber-950/40 text-cyber-gold border border-amber-800'}`}>
                        {u.kyc}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.status === 'ACTIVE' ? 'bg-zinc-900 text-white' : 'bg-red-950 text-red-500'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-4 flex gap-2">
                      {u.status === 'ACTIVE' ? (
                        <button onClick={() => handleUserStatus(u.id, 'FROZEN')} className="px-2 py-1 rounded bg-red-950 hover:bg-red-900 text-red-500 text-[10px] font-bold">Freeze</button>
                      ) : (
                        <button onClick={() => handleUserStatus(u.id, 'ACTIVE')} className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-white text-[10px] font-bold">Activate</button>
                      )}
                      <button className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-[10px] font-bold">Details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'auctions' && (
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white">Active Auction Rooms Control</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                  <th className="pb-3">Auction ID</th>
                  <th className="pb-3">Title</th>
                  <th className="pb-3">Current Bid</th>
                  <th className="pb-3">Bids count</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Controls Override</th>
                </tr>
              </thead>
              <tbody>
                {auctions.map(a => (
                  <tr key={a.id} className="border-b border-zinc-900/60 hover:bg-zinc-900/10">
                    <td className="py-4 text-zinc-500 font-mono">{a.id}</td>
                    <td className="py-4 text-white font-semibold">{a.title}</td>
                    <td className="py-4 text-white font-bold">${a.currentBid.toLocaleString()}</td>
                    <td className="py-4 text-zinc-400">{a.bidsCount} bids</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.status === 'ACTIVE' ? 'bg-emerald-950/40 text-cyber-neon border border-emerald-800' : 'bg-amber-950/40 text-cyber-gold border border-amber-800'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-4 flex gap-2">
                      {a.status === 'ACTIVE' ? (
                        <button onClick={() => handleAuctionStatus(a.id, 'PAUSED')} className="px-2.5 py-1 rounded bg-amber-950 hover:bg-amber-900 text-amber-500 text-[10px] font-bold flex items-center gap-1"><Pause size={12} /> Pause</button>
                      ) : (
                        <button onClick={() => handleAuctionStatus(a.id, 'ACTIVE')} className="px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 text-cyber-neon text-[10px] font-bold flex items-center gap-1"><Play size={12} /> Resume</button>
                      )}
                      <button onClick={() => handleAuctionStatus(a.id, 'CANCELLED')} className="px-2.5 py-1 rounded bg-red-950 hover:bg-red-900 text-red-500 text-[10px] font-bold flex items-center gap-1"><XCircle size={12} /> Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white">Escrow Settlement Ledger</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                  <th className="pb-3">Reference ID</th>
                  <th className="pb-3">Buyer Profile</th>
                  <th className="pb-3">Seller Profile</th>
                  <th className="pb-3">Escrow Value</th>
                  <th className="pb-3">Platform Comm (5%)</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Ledger Resolution</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id} className="border-b border-zinc-900/60 hover:bg-zinc-900/10">
                    <td className="py-4 text-zinc-500 font-mono">{p.id}</td>
                    <td className="py-4 text-white">{p.buyer}</td>
                    <td className="py-4 text-white">{p.seller}</td>
                    <td className="py-4 text-white font-bold">${p.amount.toLocaleString()}</td>
                    <td className="py-4 text-cyber-cyan font-bold">${p.fee.toLocaleString()}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.status === 'RELEASED' ? 'bg-emerald-950/40 text-cyber-neon border border-emerald-800' : 'bg-amber-950/40 text-cyber-gold border border-amber-800'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-4 flex gap-2">
                      {p.status === 'HELD' ? (
                        <>
                          <button onClick={() => handlePaymentRelease(p.id, 'RELEASED')} className="px-2.5 py-1 rounded bg-brand-600 hover:bg-brand-500 text-white text-[10px] font-bold flex items-center gap-1"><CheckCircle size={12} /> Release Funds</button>
                          <button onClick={() => handlePaymentRelease(p.id, 'REFUNDED')} className="px-2.5 py-1 rounded bg-red-950 hover:bg-red-900 text-red-500 text-[10px] font-bold flex items-center gap-1"><RefreshCw size={12} /> Refund</button>
                        </>
                      ) : (
                        <span className="text-[10px] text-zinc-500 font-bold uppercase">SETTLED</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'disputes' && (
        <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
          <h3 className="font-bold text-sm text-white">Mediation Dispute Center Queue</h3>
          {disputes.filter(d => d.status === 'OPEN').length === 0 ? (
            <div className="text-center py-6 text-zinc-500 text-xs">No active dispute claims pending mediation.</div>
          ) : (
            <div className="space-y-4">
              {disputes.filter(d => d.status === 'OPEN').map(d => (
                <div key={d.id} className="p-4 rounded-xl border border-zinc-900 bg-zinc-900/10 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-cyber-pink font-mono">{d.id}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-500 text-[9px] font-bold uppercase border border-amber-800">PENDING MEDIATION</span>
                  </div>
                  <div className="text-xs text-white">
                    <strong>Claimant:</strong> {d.reporter} | <strong>Accused:</strong> {d.accused}
                  </div>
                  <div className="text-xs text-zinc-400">
                    <strong>Item Context:</strong> {d.item}
                  </div>
                  <div className="text-xs text-zinc-500 leading-relaxed italic bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                    "{d.description}"
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => handleDisputeResolve(d.id, 'RESOLVED_BUYER')} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold">Settle in Favor of Buyer (Refund)</button>
                    <button onClick={() => handleDisputeResolve(d.id, 'RESOLVED_SELLER')} className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-white text-[10px] font-bold">Settle in Favor of Seller (Payout)</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'projects' && (
        <div className="space-y-8 animate-fade-in">
          {/* Main Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Tenants Manager Column */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <div>
                  <h3 className="font-bold text-base text-white">Multi-Tenant Platform Nodes</h3>
                  <p className="text-zinc-500 text-xs mt-0.5">Register, partition, and suspend sub-domains of the platform.</p>
                </div>
                <button
                  onClick={() => setShowAddTenant(true)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors"
                >
                  + Add Tenant Instance
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                      <th className="pb-3">Instance Name</th>
                      <th className="pb-3">Subdomain Domain</th>
                      <th className="pb-3">Region</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">DB Pool</th>
                      <th className="pb-3">Controls Override</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenants.map(t => (
                      <tr key={t.id} className="border-b border-zinc-900/60 hover:bg-zinc-900/10">
                        <td className="py-4 text-white font-semibold flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${t.status === 'ACTIVE' ? 'bg-cyber-neon animate-pulse' : 'bg-zinc-600'}`} />
                          {t.name}
                        </td>
                        <td className="py-4 text-zinc-400 font-mono">{t.domain}</td>
                        <td className="py-4 text-zinc-400 font-mono">{t.region}</td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.status === 'ACTIVE' ? 'bg-emerald-950/40 text-cyber-neon border border-emerald-800' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-4 text-zinc-300 font-mono">{t.dbPool} / 150</td>
                        <td className="py-4 flex gap-2">
                          <button
                            onClick={() => handleToggleTenantStatus(t.id)}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${t.status === 'ACTIVE' ? 'bg-red-950 hover:bg-red-900 text-red-500' : 'bg-emerald-950 hover:bg-emerald-900 text-cyber-neon'}`}
                          >
                            {t.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modules and Params Configuration Column */}
            <div className="space-y-6">
              {/* Core Modules Toggle List */}
              <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
                <h3 className="font-bold text-sm text-white">System Core Modules</h3>
                <p className="text-zinc-500 text-xs">Enable or disable core system integrations on-the-fly.</p>
                
                <div className="space-y-4 pt-2">
                  {modules.map(m => (
                    <div key={m.id} className="flex justify-between items-start gap-4 p-3 bg-zinc-900/40 rounded-xl border border-zinc-900/60">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-white">{m.name}</div>
                        <div className="text-[10px] text-zinc-500 leading-normal">{m.desc}</div>
                      </div>
                      
                      {/* Interactive Switch */}
                      <button
                        onClick={() => handleToggleModule(m.id)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-all duration-300 ${m.enabled ? 'bg-indigo-600 flex justify-end' : 'bg-zinc-800 flex justify-start'}`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-md block" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Overridable System Params */}
              <div className="p-6 rounded-2xl border border-dark-border bg-zinc-950 space-y-4">
                <h3 className="font-bold text-sm text-white">Platform System Parameters</h3>
                
                <form onSubmit={handleSaveParams} className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-semibold uppercase">Max Bid limit per listing ($)</label>
                    <input
                      type="number"
                      value={paramsConfig.maxBidLimit}
                      onChange={(e) => setParamsConfig(prev => ({ ...prev, maxBidLimit: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-dark-border text-white font-mono text-xs outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 font-semibold uppercase">Anti-Sniping (sec)</label>
                      <input
                        type="number"
                        value={paramsConfig.antiSnipingSec}
                        onChange={(e) => setParamsConfig(prev => ({ ...prev, antiSnipingSec: parseInt(e.target.value) || 0 }))}
                        className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-dark-border text-white font-mono text-xs outline-none focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 font-semibold uppercase">Platform Fee (%)</label>
                      <input
                        type="number"
                        value={paramsConfig.platformFee}
                        onChange={(e) => setParamsConfig(prev => ({ ...prev, platformFee: parseInt(e.target.value) || 0 }))}
                        className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-dark-border text-white font-mono text-xs outline-none focus:border-indigo-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-semibold uppercase">Escrow Hold grace period (days)</label>
                    <input
                      type="number"
                      value={paramsConfig.escrowReleaseDays}
                      onChange={(e) => setParamsConfig(prev => ({ ...prev, escrowReleaseDays: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-dark-border text-white font-mono text-xs outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs transition-colors"
                  >
                    Save Parameters Override
                  </button>
                </form>
              </div>
            </div>

          </div>

          {/* Toast Notification */}
          {toastMsg && (
            <div className="fixed bottom-4 right-4 z-50 p-4 rounded-xl bg-indigo-950 border border-indigo-800 text-indigo-300 text-xs font-semibold shadow-2xl flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-indigo-400 animate-ping" />
              {toastMsg}
            </div>
          )}

          {/* Add Tenant Modal */}
          {showAddTenant && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
              <div className="w-full max-w-md p-6 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Add Subdomain Tenant Node</h3>
                  <p className="text-zinc-500 text-xs mt-0.5">Partition the database layer and isolate resources for an enterprise client.</p>
                </div>

                <form onSubmit={handleAddTenant} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400 font-semibold">Tenant Display Name</label>
                    <input
                      type="text"
                      placeholder="e.g. US-West Auction Center"
                      value={newTenantName}
                      onChange={(e) => setNewTenantName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-indigo-500 transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400 font-semibold">Subdomain Domain</label>
                    <input
                      type="text"
                      placeholder="e.g. us-west.auctiox.com"
                      value={newTenantDomain}
                      onChange={(e) => setNewTenantDomain(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm font-mono outline-none focus:border-indigo-500 transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400 font-semibold">Database Region</label>
                    <select
                      value={newTenantRegion}
                      onChange={(e) => setNewTenantRegion(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-white text-sm outline-none focus:border-indigo-500 transition-all"
                    >
                      <option value="us-east-1">us-east-1 (N. Virginia)</option>
                      <option value="eu-central-1">eu-central-1 (Frankfurt)</option>
                      <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
                      <option value="us-west-2">us-west-2 (Oregon)</option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddTenant(false)}
                      className="flex-1 py-2.5 rounded-xl bg-zinc-900 border border-dark-border text-zinc-400 hover:text-white font-bold text-xs transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors"
                    >
                      Register Node
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
