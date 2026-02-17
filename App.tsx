import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FilePlus, Search, Database, Shield, Fingerprint, LogOut, User as UserIcon, Briefcase } from 'lucide-react';
import { ViewMode, NotarizedDocument, User } from './types';
import { blockchain } from './services/blockchainService';
import { authService } from './services/authService';
import { Dashboard } from './components/Dashboard';
import { NotarizeForm } from './components/NotarizeForm';
import { VerifyTool } from './components/VerifyTool';
import { Ledger } from './components/Ledger';
import { IdentityManager } from './components/IdentityManager';
import { MyDocuments } from './components/MyDocuments';
import { Auth } from './components/Auth';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [documents, setDocuments] = useState<NotarizedDocument[]>([]);
  const [init, setInit] = useState(false);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setDocuments(blockchain.getAllDocuments());
    setInit(true);
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setView(ViewMode.DASHBOARD);
    refreshDocs();
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setView(ViewMode.DASHBOARD);
  };

  const refreshDocs = () => {
    setDocuments(blockchain.getAllDocuments());
  };

  if (!init) return null;

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const navItems = [
    { mode: ViewMode.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { mode: ViewMode.MY_DOCUMENTS, label: 'My Documents', icon: Briefcase },
    { mode: ViewMode.NOTARIZE, label: 'Notarize', icon: FilePlus },
    { mode: ViewMode.VERIFY, label: 'Verify', icon: Search },
    { mode: ViewMode.LEDGER, label: 'Global Ledger', icon: Database },
    { mode: ViewMode.IDENTITY, label: 'Identity', icon: Fingerprint },
  ];

  return (
    <div className="min-h-screen flex bg-[#0a0a0a]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-neutral-800 flex flex-col p-6 fixed h-full bg-[#0a0a0a] z-20">
        <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => setView(ViewMode.DASHBOARD)}>
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-600/20">
            <Shield size={24} className="text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">BlockSeal</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.mode}
              onClick={() => setView(item.mode)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                view === item.mode
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                  : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-900'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="p-4 bg-neutral-900/50 rounded-2xl border border-neutral-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center">
                <UserIcon size={14} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{user.alias}</div>
                <div className="text-[10px] text-neutral-500 truncate">@{user.username}</div>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 text-xs font-bold text-neutral-500 hover:text-red-400 transition-colors uppercase tracking-widest"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          <div className="p-4 bg-black border border-neutral-900 rounded-2xl">
            <div className="text-xs text-neutral-600 uppercase tracking-widest font-bold mb-2">P2P Network</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-neutral-400">Node Synchronized</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-10 overflow-auto">
        <header className="mb-10 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {view === ViewMode.MY_DOCUMENTS ? 'Personal Vault' : 
               view === ViewMode.IDENTITY ? 'Passport' : 
               view.charAt(0) + view.slice(1).toLowerCase().replace('_', ' ')}
            </h2>
            <p className="text-neutral-500 mt-1">
              {view === ViewMode.DASHBOARD && 'Global network overview and real-time analytics.'}
              {view === ViewMode.MY_DOCUMENTS && 'Manage your personal notarized document collection.'}
              {view === ViewMode.NOTARIZE && 'Submit and cryptographically seal new assets.'}
              {view === ViewMode.VERIFY && 'Public validation of document integrity.'}
              {view === ViewMode.LEDGER && 'Immutable chain history for all network participants.'}
              {view === ViewMode.IDENTITY && 'Your unique cryptographic footprint and credentials.'}
            </p>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <div className="text-sm font-medium text-neutral-400">Ledger Height</div>
              <div className="mono text-blue-500 font-bold text-xl">#{documents.length + 1}</div>
            </div>
          </div>
        </header>

        <div className="relative pb-20">
          {view === ViewMode.DASHBOARD && <Dashboard documents={documents} />}
          {view === ViewMode.MY_DOCUMENTS && <MyDocuments user={user} documents={documents} />}
          {view === ViewMode.NOTARIZE && <NotarizeForm user={user} onSuccess={refreshDocs} />}
          {view === ViewMode.VERIFY && <VerifyTool />}
          {view === ViewMode.LEDGER && <Ledger chain={blockchain.getChain()} />}
          {view === ViewMode.IDENTITY && <IdentityManager user={user} />}
        </div>
      </main>
    </div>
  );
};

export default App;