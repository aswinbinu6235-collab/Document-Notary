
import React, { useState, useMemo } from 'react';
import { Block, NotarizedDocument } from '../types';
import { Box, Hash, Clock, Cpu, X, FileText, Info, Users, Tag, Calendar, Database, ArrowRight, Search, AlertCircle, Ban, Download } from 'lucide-react';
import { blockchain } from '../services/blockchainService';

interface LedgerProps {
  chain: Block[];
}

export const Ledger: React.FC<LedgerProps> = ({ chain }) => {
  const [selectedTx, setSelectedTx] = useState<NotarizedDocument | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChain = useMemo(() => {
    if (!searchTerm) return chain;
    const lower = searchTerm.toLowerCase();
    return chain.map(block => ({
      ...block,
      transactions: block.transactions.filter(tx => 
        tx.metadata.title.toLowerCase().includes(lower) ||
        tx.hash.toLowerCase().includes(lower) ||
        tx.id.toLowerCase().includes(lower)
      )
    })).filter(block => block.transactions.length > 0 || block.height === 0);
  }, [chain, searchTerm]);

  const closeModal = () => setSelectedTx(null);

  const downloadCertificate = (tx: NotarizedDocument) => {
    const cert = {
      certificate_type: "Digital Notary Proof",
      notary_system: "BlockSeal",
      transaction_id: tx.id,
      block_height: tx.blockHeight,
      timestamp: new Date(tx.timestamp).toISOString(),
      file_hash: tx.hash,
      original_filename: tx.originalName,
      signer: tx.signer || "System Authenticated",
      metadata: tx.metadata
    };
    const blob = new Blob([JSON.stringify(cert, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BlockSeal-Proof-${tx.id.substring(0, 8)}.json`;
    a.click();
  };

  const handleRevoke = (txId: string) => {
    if (confirm("Are you sure you want to mark this document as revoked? This action is recorded on the blockchain state.")) {
      blockchain.revokeDocument(txId);
      closeModal();
      // Since chain is passed as prop, the parent needs to refresh or we assume blockchain service is source of truth
      window.location.reload(); // Simple refresh for state sync
    }
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold">Mainnet Explorer</h3>
          <p className="text-neutral-500 text-sm">Visualizing the decentralized sequence of blocks.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
          <input 
            type="text" 
            placeholder="Search by title, hash or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-blue-500 transition-all w-full md:w-80"
          />
        </div>
      </div>

      <div className="space-y-4">
        {[...filteredChain].reverse().map((block, idx) => (
          <div key={block.height} className="group relative">
            {idx < filteredChain.length - 1 && (
              <div className="absolute left-6 top-16 bottom-[-16px] w-0.5 bg-neutral-800 group-hover:bg-blue-900/50 transition-colors"></div>
            )}
            
            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 hover:border-neutral-700 transition-all hover:translate-x-1">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex items-center gap-4 min-w-[140px]">
                  <div className={`p-3 rounded-xl ${block.height === 0 ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    <Box size={24} />
                  </div>
                  <div>
                    <div className="text-xs text-neutral-500 font-bold uppercase tracking-wider">Block</div>
                    <div className="font-mono text-xl font-bold">#{block.height}</div>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase">
                      <Hash size={12} /> Hash
                    </div>
                    <div className="mono text-xs truncate text-neutral-300 bg-black/30 p-2 rounded-lg border border-neutral-800">
                      {block.hash}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase">
                      <Clock size={12} /> Timestamp
                    </div>
                    <div className="text-sm font-medium">
                      {new Date(block.timestamp).toLocaleString()}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase">
                      <Cpu size={12} /> Metadata
                    </div>
                    <div className="text-xs text-neutral-400">
                      {block.transactions.length} Transaction(s) • Nonce: {block.nonce}
                    </div>
                  </div>
                </div>
              </div>

              {block.transactions.length > 0 && (
                <div className="mt-6 pt-6 border-t border-neutral-800">
                  <div className="text-xs text-neutral-500 uppercase font-bold mb-3">Transactions in this block</div>
                  <div className="space-y-2">
                    {block.transactions.map((tx, txIdx) => (
                      <div 
                        key={txIdx} 
                        onClick={() => setSelectedTx(tx)}
                        className="group/tx bg-black/20 p-3 rounded-xl border border-neutral-800/50 flex items-center justify-between hover:bg-neutral-800/40 hover:border-blue-500/30 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-1.5 h-1.5 rounded-full ${tx.status === 'REVOKED' ? 'bg-red-500' : 'bg-blue-500'} group-hover/tx:scale-150 transition-transform`}></div>
                          <span className={`text-sm font-medium transition-colors ${tx.status === 'REVOKED' ? 'text-neutral-500 line-through' : 'group-hover/tx:text-blue-400'}`}>
                            {tx.metadata.title}
                          </span>
                          {tx.status === 'REVOKED' && (
                            <span className="text-[10px] text-red-500 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20 uppercase font-bold">Revoked</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-neutral-500">
                           <span className="text-[10px] mono">
                            TXID: {tx.id.substring(0, 8)}...
                          </span>
                          <ArrowRight size={14} className="group-hover/tx:text-blue-500 group-hover/tx:translate-x-1 transition-all" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {block.height === 0 && (
                <div className="mt-4 px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg text-xs inline-block">
                  Genesis Block
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={closeModal}>
          <div 
            className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/50">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${selectedTx.status === 'REVOKED' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                  {selectedTx.status === 'REVOKED' ? <Ban size={20} /> : <FileText size={20} />}
                </div>
                <div>
                  <h4 className="font-bold text-lg flex items-center gap-2">
                    Transaction Details
                    {selectedTx.status === 'REVOKED' && <span className="text-xs text-red-500 uppercase font-bold px-2 py-0.5 bg-red-500/10 rounded">Revoked</span>}
                  </h4>
                  <p className="text-xs text-neutral-500 mono">{selectedTx.id}</p>
                </div>
              </div>
              <button 
                onClick={closeModal}
                className="p-2 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-neutral-800/30 p-4 rounded-2xl border border-neutral-800/50">
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase mb-2">
                    <Tag size={12} /> Category
                  </div>
                  <div className="text-sm font-medium">{selectedTx.metadata.category}</div>
                </div>
                <div className="bg-neutral-800/30 p-4 rounded-2xl border border-neutral-800/50">
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase mb-2">
                    <Calendar size={12} /> Timestamp
                  </div>
                  <div className="text-sm font-medium">{new Date(selectedTx.timestamp).toLocaleString()}</div>
                </div>
              </div>

              {selectedTx.signer && (
                <div className="bg-neutral-800/30 p-4 rounded-2xl border border-neutral-800/50">
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase mb-2">
                    <Users size={12} /> Digital Signer
                  </div>
                  <div className="mono text-xs text-blue-400 break-all">{selectedTx.signer}</div>
                </div>
              )}

              <div className="bg-neutral-800/30 p-4 rounded-2xl border border-neutral-800/50">
                <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase mb-2">
                  <Info size={12} /> Summary
                </div>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {selectedTx.metadata.summary}
                </p>
              </div>

              <div className="bg-neutral-800/30 p-4 rounded-2xl border border-neutral-800/50">
                <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase mb-2">
                  <Users size={12} /> Involved Parties
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedTx.metadata.parties.map((party, i) => (
                    <span key={i} className="px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-medium rounded-lg border border-blue-500/20">
                      {party}
                    </span>
                  ))}
                  {selectedTx.metadata.parties.length === 0 && (
                    <span className="text-neutral-500 text-sm italic">No specific parties identified</span>
                  )}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-neutral-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase">
                    <Hash size={12} /> Full Cryptographic Hash
                  </div>
                  <div className="mono text-[11px] break-all text-neutral-300 bg-black/40 p-3 rounded-xl border border-neutral-800 select-all">
                    {selectedTx.hash}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase">
                      <Database size={12} /> Block Height
                    </div>
                    <div className="text-sm font-bold text-blue-500">#{selectedTx.blockHeight}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-bold uppercase">
                      <FileText size={12} /> Original File
                    </div>
                    <div className="text-sm font-medium truncate">{selectedTx.originalName}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 bg-neutral-900/50 border-t border-neutral-800 flex justify-between items-center">
              <div className="flex gap-2">
                <button 
                  onClick={() => downloadCertificate(selectedTx)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm font-bold rounded-xl transition-colors flex items-center gap-2"
                >
                  <Download size={16} /> Certificate
                </button>
                {selectedTx.status === 'ACTIVE' && (
                  <button 
                    onClick={() => handleRevoke(selectedTx.id)}
                    className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 border border-red-500/20"
                  >
                    <Ban size={16} /> Revoke
                  </button>
                )}
              </div>
              <button 
                onClick={closeModal}
                className="px-6 py-2 bg-neutral-800 hover:bg-neutral-700 text-sm font-bold rounded-xl transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
