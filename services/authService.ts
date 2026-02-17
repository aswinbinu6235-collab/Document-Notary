import { User } from '../types';

const USERS_KEY = 'blockseal_users_eth';
const SESSION_KEY = 'blockseal_session_eth';

export class AuthService {
  private users: User[] = [];

  constructor() {
    this.loadUsers();
  }

  private loadUsers() {
    const data = localStorage.getItem(USERS_KEY);
    if (data) {
      this.users = JSON.parse(data);
    }
  }

  private saveUsers() {
    localStorage.setItem(USERS_KEY, JSON.stringify(this.users));
  }

  public web3Login(address: string): User {
    let user = this.users.find(u => u.publicKey.toLowerCase() === address.toLowerCase());
    
    if (!user) {
      user = {
        id: address, // In Web3, the address is the unique ID
        username: address.substring(0, 10) + '...',
        publicKey: address,
        alias: 'Web3 User ' + address.substring(2, 6),
        createdAt: Date.now(),
      };
      this.users.push(user);
      this.saveUsers();
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  }

  public register(username: string, password: string, alias: string): User | null {
    if (this.users.find(u => u.username === username)) return null;

    // Simulate Ethereum address for local accounts
    const ethAddress = '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const newUser: User & { password?: string } = {
      id: ethAddress,
      username,
      publicKey: ethAddress,
      alias,
      createdAt: Date.now(),
      password // In a real app, this would be hashed
    };

    this.users.push(newUser as User);
    this.saveUsers();

    const { password: _, ...sessionUser } = newUser;
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser as User;
  }

  public login(username: string, password: string): User | null {
    const user = this.users.find((u: any) => u.username === username && u.password === password);
    
    if (user) {
      const { password: _, ...sessionUser } = user;
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      return sessionUser as User;
    }
    return null;
  }

  public logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  public getCurrentUser(): User | null {
    const data = localStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  }

  public getUserById(id: string): User | null {
    return this.users.find(u => u.id.toLowerCase() === id.toLowerCase()) || null;
  }
}

export const authService = new AuthService();
