import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { AuthResponse } from '../models/auth-response.model';
import { User } from '../models/user.model';

/** Handles authentication and the current user's profile. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly currentUser = signal<User | null>(null);
  readonly token = signal<string | null>(this.readStoredToken());

  private readStoredToken(): string | null {
    try {
      return localStorage.getItem('gpc_token');
    } catch {
      return null;
    }
  }

  restoreSession(): void {
    const storedToken = this.readStoredToken();
    if (!storedToken) {
      this.token.set(null);
      this.currentUser.set(null);
      return;
    }

    this.token.set(storedToken);
    this.profile().subscribe({
      next: (user) => this.currentUser.set(user),
      error: () => this.logout(),
    });
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(tap((response) => this.storeAuthentication(response)));
  }

  register(name: string, email: string, password: string) {
    return this.http
      .post<AuthResponse>('/api/auth/register', { name, email, password })
      .pipe(tap((response) => this.storeAuthentication(response)));
  }

  requestPasswordReset(email: string) {
    return this.http.post<{ message: string }>(
      '/api/auth/password-reset/request',
      { email },
    );
  }

  confirmPasswordReset(token: string, password: string) {
    return this.http.post<{ message: string }>(
      '/api/auth/password-reset/confirm',
      { token, password },
    );
  }

  profile() {
    return this.http
      .get<User>('/api/users/me')
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  update(name: string) {
    return this.http
      .put<User>('/api/users/me', { name })
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  uploadProfilePhoto(file: File) {
    const body = new FormData();
    body.append('photo', file);
    return this.http
      .post<User>('/api/users/me/photo', body)
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  profilePhoto() {
    return this.http.get('/api/users/me/photo', { responseType: 'blob' });
  }

  memberPhoto(memberId: string) {
    return this.http.get(`/api/members/${encodeURIComponent(memberId)}/photo`, {
      responseType: 'blob',
    });
  }

  deleteProfilePhoto() {
    return this.http
      .delete<void>('/api/users/me/photo')
      .pipe(
        tap(() => {
          const user = this.currentUser();
          if (user) {
            this.currentUser.set({ ...user, profilePhoto: null });
          }
        }),
      );
  }

  logout(): void {
    console.log('[auth] logout called');
    localStorage.removeItem('gpc_token');
    this.token.set(null);
    this.currentUser.set(null);
  }

  private storeAuthentication(response: AuthResponse): void {
    localStorage.setItem('gpc_token', response.token);
    this.token.set(response.token);
    this.currentUser.set(response.user);
  }
}
