import '@angular/compiler';
import { HttpClient } from '@angular/common/http';
import { Injector, runInInjectionContext } from '@angular/core';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service';
describe('AuthService', () => {
    const createService = (http) => {
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: http }],
        });
        return {
            injector,
            service: runInInjectionContext(injector, () => new AuthService()),
        };
    };
    it('uploads the selected profile photo as multipart form data', () => {
        const user = {
            id: 'user-1',
            name: 'Ange',
            email: 'ange@example.com',
            profilePhoto: { mimeType: 'image/png', size: 5 },
            createdAt: '2026-11-16T00:00:00.000Z',
        };
        const post = vi.fn((_url, _body) => of(user));
        const { injector, service } = createService({ post });
        const photo = new File(['photo'], 'profile.png', { type: 'image/png' });
        let response;
        service.uploadProfilePhoto(photo).subscribe((result) => {
            response = result;
        });
        expect(post).toHaveBeenCalledWith('/api/users/me/photo', expect.any(FormData));
        const body = post.mock.calls[0]?.[1];
        expect(body.get('photo')).toBe(photo);
        expect(service.currentUser()).toEqual(user);
        expect(response).toEqual(user);
        injector.destroy();
    });
    it('loads and deletes the connected user profile photo', () => {
        const blob = new Blob(['photo'], { type: 'image/png' });
        const get = vi.fn(() => of(blob));
        const deleteRequest = vi.fn(() => of(undefined));
        const { injector, service } = createService({ get, delete: deleteRequest });
        service.currentUser.set({
            id: 'user-1',
            name: 'Ange',
            email: 'ange@example.com',
            profilePhoto: { mimeType: 'image/png', size: 5 },
            createdAt: '2026-11-16T00:00:00.000Z',
        });
        service.profilePhoto().subscribe((result) => {
            expect(result).toBe(blob);
        });
        service.deleteProfilePhoto().subscribe();
        expect(get).toHaveBeenCalledWith('/api/users/me/photo', {
            responseType: 'blob',
        });
        expect(deleteRequest).toHaveBeenCalledWith('/api/users/me/photo');
        expect(service.currentUser()?.profilePhoto).toBeNull();
        injector.destroy();
    });
    it('loads another member profile photo through the authenticated API route', () => {
        const blob = new Blob(['member-photo'], { type: 'image/png' });
        const get = vi.fn((_url, _options) => of(blob));
        const { injector, service } = createService({ get });
        service.memberPhoto('member-2').subscribe((result) => {
            expect(result).toBe(blob);
        });
        expect(get).toHaveBeenCalledWith('/api/members/member-2/photo', {
            responseType: 'blob',
        });
        injector.destroy();
    });
    it('requests a password-reset email and submits a new password with its token', () => {
        const post = vi.fn((_url, _body) => of({ message: 'ok' }));
        const { injector, service } = createService({ post });
        service.requestPasswordReset('member@example.com').subscribe();
        service.confirmPasswordReset('reset-token', 'NewPassword123!').subscribe();
        expect(post).toHaveBeenNthCalledWith(1, '/api/auth/password-reset/request', { email: 'member@example.com' });
        expect(post).toHaveBeenNthCalledWith(2, '/api/auth/password-reset/confirm', { token: 'reset-token', password: 'NewPassword123!' });
        injector.destroy();
    });
});
