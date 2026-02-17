import React, { useState, useRef } from 'react';
import { Upload, ShieldCheck, Loader2, FileText, CheckCircle2, Key } from 'lucide-react';
import { hashFile, blockchain } from '../services/blockchainService';
import { analyzeDocumentContent } from '../services/geminiService';
import { User } from '../types';

interface NotarizeFormProps {
  user: User;
  onSuccess: () => void;
}

export const NotarizeForm: React.FC<NotarizeFormProps> = ({ user, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'hashing' | 'analyzing' | 'mining' | 'success'>('idle');
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const processNotarization = async () => {
    if (!file) return;

    try {
      setStatus('hashing');
      const hash = await hashFile(file);

      setStatus('analyzing');
      const reader = new FileReader();
      const contentSnippet = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve((e.target?.result as string).substring(0, 5000));
        reader.readAsText(file.slice(0, 10000));
      });

      const metadata = await analyzeDocumentContent(file.name, contentSnippet);

      setStatus('mining');
      await new Promise(r => setTimeout(r, 1500));

      const newBlock = await blockchain.addDocument({
        id: crypto.randomUUID(),
        hash,
        originalName: file.name,
        fileType: file.type,
        fileSize: file.size,
        timestamp: Date.now(),
        ownerId: user.id,
        metadata,
        signer: user.publicKey
      });

      setResult(newBlock.transactions[0]);
      setStatus('success');
      onSuccess();
    } catch (error) {
      console.error(error);
      setStatus('idle');
      alert("An error occurred during notarization.");
    }
  };

  if (status === 'success' && result) {
    return (
      <div className="max-w-2xl mx-auto bg-neutral-900 border border-neutral-800 rounded-3xl p-8 text-center space-y-6 animate-in zoom-in duration-300">
        <div className="inline-flex items-center justify-center p-4 bg-green-500/10 rounded-full">
          <CheckCircle2 size={48} className="text-green-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Document Seal Secured</h2>
          <p className="text-neutral-400">The document hash has been etched into the immutable ledger.</p>
        </div>

        <div className="bg-black/50 border border-neutral-800 rounded-2xl p-6 text-left space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-neutral-500 mb-1">Block Height</div>
              <div className="font-mono text-blue-400"># {result.blockHeight}</div>
            </div>
            <div>
              <div className="text-neutral-500 mb-1">Timestamp</div>
              <div className="text-neutral-300">{new Date(result.timestamp).toLocaleString()}</div>
            </div>
          </div>
          <div>
            <div className="text-neutral-500 mb-1 text-sm">Digitally Signed By</div>
            <div className="font-mono text-[10px] truncate text-blue-300 bg-blue-500/5 p-2 rounded border border-blue-500/20">
              {result.signer} ({user.alias})
            </div>
          </div>
          <div>
            <div className="text-neutral-500 mb-1 text-sm">Transaction Hash</div>
            <div className="font-mono text-xs break-all text-neutral-300 bg-neutral-900 p-2 rounded border border-neutral-800">
              {result.hash}
            </div>
          </div>
        </div>

        <button 
          onClick={() => { setStatus('idle'); setFile(null); }}
          className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-600/20"
        >
          Notarize Another Document
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Notarize Asset</h2>
        <p className="text-neutral-400">Generate a unique cryptographic fingerprint linked to your identity.</p>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-4 text-blue-400">
        <Key size={20} />
        <p className="text-xs font-medium flex-1">Signing as <span className="font-bold">{user.alias}</span> • Identity ID: <span className="mono">{user.id.substring(0, 8)}</span></p>
      </div>

      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all cursor-pointer 
          ${file ? 'border-blue-500 bg-blue-500/5' : 'border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900'}`}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
        <div className="flex flex-col items-center gap-4">
          {file ? (
            <div className="p-4 bg-blue-500/20 rounded-2xl text-blue-400 animate-bounce">
              <FileText size={40} />
            </div>
          ) : (
            <div className="p-4 bg-neutral-800 rounded-2xl text-neutral-500">
              <Upload size={40} />
            </div>
          )}
          <div>
            <p className="font-medium text-lg">{file ? file.name : 'Select document to notarize'}</p>
            <p className="text-sm text-neutral-500 mt-1">{file ? `${(file.size / 1024).toFixed(1)} KB` : 'PDF, DOCX, TXT or Image'}</p>
          </div>
        </div>
      </div>

      {file && status === 'idle' && (
        <button 
          onClick={processNotarization}
          className="w-full bg-white text-black hover:bg-neutral-200 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-500/10"
        >
          <ShieldCheck size={24} />
          Seal Document on Blockchain
        </button>
      )}

      {status !== 'idle' && status !== 'success' && (
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3 p-8">
            <Loader2 className="animate-spin text-blue-500" size={32} />
            <div className="text-center">
              <p className="font-bold text-lg capitalize">{status}...</p>
              <p className="text-sm text-neutral-500">
                {status === 'hashing' && "Generating unique cryptographic fingerprint"}
                {status === 'analyzing' && "AI is extracting document metadata"}
                {status === 'mining' && "Adding record to the distributed ledger"}
              </p>
            </div>
          </div>
          <div className="w-full bg-neutral-800 h-1 rounded-full overflow-hidden">
             <div className="h-full bg-blue-500 animate-[loading_2s_infinite]" style={{width: '30%'}}></div>
          </div>
        </div>
      )}
    </div>
  );
};