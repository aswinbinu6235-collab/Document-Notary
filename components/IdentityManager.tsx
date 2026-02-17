
import React, { useState } from 'react';
import { Fingerprint, Key, Copy, CheckCircle2, User as UserIcon, Shield } from 'lucide-react';
import { User } from '../types';

interface IdentityManagerProps {
  user: User;
}

export const IdentityManager: React.FC<IdentityManagerProps> = ({ user }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(user.publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Cryptographic Identity</h3>
        <p className="text-neutral-400">Your unique blockchain profile and public key signature.</p>
      </div>

      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-[-20px] right-[-20px] opacity-10 group-hover:scale-110 transition-transform">
            <Fingerprint size={200} />
          </div>
          
          <div className="relative">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-white/20 p-2 rounded-lg">
                <Shield size={24} className="text-white" />
              </div>
              <div className="font-bold text-white text-xl">BlockSeal Passport</div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-white/60 text-xs uppercase tracking-widest font-bold mb-1">Alias</div>
                  <div className="text-white text-lg font-semibold">{user.alias}</div>
                </div>
                <div>
                  <div className="text-white/60 text-xs uppercase tracking-widest font-bold mb-1">Username</div>
                  <div className="text-white text-lg font-semibold">@{user.username}</div>
                </div>
              </div>
              
              <div>
                <div className="text-white/60 text-xs uppercase tracking-widest font-bold mb-1">Global Public Key</div>
                <div className="flex items-center gap-3">
                  <div className="mono text-xs text-white/90 bg-black/20 px-3 py-2 rounded-lg border border-white/10 truncate flex-1">
                    {user.publicKey}
                  </div>
                  <button 
                    onClick={copyToClipboard}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                  >
                    {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-2 text-white/80 text-xs">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                Mainnet Profile Active
              </div>
              <div className="text-white/40 text-[10px] mono">SECURED BY ED25519</div>
            </div>
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h4 className="font-bold mb-4 flex items-center gap-2">
            <Key size={18} className="text-blue-500" />
            Security Notice
          </h4>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Your identity is uniquely generated and stored on the local network nodes. 
            All documents you notarize are cryptographically signed with your private key 
            (stored securely in your local profile) and can be verified by anyone with your public key.
          </p>
        </div>
      </div>
    </div>
  );
};
