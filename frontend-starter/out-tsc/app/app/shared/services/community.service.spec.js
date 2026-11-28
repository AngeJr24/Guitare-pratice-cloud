import '@angular/compiler';
import { HttpClient } from '@angular/common/http';
import { Injector, runInInjectionContext } from '@angular/core';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CommunityService } from './community.service';
describe('CommunityService', () => {
    it('requests the selected page of community posts', () => {
        const response = {
            items: [],
            page: 2,
            limit: 10,
            total: 12,
            pages: 2,
        };
        const get = vi.fn(() => of(response));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { get } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        let result;
        service.list(2).subscribe((page) => {
            result = page;
        });
        expect(get).toHaveBeenCalledWith('/api/posts', {
            params: { page: 2, limit: 10 },
        });
        expect(result).toEqual(response);
        injector.destroy();
    });
    it('requests only the current user posts with the selected visibility', () => {
        const get = vi.fn(() => of({
            items: [],
            page: 1,
            limit: 10,
            total: 0,
            pages: 1,
        }));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { get } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        service.list(1, 10, 'mine', 'private').subscribe();
        expect(get).toHaveBeenCalledWith('/api/posts', {
            params: {
                page: 1,
                limit: 10,
                scope: 'mine',
                visibility: 'private',
            },
        });
        injector.destroy();
    });
    it('sends post text and visibility as multipart form data', () => {
        const post = {
            id: 'post-1',
            author: { id: 'user-1', name: 'Ange' },
            content: 'Nouvelle découverte',
            visibility: 'public',
            audio: null,
            media: [],
            reactionCounts: {
                like: 0,
                love: 0,
                haha: 0,
                wow: 0,
                sad: 0,
                angry: 0,
            },
            myReaction: null,
            createdAt: '2026-10-14T00:00:00.000Z',
        };
        const postRequest = vi.fn((_url, _body) => of(post));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { post: postRequest } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        let result;
        service.create(post.content, 'public').subscribe((created) => {
            result = created;
        });
        expect(postRequest).toHaveBeenCalledWith('/api/posts', expect.any(FormData));
        const body = postRequest.mock.calls[0]?.[1];
        expect(body).toBeInstanceOf(FormData);
        if (!body) {
            throw new Error('Une publication doit utiliser multipart/form-data.');
        }
        expect(body.get('content')).toBe('Nouvelle découverte');
        expect(body.get('visibility')).toBe('public');
        expect(result).toEqual(post);
        injector.destroy();
    });
    it('includes media without adding an audio track identifier', () => {
        const postRequest = vi.fn((_url, _body) => of({}));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { post: postRequest } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        const photo = new File(['image'], 'photo.png', { type: 'image/png' });
        service.create('Découverte', 'private', [photo]).subscribe();
        const body = postRequest.mock.calls[0]?.[1];
        expect(body).toBeInstanceOf(FormData);
        if (!body) {
            throw new Error('Une publication doit utiliser multipart/form-data.');
        }
        expect(body.get('content')).toBe('Découverte');
        expect(body.get('visibility')).toBe('private');
        expect(body.get('trackId')).toBeNull();
        expect(body.getAll('media')).toHaveLength(1);
        injector.destroy();
    });
    it('updates a post with its new text and visibility', () => {
        const updated = {
            id: 'post-1',
            author: { id: 'user-1', name: 'Ange' },
            content: 'Texte modifié',
            visibility: 'private',
            reactionCounts: {
                like: 0,
                love: 0,
                haha: 0,
                wow: 0,
                sad: 0,
                angry: 0,
            },
            myReaction: null,
            createdAt: '2026-10-14T00:00:00.000Z',
        };
        const patch = vi.fn(() => of(updated));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { patch } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        let result;
        service.update('post-1', 'Texte modifié', 'private').subscribe((post) => {
            result = post;
        });
        expect(patch).toHaveBeenCalledWith('/api/posts/post-1', {
            content: 'Texte modifié',
            visibility: 'private',
        });
        expect(result).toEqual(updated);
        injector.destroy();
    });
    it('deletes the selected post', () => {
        const deleteRequest = vi.fn(() => of(undefined));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { delete: deleteRequest } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        service.delete('post-1').subscribe();
        expect(deleteRequest).toHaveBeenCalledWith('/api/posts/post-1');
        injector.destroy();
    });
    it('updates the current user reaction on a post', () => {
        const updated = {
            id: 'post-1',
            author: { id: 'user-1', name: 'Ange' },
            content: 'Une découverte',
            visibility: 'public',
            audio: null,
            media: [],
            reactionCounts: {
                like: 1,
                love: 0,
                haha: 0,
                wow: 0,
                sad: 0,
                angry: 0,
            },
            myReaction: 'like',
            createdAt: '2026-10-14T00:00:00.000Z',
        };
        const put = vi.fn(() => of(updated));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { put } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        service.react('post-1', 'like').subscribe();
        expect(put).toHaveBeenCalledWith('/api/posts/post-1/reaction', {
            reaction: 'like',
        });
        injector.destroy();
    });
    it('loads comments and sends a new comment', () => {
        const comment = {
            id: 'comment-1',
            author: { id: 'user-1', name: 'Ange' },
            content: 'Super !',
            createdAt: '2026-10-14T00:00:00.000Z',
        };
        const get = vi.fn(() => of([comment]));
        const post = vi.fn(() => of(comment));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { get, post } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        service.comments('post-1').subscribe();
        service.addComment('post-1', 'Super !').subscribe();
        expect(get).toHaveBeenCalledWith('/api/posts/post-1/comments');
        expect(post).toHaveBeenCalledWith('/api/posts/post-1/comments', {
            content: 'Super !',
        });
        injector.destroy();
    });
    it('loads media through the authenticated API service', () => {
        const blob = new Blob(['image']);
        const get = vi.fn(() => of(blob));
        const injector = Injector.create({
            providers: [{ provide: HttpClient, useValue: { get } }],
        });
        const service = runInInjectionContext(injector, () => new CommunityService());
        service.media('post-1', 'media-1').subscribe();
        expect(get).toHaveBeenCalledWith('/api/posts/post-1/media/media-1', {
            responseType: 'blob',
        });
        injector.destroy();
    });
});
