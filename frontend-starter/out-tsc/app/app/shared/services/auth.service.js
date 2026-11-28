import { __decorate } from "tslib";
import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
/** Handles authentication and the current user's profile. */
let AuthService = class AuthService {
    http = inject(HttpClient);
    currentUser = signal(null);
    token = signal(this.readStoredToken());
    readStoredToken() {
        try {
            return localStorage.getItem('gpc_token');
        }
        catch {
            return null;
        }
    }
    restoreSession() {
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
    login(email, password) {
        return this.http
            .post('/api/auth/login', { email, password })
            .pipe(tap((response) => this.storeAuthentication(response)));
    }
    register(name, email, password) {
        return this.http
            .post('/api/auth/register', { name, email, password })
            .pipe(tap((response) => this.storeAuthentication(response)));
    }
    requestPasswordReset(email) {
        return this.http.post('/api/auth/password-reset/request', { email });
    }
    confirmPasswordReset(token, password) {
        return this.http.post('/api/auth/password-reset/confirm', { token, password });
    }
    profile() {
        return this.http
            .get('/api/users/me')
            .pipe(tap((user) => this.currentUser.set(user)));
    }
    update(name) {
        return this.http
            .put('/api/users/me', { name })
            .pipe(tap((user) => this.currentUser.set(user)));
    }
    uploadProfilePhoto(file) {
        const body = new FormData();
        body.append('photo', file);
        return this.http
            .post('/api/users/me/photo', body)
            .pipe(tap((user) => this.currentUser.set(user)));
    }
    profilePhoto() {
        return this.http.get('/api/users/me/photo', { responseType: 'blob' });
    }
    memberPhoto(memberId) {
        return this.http.get(`/api/members/${encodeURIComponent(memberId)}/photo`, {
            responseType: 'blob',
        });
    }
    deleteProfilePhoto() {
        return this.http
            .delete('/api/users/me/photo')
            .pipe(tap(() => {
            const user = this.currentUser();
            if (user) {
                this.currentUser.set({ ...user, profilePhoto: null });
            }
        }));
    }
    logout() {
        console.log('[auth] logout called');
        localStorage.removeItem('gpc_token');
        this.token.set(null);
        this.currentUser.set(null);
    }
    storeAuthentication(response) {
        localStorage.setItem('gpc_token', response.token);
        this.token.set(response.token);
        this.currentUser.set(response.user);
    }
};
AuthService = __decorate([
    Injectable({ providedIn: 'root' })
], AuthService);
export { AuthService };
