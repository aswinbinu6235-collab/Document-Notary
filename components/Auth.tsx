import React, { useState } from 'react';
import { Shield, Lock, User, Mail, ArrowRight, Loader2, Wallet } from 'lucide-react';
import { authService } from '../services/authService';
import { User as UserType } from '../types';
import { BrowserProvider } from 'ethers';

interface AuthProps {
  onLogin: (user: UserType) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [alias, setAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const connectWallet = async () => {
    setError('');
    setLoading(true);
    try {
      if (!(window as any).ethereum) {
        throw new Error('Please install MetaMask to use Ethereum-based notary.');
      }
      
      const provider = new BrowserProvider((window as any).ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const address = accounts[0];
      
      // Auto-register/login based on Ethereum address
      const user = authService.web3Login(address);
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const user = authService.login(username, password);
        if (user) {
          onLogin(user);
        } else {
          setError('Invalid credentials');
        }
      } else {
        if (!username || !password || !alias) {
          setError('All fields are required');
          setLoading(false);
          return;
        }
        const user = authService.register(username, password, alias);
        if (user) {
          onLogin(user);
        } else {
          setError('Username already exists');
        }
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#05070a]">
      <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-4 bg-indigo-600 rounded-3xl mb-6 shadow-2xl shadow-indigo-600/20">
            <Shield size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">BLOCKSEAL</h1>
          <p className="text-slate-500 font-medium tracking-tight">Ethereum-Based Decentralized Notary</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl">
          <button 
            onClick={connectWallet}
            disabled={loading}
            className="w-full bg-white text-black hover:bg-slate-200 py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl disabled:opacity-50 mb-8"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (
              <>
                <Wallet size={20} />
                Connect with Ethereum
              </>
            )}
          </button>

          <div className="relative flex items-center gap-4 mb-8">
            <div className="flex-1 h-px bg-slate-800"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">or use vault account</span>
            <div className="flex-1 h-px bg-slate-800"></div>
          </div>

          <h2 className="text-xl font-bold mb-6">{isLogin ? 'Vault Access' : 'Create Vault'}</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500 block mb-2 px-1">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black border border-slate-800 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-500 transition-colors text-sm"
                  placeholder="Enter vault username"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-2 px-1">Display Name</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input 
                    type="text"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    className="w-full bg-black border border-slate-800 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-500 transition-colors text-sm"
                    placeholder="e.g. Satoshi Nakamoto"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500 block mb-2 px-1">Master Key</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black border border-slate-800 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-500 transition-colors text-sm"
                  placeholder="Enter vault password"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-400 text-xs font-medium bg-red-400/10 border border-red-400/20 p-3 rounded-xl">
                {error}
              </div>
            )}

            <button 
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  {isLogin ? 'Sign In' : 'Register Identity'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-slate-500 hover:text-white text-xs font-medium transition-colors"
            >
              {isLogin ? "Don't have an account? Create one" : "Already registered? Sign in instead"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
