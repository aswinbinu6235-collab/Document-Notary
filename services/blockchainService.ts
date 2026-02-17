import { Block, NotarizedDocument } from '../types';
import { keccak256, toUtf8Bytes, getBytes } from 'ethers';

/**
 * Keccak-256 implementation using Ethers.js (Ethereum standard)
 */
export async function ethereumHash(message: string): Promise<string> {
  return keccak256(toUtf8Bytes(message));
}

export async function hashFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      const hash = keccak256(new Uint8Array(arrayBuffer));
      resolve(hash);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

const STORAGE_KEY = 'blockseal_eth_chain';

export class Blockchain {
  private chain: Block[] = [];

  constructor() {
    this.loadChain();
    if (this.chain.length === 0) {
      this.createGenesisBlock();
    }
  }

  private async createGenesisBlock() {
    const genesisBlock: Block = {
      height: 0,
      timestamp: Date.now(),
      transactions: [],
      previousHash: "0x" + "0".repeat(64),
      nonce: 0,
      hash: "0x" + "0".repeat(64)
    };
    this.chain.push(genesisBlock);
    this.saveChain();
  }

  private loadChain() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      this.chain = JSON.parse(data);
    }
  }

  private saveChain() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.chain));
  }

  public getChain() {
    return this.chain;
  }

  public getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  public async addDocument(docData: Omit<NotarizedDocument, 'blockHeight' | 'previousHash' | 'status'>): Promise<Block> {
    const lastBlock = this.getLatestBlock();
    
    // Gas simulation for Ethereum feel
    const gasUsed = 21000 + Math.floor(Math.random() * 5000);
    
    const newDoc: NotarizedDocument = {
      ...docData,
      status: 'ACTIVE',
      blockHeight: lastBlock.height + 1,
      previousHash: lastBlock.hash
    };

    const blockData = `${lastBlock.hash}-${Date.now()}-${JSON.stringify(newDoc)}`;
    const newBlock: Block = {
      height: lastBlock.height + 1,
      timestamp: Date.now(),
      transactions: [newDoc],
      previousHash: lastBlock.hash,
      nonce: Math.floor(Math.random() * 1000000),
      hash: keccak256(toUtf8Bytes(blockData))
    };

    this.chain.push(newBlock);
    this.saveChain();
    return newBlock;
  }

  public revokeDocument(txId: string) {
    this.chain = this.chain.map(block => ({
      ...block,
      transactions: block.transactions.map(tx => 
        tx.id === txId ? { ...tx, status: 'REVOKED' } : tx
      )
    }));
    this.saveChain();
  }

  public findByHash(hash: string): NotarizedDocument | null {
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.hash === hash) return tx;
      }
    }
    return null;
  }

  public getAllDocuments(): NotarizedDocument[] {
    return this.chain.flatMap(block => block.transactions);
  }

  public getDocumentsByOwner(ownerId: string): NotarizedDocument[] {
    return this.getAllDocuments().filter(doc => doc.ownerId.toLowerCase() === ownerId.toLowerCase());
  }
}

export const blockchain = new Blockchain();
