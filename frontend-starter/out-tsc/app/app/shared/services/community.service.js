import { __decorate } from "tslib";
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
let CommunityService = class CommunityService {
    http = inject(HttpClient);
    list(page = 1, limit = 10, scope = 'recent', visibility = 'all') {
        const params = { page, limit };
        if (scope !== 'recent') {
            params['scope'] = scope;
        }
        if (visibility !== 'all') {
            params['visibility'] = visibility;
        }
        return this.http.get('/api/posts', {
            params,
        });
    }
    create(content, visibility = 'public', media = []) {
        const body = new FormData();
        body.append('visibility', visibility);
        if (content.trim()) {
            body.append('content', content.trim());
        }
        for (const file of media) {
            body.append('media', file);
        }
        return this.http.post('/api/posts', body);
    }
    update(id, content, visibility) {
        return this.http.patch(`/api/posts/${id}`, {
            content,
            visibility,
        });
    }
    delete(id) {
        return this.http.delete(`/api/posts/${id}`);
    }
    react(postId, reaction) {
        return this.http.put(`/api/posts/${postId}/reaction`, {
            reaction,
        });
    }
    comments(postId) {
        return this.http.get(`/api/posts/${postId}/comments`);
    }
    addComment(postId, content) {
        return this.http.post(`/api/posts/${postId}/comments`, {
            content,
        });
    }
    audio(id) {
        return this.http.get(`/api/posts/${id}/audio`, { responseType: 'blob' });
    }
    media(postId, mediaId) {
        return this.http.get(`/api/posts/${postId}/media/${mediaId}`, {
            responseType: 'blob',
        });
    }
};
CommunityService = __decorate([
    Injectable({ providedIn: 'root' })
], CommunityService);
export { CommunityService };
