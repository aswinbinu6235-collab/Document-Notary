import React, { useState, useRef } from 'react';
import { Search, ShieldAlert, ShieldCheck, FileSearch, Loader2, ArrowRight, X, User as UserIcon } from 'lucide-react';
import { hashFile, blockchain } from '../services/blockchainService';
import { authService } from '../services/authService';
import { NotarizedDocument } from '../types';

export const VerifyTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [match, setMatch] = useState<NotarizedDocument | null | undefined>(undefined);
  const [ownerName, setOwnerName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const verifyDocument = async (selectedFile: File) => {
    setLoading(true);
    setMatch(undefined);
    setOwnerName(null);
    try {
      const hash = await hashFile(selectedFile);
      await new Promise(r => setTimeout(r, 1200));
      const record = blockchain.findByHash(hash);
      
      if (record) {
        const owner = authService.getUserById(record.ownerId);
        setOwnerName(owner ? `${owner.alias} (@${owner.username})` : 'Unknown Entity');
        setMatch(record);
      } else {
        setMatch(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      verifyDocument(selectedFile);
    }
  };

  const reset = () => {
    setFile(null);
    setMatch(undefined);
    setOwnerName(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Authenticity Check</h3>
        <p className="text-neutral-400">Validate the integrity of any document against the global ledger.</p>
      </div>

      {!file ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="group border-2 border-dashed border-neutral-800 hover:border-blue-500 hover:bg-blue-500/5 rounded-3xl p-16 text-center transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />
          <div className="flex flex-col items-center gap-4 relative">
            <div className="p-4 bg-neutral-900 rounded-2xl group-hover:text-blue-400 transition-colors">
              <FileSearch size={48} />
            </div>
            <div>
              <p className="text-lg font-semibold">Drop document here to verify</p>
              <p className="text-sm text-neutral-500 mt-1">Comparison is done locally; your file never leaves the browser.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 relative">
          <button 
            onClick={reset}
            className="absolute top-4 right-4 p-2 text-neutral-500 hover:text-white hover:bg-neutral-800 rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          <div className="flex items-center gap-6 mb-8">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${match ? 'bg-green-500/10 text-green-500' : match === null ? 'bg-red-500/10 text-red-500' : 'bg-neutral-800 text-neutral-400'}`}>
              <FileSearch size={32} />
            </div>
            <div>
              <div className="text-xl font-bold truncate max-w-xs">{file.name}</div>
              <div className="text-sm text-neutral-500">
                {loading ? 'Validating against nodes...' : match ? 'Integrity check complete.' : 'Hash mismatch detected.'}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-blue-500" size={40} />
              <div className="text-center">
                <p className="font-semibold text-neutral-300">Searching Distributed Ledger</p>
                <p className="text-sm text-neutral-500">Querying immutable state objects</p>
              </div>
            </div>
          ) : match === null ? (
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex items-start gap-4 animate-in zoom-in duration-300">
              <div className="p-3 bg-red-500/20 rounded-xl text-red-500">
                <ShieldAlert size={24} />
              </div>
              <div>
                <h4 className="font-bold text-red-400 text-lg">Verification Failed</h4>
                <p className="text-red-300/70 text-sm mt-1">This document hash was not found. It may have been modified since notarization, or it was never recorded on the BlockSeal network.</p>
                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => { reset(); fileInputRef.current?.click(); }}
                    className="flex items-center gap-2 text-sm font-semibold text-white bg-red-500/20 hover:bg-red-500/30 px-4 py-2 rounded-lg transition-all border border-red-500/30"
                  >
                    Rescan File
                  </button>
                  <button onClick={reset} className="text-sm font-semibold text-neutral-500 hover:text-white transition-colors">Dismiss</button>
                </div>
              </div>
            </div>
          ) : match ? (
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 animate-in zoom-in duration-300">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-green-500/20 rounded-xl text-green-500">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-green-400 text-lg">Asset Authenticity Verified</h4>
                  <p className="text-green-300/70 text-sm mt-1">Cryptographic proof found at block height #{match.blockHeight}. Document remains untampered.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-black/40 border border-neutral-800 p-4 rounded-xl flex flex-col">
                  <div className="text-[10px] text-neutral-500 uppercase font-bold mb-1 flex items-center gap-1.5">
                    <UserIcon size={10} className="text-blue-500" /> Notary Owner
                  </div>
                  <div className="text-sm font-bold text-blue-400">{ownerName}</div>
                </div>
                <div className="bg-black/40 border border-neutral-800 p-4 rounded-xl flex flex-col">
                  <div className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Notarization Date</div>
                  <div className="text-sm font-medium">{new Date(match.timestamp).toLocaleString()}</div>
                </div>
                <div className="bg-black/40 border border-neutral-800 p-4 rounded-xl flex flex-col">
                  <div className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Asset Title</div>
                  <div className="text-sm font-medium truncate">{match.metadata.title}</div>
                </div>
                <div className="bg-black/40 border border-neutral-800 p-4 rounded-xl flex flex-col">
                  <div className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Status</div>
                  <div className="text-sm font-bold text-green-500 uppercase flex items-center gap-1.5">
                    <ShieldCheck size={14} /> Immutable Match
                  </div>
                </div>
                <div className="md:col-span-2 bg-black/40 border border-neutral-800 p-4 rounded-xl">
                  <div className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Chain Transaction Fingerprint</div>
                  <div className="mono text-[10px] break-all text-neutral-400 mt-1 select-all cursor-copy">{match.hash}</div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />
    </div>
  );
};