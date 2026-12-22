import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, Signal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, Role, User } from '../models';
import { isJwtExpired } from '../utils/jwt';
import { TokenStorage } from './token-storage.service';
import { UserService } from './user.service';
import { environment } from '../../envirenement/environment.development';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly router: Router = inject(Router);
  private readonly storage: TokenStorage = inject(TokenStorage);
  private readonly users: UserService = inject(UserService);
  private readonly url: string = environment.apiUrl;

  private readonly _user = signal<User | null>(this.storage.user);

  readonly user: Signal<User | null> = this._user.asReadonly();
  readonly isConnecte: Signal<boolean> = computed(() => this._user() !== null);
  readonly isConducteur: Signal<boolean> = computed(
    () => this._user()?.roles?.includes('ROLE_CONDUCTEUR') ?? false,
  );
  readonly isAdmin: Signal<boolean> = computed(
    () => this._user()?.roles?.includes('ROLE_ADMIN') ?? false,
  );

  get token(): string | null {
    return this.storage.token;
  }

  /** Token présent et non expiré. Purge la session si le token a expiré. */
  isAuthenticated(): boolean {
    const token = this.storage.token;
    if (!token) return false;
    if (isJwtExpired(token)) {
      this.clearSession();
      return false;
    }
    return true;
  }

  hasRole(role: Role): boolean {
    return this._user()?.roles?.includes(role) ?? false;
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.url}/login`, credentials).pipe(
      tap((res) => {
        this.storage.saveSession(res);
        this._user.set(res.user);
        void this.router.navigateByUrl(this.homeFor(res.user));
      }),
    );
  }

  register(data: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/register`, data);
  }

  /** Recharge le profil (après validation admin, le rôle conducteur apparaît ici). */
  refreshUser(): void {
    if (!this.storage.token) return;
    this.users.me().subscribe({
      next: (u) => {
        this.storage.saveUser(u);
        this._user.set(u);
      },
      error: () => {
        /* 401 déjà géré par errorInterceptor */
      },
    });
  }

  /** JWT sans état : la déconnexion est purement locale (aucun appel serveur). */
  logout(): void {
    this.clearSession();
    void this.router.navigateByUrl('/login');
  }

  private clearSession(): void {
    this.storage.clear();
    this._user.set(null);
  }

  private homeFor(user: User): string {
    if (user.roles.includes('ROLE_ADMIN')) return '/admin';
    if (user.roles.includes('ROLE_CONDUCTEUR')) return '/mes-trajets';
    return '/trajets';
  }
}