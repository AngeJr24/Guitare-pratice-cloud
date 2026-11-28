import { __decorate } from "tslib";
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
/** Encapsulates all HTTP operations for backing tracks. */
let TrackService = class TrackService {
    http = inject(HttpClient);
    list(page = 1, limit = 5, search = '') {
        const query = search.trim();
        return this.http.get('/api/tracks', {
            params: { page, limit, ...(query ? { search: query } : {}) },
        });
    }
    listTracklists() {
        return this.http.get('/api/tracklists');
    }
    upload(file, title) {
        const body = new FormData();
        body.append('audio', file);
        body.append('title', title);
        return this.http.post('/api/tracks', body, {
            observe: 'events',
            reportUploadProgress: true,
        });
    }
    delete(id) {
        return this.http.delete(`/api/tracks/${id}`);
    }
    audio(id) {
        return this.http.get(`/api/tracks/${id}/audio`, {
            responseType: 'blob',
        });
    }
};
TrackService = __decorate([
    Injectable({ providedIn: 'root' })
], TrackService);
export { TrackService };
