import { Injectable } from '@angular/core';
import { AuthResponse, User } from '../models';

const TOKEN_KEY = 'token';
const REFRESH_KEY = 'refresh';
const USER_KEY = 'user';

/** Unique point d'accès au stockage de session (tolère l'absence de localStorage, ex. SSR). */
@Injectable({ providedIn: 'root' })
export class TokenStorage {
  get token(): string | null {
    return this.read(TOKEN_KEY);
  }

  get refreshToken(): string | null {
    return this.read(REFRESH_KEY);
  }

  get user(): User | null {
    const raw = this.read(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  saveSession(res: AuthResponse): void {
    this.write(TOKEN_KEY, res.token);
    this.write(REFRESH_KEY, res.refreshToken);
    this.saveUser(res.user);
  }

  saveUser(user: User): void {
    this.write(USER_KEY, JSON.stringify(user));
  }

  clear(): void {
    [TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((k) => this.remove(k));
  }

  private read(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* stockage indisponible : on ignore */
    }
  }

  private remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
