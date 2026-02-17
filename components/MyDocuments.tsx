
import React, { useState } from 'react';
import { NotarizedDocument, User } from '../types';
import { FileText, Search, ArrowRight, Ban, Download, CheckCircle2, ShieldAlert } from 'lucide-react';
import { blockchain } from '../services/blockchainService';

interface MyDocumentsProps {
  user: User;
  documents: NotarizedDocument[];
}

export const MyDocuments: React.FC<MyDocumentsProps> = ({ user, documents }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const myDocs = documents.filter(doc => doc.ownerId === user.id);
  const filtered = myDocs.filter(doc => 
    doc.metadata.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.hash.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold">Personal Vault</h3>
          <p className="text-neutral-500 text-sm">Overview of all documents notarized by your identity.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
          <input 
            type="text" 
            placeholder="Search vault..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-blue-500 transition-all w-full md:w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((doc) => (
          <div key={doc.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-neutral-700 transition-all group flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl ${doc.status === 'REVOKED' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-400'}`}>
                <FileText size={24} />
              </div>
              <div className="flex flex-col items-end">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase mb-1 ${
                  doc.status === 'REVOKED' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'
                }`}>
                  {doc.status}
                </span>
                <span className="text-xs text-neutral-500 mono">Height #{doc.blockHeight}</span>
              </div>
            </div>

            <h4 className="font-bold text-lg mb-2 truncate group-hover:text-blue-400 transition-colors">
              {doc.metadata.title}
            </h4>
            <p className="text-xs text-neutral-500 line-clamp-2 mb-4 h-8">
              {doc.metadata.summary}
            </p>

            <div className="space-y-3 mt-auto">
              <div className="flex justify-between text-xs border-t border-neutral-800 pt-4">
                <span className="text-neutral-500">Category</span>
                <span className="text-neutral-300 font-medium">{doc.metadata.category}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-neutral-500">Notarized</span>
                <span className="text-neutral-300 font-medium">{new Date(doc.timestamp).toLocaleDateString()}</span>
              </div>
            </div>
            
            <div className="mt-6 flex gap-2">
               <button className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-[10px] font-bold uppercase py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5">
                <Download size={14} /> Certificate
              </button>
              <button className="flex-1 border border-neutral-800 hover:border-neutral-700 text-[10px] font-bold uppercase py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5">
                Details <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-24 bg-neutral-900/50 border border-dashed border-neutral-800 rounded-3xl text-center">
            <div className="flex justify-center mb-4">
              <ShieldAlert size={48} className="text-neutral-700" />
            </div>
            <p className="text-neutral-500 font-medium">No documents found in your personal vault.</p>
            <p className="text-xs text-neutral-600 mt-1">Notarized documents will appear here automatically.</p>
          </div>
        )}
      </div>
    </div>
  );
};
