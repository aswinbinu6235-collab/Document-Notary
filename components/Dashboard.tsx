import React, { useMemo, useState, useEffect } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { NotarizedDocument } from '../types';
import { 
  FileText, 
  Shield, 
  Activity, 
  Database, 
  TrendingUp, 
  Clock, 
  ChevronRight,
  User,
  Zap,
  CheckCircle2,
  Ban,
  ExternalLink,
  Copy,
  LayoutGrid,
  Search
} from 'lucide-react';

interface DashboardProps {
  documents: NotarizedDocument[];
}

const TimeAgo = ({ timestamp }: { timestamp: number }) => {
  const [now, setNow] = useState(Date.now());
  
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.floor((now - timestamp) / 1000);
  if (seconds < 60) return <span>{seconds}s ago</span>;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return <span>{minutes}m ago</span>;
  const hours = Math.floor(minutes / 60);
  return <span>{hours}h ago</span>;
};

export const Dashboard: React.FC<DashboardProps> = ({ documents }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stats = [
    { label: 'Total TXs', value: documents.length, icon: Zap, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { label: 'Network Health', value: '100%', icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Base Fee', value: '12 Gwei', icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Blocks', value: documents.length > 0 ? documents.length + 1 : 1, icon: Database, color: 'text-violet-400', bg: 'bg-violet-400/10' },
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const recentTransactions = [...documents].reverse().slice(0, 10);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Network Pulse */}
      <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 bg-slate-900/40 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          Ethereum Mainnet Connected
        </div>
        <span className="opacity-20">|</span>
        <span>ChainID: 1</span>
        <span className="opacity-20">|</span>
        <span>TPS: 15.4</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl hover:bg-slate-900/60 transition-all cursor-default">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${stat.bg} ${stat.color}`}>
                <stat.icon size={18} />
              </div>
              <Activity size={12} className="text-slate-700" />
            </div>
            <div className="text-xl font-bold tracking-tight">{stat.value}</div>
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Transactions Table - Etherscan Style */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold flex items-center gap-2 text-slate-300">
            <LayoutGrid size={16} className="text-indigo-500" />
            Latest Transactions
          </h3>
          <button className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors">View All</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-separate border-spacing-0">
            <thead>
              <tr className="bg-slate-950/40">
                <th className="px-6 py-4 text-slate-500 font-bold uppercase tracking-widest">Tx Hash</th>
                <th className="px-6 py-4 text-slate-500 font-bold uppercase tracking-widest">Block</th>
                <th className="px-6 py-4 text-slate-500 font-bold uppercase tracking-widest">Age</th>
                <th className="px-6 py-4 text-slate-500 font-bold uppercase tracking-widest">Signer</th>
                <th className="px-6 py-4 text-slate-500 font-bold uppercase tracking-widest text-right">Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-400 mono font-medium">{tx.id.substring(0, 12)}...</span>
                      <button onClick={() => copyToClipboard(tx.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-slate-400">
                        {copiedId === tx.id ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-slate-300 font-bold">#{tx.blockHeight}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    <TimeAgo timestamp={tx.timestamp} />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center">
                        <User size={10} className="text-slate-400" />
                      </div>
                      <span className="mono text-slate-400">{tx.ownerId.substring(0, 6)}...{tx.ownerId.substring(tx.ownerId.length - 4)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="px-2 py-1 bg-slate-800 rounded border border-slate-700 text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                      {tx.metadata.category}
                    </span>
                  </td>
                </tr>
              ))}
              {recentTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-600 italic">No transactions found on the network.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
