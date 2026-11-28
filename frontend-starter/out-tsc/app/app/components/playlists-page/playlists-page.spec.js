import '@angular/compiler';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { of, Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../shared/services/auth.service';
import { PlaylistService } from '../../shared/services/playlist.service';
import { TrackService } from '../../shared/services/track.service';
import { PlaylistsPageComponent } from './playlists-page';
describe('PlaylistsPageComponent', () => {
    const routeProvider = (ownedPlaylistsOnly = false) => ({
        provide: ActivatedRoute,
        useValue: { snapshot: { data: { ownedPlaylistsOnly } } },
    });
    it('saves a public visibility change for the playlist owner', () => {
        const playlist = {
            id: 'playlist-1',
            name: 'Jam',
            visibility: 'private',
            owner: { id: 'member-1', name: 'Membre' },
            trackCount: 0,
            tracks: [],
            createdAt: '',
            updatedAt: '',
        };
        const update = vi.fn(() => of({ ...playlist, visibility: 'public' }));
        const injector = Injector.create({
            providers: [
                routeProvider(),
                {
                    provide: AuthService,
                    useValue: { currentUser: signal({ id: 'member-1', name: 'Membre' }) },
                },
                {
                    provide: PlaylistService,
                    useValue: { list: () => of([]), get: () => of(playlist), update },
                },
                {
                    provide: TrackService,
                    useValue: {
                        list: () => of({ items: [], page: 1, limit: 20, total: 0, pages: 1 }),
                    },
                },
            ],
        });
        const component = runInInjectionContext(injector, () => new PlaylistsPageComponent());
        component.selectedPlaylist.set(playlist);
        component.editName.setValue('Jam');
        component.editVisibility.setValue('public');
        component.savePlaylist();
        expect(update).toHaveBeenCalledWith('playlist-1', 'Jam', 'public');
        expect(component.selectedPlaylist()?.visibility).toBe('public');
        injector.destroy();
    });
    it('only lets the owner or a contributor remove the corresponding track', () => {
        const currentUser = signal({ id: 'member-1', name: 'Membre' });
        const auth = { currentUser };
        const playlistService = {
            list: () => of([]),
            get: () => of({}),
        };
        const trackService = {
            list: () => of({ items: [], page: 1, limit: 20, total: 0, pages: 1 }),
        };
        const injector = Injector.create({
            providers: [
                routeProvider(),
                { provide: AuthService, useValue: auth },
                { provide: PlaylistService, useValue: playlistService },
                { provide: TrackService, useValue: trackService },
            ],
        });
        const component = runInInjectionContext(injector, () => new PlaylistsPageComponent());
        const playlist = {
            id: 'playlist-1',
            name: 'Jam',
            visibility: 'collaborative',
            owner: { id: 'owner-1', name: 'Créateur' },
            trackCount: 1,
            createdAt: '',
            updatedAt: '',
        };
        const contribution = {
            track: {
                id: 'track-1',
                title: 'Riff',
                originalName: 'riff.mp3',
                mimeType: 'audio/mpeg',
                size: 12,
            },
            addedBy: 'member-1',
            addedAt: '',
        };
        component.selectedPlaylist.set(playlist);
        expect(component.canRemoveTrack(contribution)).toBe(true);
        component.selectedPlaylist.set({ ...playlist, visibility: 'public' });
        expect(component.canRemoveTrack(contribution)).toBe(false);
        component.selectedPlaylist.set({ ...playlist, owner: { id: 'member-1', name: 'Membre' } });
        expect(component.canRemoveTrack({ ...contribution, addedBy: 'other-member' })).toBe(true);
        injector.destroy();
    });
    it('offers only personally uploaded tracks that are not already in the playlist', () => {
        const ownedTrack = {
            id: 'track-1',
            ownerId: 'member-1',
            title: 'Riff',
            originalName: 'riff.mp3',
            mimeType: 'audio/mpeg',
            size: 12,
            createdAt: '',
        };
        const unusedTrack = { ...ownedTrack, id: 'track-2', title: 'Solo' };
        const playlist = {
            id: 'playlist-1',
            name: 'Jam',
            visibility: 'private',
            owner: { id: 'member-1', name: 'Membre' },
            trackCount: 1,
            tracks: [{
                    track: {
                        id: 'track-1',
                        title: 'Riff',
                        originalName: 'riff.mp3',
                        mimeType: 'audio/mpeg',
                        size: 12,
                    },
                    addedBy: 'member-1',
                    addedAt: '',
                }],
            createdAt: '',
            updatedAt: '',
        };
        const trackService = {
            list: (page) => of({
                items: page === 1 ? [ownedTrack] : [unusedTrack],
                page,
                limit: 20,
                total: 21,
                pages: 2,
            }),
        };
        const injector = Injector.create({
            providers: [
                routeProvider(),
                {
                    provide: AuthService,
                    useValue: { currentUser: signal({ id: 'member-1', name: 'Membre' }) },
                },
                {
                    provide: PlaylistService,
                    useValue: { list: () => of([]), get: () => of(playlist) },
                },
                {
                    provide: TrackService,
                    useValue: trackService,
                },
            ],
        });
        const component = runInInjectionContext(injector, () => new PlaylistsPageComponent());
        component.selectedPlaylist.set(playlist);
        expect(component.availableTracks().map((track) => track.id)).toEqual(['track-2']);
        injector.destroy();
    });
    it('filters accessible playlists and the selected playlist tracks independently', () => {
        const playlist = {
            id: 'playlist-1',
            name: 'Répétition du soir',
            visibility: 'public',
            owner: { id: 'owner-1', name: 'Alex' },
            trackCount: 2,
            tracks: [
                {
                    track: {
                        id: 'track-1',
                        title: 'Riff blues',
                        originalName: 'riff.mp3',
                        mimeType: 'audio/mpeg',
                        size: 12,
                    },
                    addedBy: 'owner-1',
                    addedAt: '',
                },
                {
                    track: {
                        id: 'track-2',
                        title: 'Solo jazz',
                        originalName: 'solo.mp3',
                        mimeType: 'audio/mpeg',
                        size: 12,
                    },
                    addedBy: 'owner-1',
                    addedAt: '',
                },
            ],
            createdAt: '',
            updatedAt: '',
        };
        const injector = Injector.create({
            providers: [
                routeProvider(),
                {
                    provide: AuthService,
                    useValue: { currentUser: signal({ id: 'owner-1', name: 'Alex' }) },
                },
                {
                    provide: PlaylistService,
                    useValue: { list: () => of([]) },
                },
                {
                    provide: TrackService,
                    useValue: {
                        list: () => of({ items: [], page: 1, limit: 20, total: 0, pages: 1 }),
                    },
                },
            ],
        });
        const component = runInInjectionContext(injector, () => new PlaylistsPageComponent());
        component.playlists.set([playlist]);
        component.selectedPlaylist.set(playlist);
        component.playlistSearch.set('soir');
        component.trackSearch.set('solo');
        expect(component.filteredPlaylists().map((item) => item.id)).toEqual(['playlist-1']);
        expect(component.filteredPlaylistTracks().map((entry) => entry.track.id)).toEqual(['track-2']);
        injector.destroy();
    });
    it('shows only playlists created by the connected member in their playlist view', () => {
        const ownPlaylist = {
            id: 'my-playlist',
            name: 'Mes répétitions',
            visibility: 'private',
            owner: { id: 'member-1', name: 'Membre' },
            trackCount: 0,
            tracks: [],
            createdAt: '',
            updatedAt: '',
        };
        const sharedPlaylist = {
            ...ownPlaylist,
            id: 'shared-playlist',
            name: 'Playlist partagée',
            visibility: 'public',
            owner: { id: 'member-2', name: 'Autre membre' },
        };
        const injector = Injector.create({
            providers: [
                routeProvider(true),
                {
                    provide: AuthService,
                    useValue: { currentUser: signal({ id: 'member-1', name: 'Membre' }) },
                },
                {
                    provide: PlaylistService,
                    useValue: { list: () => of([sharedPlaylist, ownPlaylist]) },
                },
                {
                    provide: TrackService,
                    useValue: {
                        list: () => of({ items: [], page: 1, limit: 20, total: 0, pages: 1 }),
                    },
                },
            ],
        });
        const component = runInInjectionContext(injector, () => new PlaylistsPageComponent());
        expect(component.filteredPlaylists().map((playlist) => playlist.id)).toEqual([
            'my-playlist',
        ]);
        component.playlistSearch.set('shared');
        expect(component.filteredPlaylists()).toEqual([]);
        injector.destroy();
    });
    it('selects a member track that loads after opening a collaborative playlist', () => {
        const playlist = {
            id: 'playlist-1',
            name: 'Jam collaboratif',
            visibility: 'collaborative',
            owner: { id: 'owner-1', name: 'Créateur' },
            trackCount: 0,
            tracks: [],
            createdAt: '',
            updatedAt: '',
        };
        const memberTrack = {
            id: 'member-track',
            ownerId: 'member-1',
            title: 'Mon riff',
            originalName: 'riff.mp3',
            mimeType: 'audio/mpeg',
            size: 12,
            createdAt: '',
        };
        const trackResponse = new Subject();
        const addTrack = vi.fn(() => of({
            ...playlist,
            tracks: [{
                    track: {
                        id: memberTrack.id,
                        title: memberTrack.title,
                        originalName: memberTrack.originalName,
                        mimeType: memberTrack.mimeType,
                        size: memberTrack.size,
                    },
                    addedBy: 'member-1',
                    addedAt: '',
                }],
            trackCount: 1,
        }));
        const injector = Injector.create({
            providers: [
                routeProvider(),
                {
                    provide: AuthService,
                    useValue: { currentUser: signal({ id: 'member-1', name: 'Membre' }) },
                },
                {
                    provide: PlaylistService,
                    useValue: {
                        list: () => of([playlist]),
                        get: () => of(playlist),
                        addTrack,
                    },
                },
                {
                    provide: TrackService,
                    useValue: { list: () => trackResponse.asObservable() },
                },
            ],
        });
        const component = runInInjectionContext(injector, () => new PlaylistsPageComponent());
        component.openPlaylist(playlist);
        expect(component.selectedTrackId.value).toBe('');
        trackResponse.next({
            items: [memberTrack],
            page: 1,
            limit: 20,
            total: 1,
            pages: 1,
        });
        expect(component.selectedTrackId.value).toBe(memberTrack.id);
        component.addTrack();
        expect(addTrack).toHaveBeenCalledWith(playlist.id, memberTrack.id);
        injector.destroy();
    });
});
