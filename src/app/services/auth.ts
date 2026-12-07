import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { User } from '../models/user';

interface Session {
  token: string;
  user: User;
}

const KEY = 'sportify.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8085/api';
  private token: string | null = null;
  private users = signal<User[]>([]);

  currentUser = signal<User | null>(null);
  isLoggedIn = computed(() => this.currentUser() !== null);
  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  constructor() {
    this.restore();
  }

  private restore() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const session: Session = JSON.parse(raw);
      if (this.expired(session.token)) {
        localStorage.removeItem(KEY);
        return;
      }
      this.token = session.token;
      this.currentUser.set(session.user);
      if (session.user.role === 'ADMIN') {
        this.loadUsers();
      }
    } catch {
      localStorage.removeItem(KEY);
    }
  }

  private expired(token: string): boolean {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 < Date.now();
  }

  private start(session: Session) {
    this.token = session.token;
    this.currentUser.set(session.user);
    try {
      localStorage.setItem(KEY, JSON.stringify(session));
    } catch {
      // stockage indisponible : la session reste valable jusqu'au rechargement
    }
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      const session = await firstValueFrom(
        this.http.post<Session>(`${this.url}/auth/login`, { email, password })
      );
      this.start(session);
      if (session.user.role === 'ADMIN') {
        await this.loadUsers();
      }
      return true;
    } catch {
      return false;
    }
  }

  async register(fullName: string, email: string, password: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post<User>(`${this.url}/auth/register`, { fullName, email, password })
      );
      return await this.login(email, password);
    } catch {
      return false;
    }
  }

  async loadUsers(): Promise<void> {
    try {
      const list = await firstValueFrom(
        this.http.get<User[]>(`${this.url}/users`, { headers: this.authHeader() })
      );
      this.users.set(list);
    } catch (e) {
      console.error('Impossible de charger les utilisateurs', e);
    }
  }

  authHeader(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  async updateProfile(fullName: string, email: string): Promise<boolean> {
    if (!this.currentUser()) return false;
    try {
      const session = await firstValueFrom(
        this.http.put<Session>(`${this.url}/users/me`, { fullName, email }, { headers: this.authHeader() })
      );
      this.start(session);
      if (session.user.role === 'ADMIN') {
        await this.loadUsers();
      }
      return true;
    } catch {
      return false;
    }
  }

  async changePassword(current: string, next: string): Promise<boolean> {
    if (!this.currentUser()) return false;
    try {
      await firstValueFrom(
        this.http.put<void>(`${this.url}/users/me/password`, { current, next }, { headers: this.authHeader() })
      );
      return true;
    } catch {
      return false;
    }
  }

  list(): User[] {
    return this.users();
  }

  logout() {
    this.currentUser.set(null);
    this.users.set([]);
    this.token = null;
    try {
      localStorage.removeItem(KEY);
    } catch {
      // rien à nettoyer
    }
  }
}