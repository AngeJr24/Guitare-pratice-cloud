import { __decorate } from "tslib";
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
/** Provides authenticated playlist operations and collaborative playback. */
let PlaylistService = class PlaylistService {
    http = inject(HttpClient);
    list() {
        return this.http.get('/api/playlists');
    }
    get(id) {
        return this.http.get(`/api/playlists/${id}`);
    }
    create(name, visibility) {
        return this.http.post('/api/playlists', { name, visibility });
    }
    update(id, name, visibility) {
        return this.http.patch(`/api/playlists/${id}`, { name, visibility });
    }
    delete(id) {
        return this.http.delete(`/api/playlists/${id}`);
    }
    addTrack(playlistId, trackId) {
        return this.http.post(`/api/playlists/${playlistId}/tracks`, { trackId });
    }
    removeTrack(playlistId, trackId) {
        return this.http.delete(`/api/playlists/${playlistId}/tracks/${trackId}`);
    }
    audio(playlistId, trackId) {
        return this.http.get(`/api/playlists/${playlistId}/tracks/${trackId}/audio`, {
            responseType: 'blob',
        });
    }
};
PlaylistService = __decorate([
    Injectable({ providedIn: 'root' })
], PlaylistService);
export { PlaylistService };
