
export interface User {
  id: string;
  username: string;
  publicKey: string;
  alias: string;
  createdAt: number;
}

export interface NotarizedDocument {
  id: string;
  hash: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  timestamp: number;
  ownerId: string; // The user who notarized it
  metadata: {
    title: string;
    summary: string;
    parties: string[];
    category: string;
  };
  blockHeight: number;
  previousHash: string;
  signer?: string; // Public key simulation
  status: 'ACTIVE' | 'REVOKED';
}

export interface Block {
  height: number;
  timestamp: number;
  transactions: NotarizedDocument[];
  previousHash: string;
  nonce: number;
  hash: string;
}

export enum ViewMode {
  DASHBOARD = 'DASHBOARD',
  MY_DOCUMENTS = 'MY_DOCUMENTS',
  NOTARIZE = 'NOTARIZE',
  VERIFY = 'VERIFY',
  LEDGER = 'LEDGER',
  IDENTITY = 'IDENTITY'
}
