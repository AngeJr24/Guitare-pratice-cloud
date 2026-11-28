import { __decorate } from "tslib";
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { PlaylistService } from '../../shared/services/playlist.service';
import { TrackService } from '../../shared/services/track.service';
let PlaylistsPageComponent = class PlaylistsPageComponent {
    playlistsApi = inject(PlaylistService);
    tracksApi = inject(TrackService);
    route = inject(ActivatedRoute);
    audioRequest;
    auth = inject(AuthService);
    ownedPlaylistsOnly = this.route.snapshot.data['ownedPlaylistsOnly'] === true;
    playlists = signal([]);
    personalTracks = signal([]);
    selectedPlaylist = signal(null);
    loadingPlaylists = signal(false);
    loadingTracks = signal(false);
    saving = signal(false);
    addingTrack = signal(false);
    removingTrackId = signal(null);
    deletingPlaylist = signal(false);
    listError = signal(null);
    trackError = signal(null);
    actionError = signal(null);
    actionSuccess = signal(null);
    audioUrl = signal('');
    audioError = signal(null);
    currentAudioTrackId = signal(null);
    currentAudioTrackTitle = signal(null);
    selectedTrackId = new FormControl('', { nonNullable: true });
    playlistSearch = signal('');
    trackSearch = signal('');
    createForm = new FormGroup({
        name: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.maxLength(80)],
        }),
        visibility: new FormControl('private', { nonNullable: true }),
    });
    editName = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(80)],
    });
    editVisibility = new FormControl('private', { nonNullable: true });
    editForm = new FormGroup({
        name: this.editName,
        visibility: this.editVisibility,
    });
    availableTracks = computed(() => {
        const playlistTrackIds = new Set((this.selectedPlaylist()?.tracks ?? []).map((entry) => entry.track.id));
        return this.personalTracks().filter((track) => !playlistTrackIds.has(track.id));
    });
    filteredPlaylists = computed(() => {
        const query = this.playlistSearch().trim().toLocaleLowerCase();
        const playlists = this.ownedPlaylistsOnly
            ? this.playlists().filter((playlist) => this.isOwner(playlist))
            : this.playlists();
        return playlists.filter((playlist) => `${playlist.name} ${playlist.owner.name} ${playlist.visibility}`
            .toLocaleLowerCase()
            .includes(query));
    });
    filteredPlaylistTracks = computed(() => {
        const query = this.trackSearch().trim().toLocaleLowerCase();
        return (this.selectedPlaylist()?.tracks ?? []).filter((entry) => `${entry.track.title} ${entry.track.originalName}`
            .toLocaleLowerCase()
            .includes(query));
    });
    constructor() {
        this.loadPlaylists();
        this.loadTracks();
    }
    ngOnDestroy() {
        this.releaseAudio();
    }
    loadPlaylists() {
        this.loadingPlaylists.set(true);
        this.listError.set(null);
        this.playlistsApi.list().subscribe({
            next: (playlists) => {
                this.playlists.set(playlists);
                this.loadingPlaylists.set(false);
                const selected = this.selectedPlaylist();
                if (selected) {
                    const updated = playlists.find((playlist) => playlist.id === selected.id);
                    if (updated) {
                        this.openPlaylist(updated);
                    }
                    else {
                        this.selectedPlaylist.set(null);
                    }
                }
            },
            error: (error) => {
                console.error('[PlaylistsPage] Chargement des playlists impossible', error);
                this.listError.set(this.getErrorMessage(error, 'Chargement des playlists impossible.'));
                this.loadingPlaylists.set(false);
            },
        });
    }
    loadTracks() {
        this.loadingTracks.set(true);
        this.trackError.set(null);
        this.tracksApi.list(1, 20).subscribe({
            next: (firstPage) => {
                const remainingPages = Array.from({ length: Math.max(0, firstPage.pages - 1) }, (_value, index) => this.tracksApi.list(index + 2, 20));
                if (!remainingPages.length) {
                    this.personalTracks.set(firstPage.items);
                    this.updateTrackSelection();
                    this.loadingTracks.set(false);
                    return;
                }
                forkJoin(remainingPages).subscribe({
                    next: (pages) => {
                        this.personalTracks.set([
                            ...firstPage.items,
                            ...pages.flatMap((page) => page.items),
                        ]);
                        this.updateTrackSelection();
                        this.loadingTracks.set(false);
                    },
                    error: (error) => {
                        console.error('[PlaylistsPage] Chargement des pages de pistes impossible', error);
                        this.trackError.set(this.getErrorMessage(error, 'Chargement de la bibliothèque impossible.'));
                        this.loadingTracks.set(false);
                    },
                });
            },
            error: (error) => {
                console.error('[PlaylistsPage] Chargement des pistes impossible', error);
                this.trackError.set(this.getErrorMessage(error, 'Chargement de la bibliothèque impossible.'));
                this.loadingTracks.set(false);
            },
        });
    }
    openPlaylist(playlist) {
        this.actionError.set(null);
        this.trackSearch.set('');
        this.playlistsApi.get(playlist.id).subscribe({
            next: (details) => {
                this.selectedPlaylist.set(details);
                this.editName.setValue(details.name);
                this.editVisibility.setValue(details.visibility);
                this.updateTrackSelection(true);
                this.releaseAudio();
            },
            error: (error) => {
                console.error('[PlaylistsPage] Ouverture de la playlist impossible', error);
                this.actionError.set(this.getErrorMessage(error, 'Ouverture de la playlist impossible.'));
            },
        });
    }
    createPlaylist() {
        if (this.createForm.invalid || this.saving()) {
            this.createForm.markAllAsTouched();
            return;
        }
        this.saving.set(true);
        this.actionError.set(null);
        const { name, visibility } = this.createForm.getRawValue();
        this.playlistsApi.create(name.trim(), visibility).subscribe({
            next: (playlist) => {
                this.playlists.update((items) => [playlist, ...items]);
                this.createForm.reset({ name: '', visibility: 'private' });
                this.saving.set(false);
                this.openPlaylist(playlist);
            },
            error: (error) => {
                console.error('[PlaylistsPage] Création impossible', error);
                this.actionError.set(this.getErrorMessage(error, 'Création de la playlist impossible.'));
                this.saving.set(false);
            },
        });
    }
    savePlaylist() {
        const playlist = this.selectedPlaylist();
        if (!playlist || !this.isOwner(playlist) || this.editName.invalid || this.saving()) {
            this.editName.markAsTouched();
            return;
        }
        this.saving.set(true);
        this.actionError.set(null);
        this.playlistsApi
            .update(playlist.id, this.editName.value.trim(), this.editVisibility.value)
            .subscribe({
            next: (updated) => {
                this.replacePlaylist({ ...updated, tracks: playlist.tracks });
                this.actionSuccess.set('Playlist mise à jour.');
                this.saving.set(false);
            },
            error: (error) => {
                console.error('[PlaylistsPage] Modification impossible', error);
                this.actionError.set(this.getErrorMessage(error, 'Modification de la playlist impossible.'));
                this.saving.set(false);
            },
        });
    }
    deletePlaylist() {
        const playlist = this.selectedPlaylist();
        if (!playlist || !this.isOwner(playlist) || this.deletingPlaylist()) {
            return;
        }
        if (!globalThis.confirm?.(`Supprimer définitivement la playlist « ${playlist.name} » ?`)) {
            return;
        }
        this.deletingPlaylist.set(true);
        this.actionError.set(null);
        this.playlistsApi.delete(playlist.id).subscribe({
            next: () => {
                this.playlists.update((items) => items.filter((item) => item.id !== playlist.id));
                this.selectedPlaylist.set(null);
                this.releaseAudio();
                this.deletingPlaylist.set(false);
            },
            error: (error) => {
                console.error('[PlaylistsPage] Suppression impossible', error);
                this.actionError.set(this.getErrorMessage(error, 'Suppression de la playlist impossible.'));
                this.deletingPlaylist.set(false);
            },
        });
    }
    addTrack() {
        const playlist = this.selectedPlaylist();
        const trackId = this.selectedTrackId.value;
        if (!playlist || !trackId || this.addingTrack()) {
            return;
        }
        this.addingTrack.set(true);
        this.actionError.set(null);
        this.playlistsApi.addTrack(playlist.id, trackId).subscribe({
            next: (updated) => {
                this.replacePlaylist(updated);
                this.actionSuccess.set('Piste ajoutée à la playlist.');
                this.addingTrack.set(false);
            },
            error: (error) => {
                console.error('[PlaylistsPage] Ajout de piste impossible', error);
                this.actionError.set(this.getErrorMessage(error, 'Ajout de la piste impossible.'));
                this.addingTrack.set(false);
            },
        });
    }
    canRemoveTrack(entry) {
        const playlist = this.selectedPlaylist();
        const userId = this.auth.currentUser()?.id;
        return !!playlist && (this.isOwner(playlist) ||
            (playlist.visibility === 'collaborative' && entry.addedBy === userId));
    }
    removeTrack(entry) {
        const playlist = this.selectedPlaylist();
        if (!playlist || !this.canRemoveTrack(entry) || this.removingTrackId()) {
            return;
        }
        this.removingTrackId.set(entry.track.id);
        this.actionError.set(null);
        this.playlistsApi.removeTrack(playlist.id, entry.track.id).subscribe({
            next: (updated) => {
                if (this.currentAudioTrackId() === entry.track.id) {
                    this.releaseAudio();
                }
                this.replacePlaylist(updated);
                this.removingTrackId.set(null);
            },
            error: (error) => {
                console.error('[PlaylistsPage] Retrait de piste impossible', error);
                this.actionError.set(this.getErrorMessage(error, 'Retrait de la piste impossible.'));
                this.removingTrackId.set(null);
            },
        });
    }
    playTrack(entry) {
        const playlist = this.selectedPlaylist();
        if (!playlist) {
            return;
        }
        this.releaseAudio();
        this.audioError.set(null);
        this.currentAudioTrackId.set(entry.track.id);
        this.currentAudioTrackTitle.set(entry.track.title);
        this.audioRequest = this.playlistsApi.audio(playlist.id, entry.track.id).subscribe({
            next: (blob) => this.audioUrl.set(URL.createObjectURL(blob)),
            error: (error) => {
                console.error('[PlaylistsPage] Lecture audio impossible', error);
                this.audioError.set(this.getErrorMessage(error, 'Lecture audio impossible.'));
                this.currentAudioTrackId.set(null);
                this.currentAudioTrackTitle.set(null);
            },
        });
    }
    isOwner(playlist) {
        return playlist.owner.id === this.auth.currentUser()?.id;
    }
    replacePlaylist(playlist) {
        this.selectedPlaylist.set(playlist);
        this.playlists.update((items) => items.map((item) => item.id === playlist.id
            ? { ...item, trackCount: playlist.trackCount, name: playlist.name, visibility: playlist.visibility }
            : item));
        this.updateTrackSelection();
    }
    updateTrackSelection(reset = false) {
        const availableTracks = this.availableTracks();
        const selectedTrackIsAvailable = availableTracks.some((track) => track.id === this.selectedTrackId.value);
        if (reset || !selectedTrackIsAvailable) {
            this.selectedTrackId.setValue(availableTracks[0]?.id ?? '');
        }
    }
    releaseAudio() {
        this.audioRequest?.unsubscribe();
        this.audioRequest = undefined;
        const currentUrl = this.audioUrl();
        if (currentUrl) {
            URL.revokeObjectURL(currentUrl);
        }
        this.audioUrl.set('');
        this.currentAudioTrackId.set(null);
        this.currentAudioTrackTitle.set(null);
    }
    getErrorMessage(error, fallback) {
        if (error instanceof HttpErrorResponse && typeof error.error?.message === 'string') {
            return error.error.message;
        }
        return fallback;
    }
};
PlaylistsPageComponent = __decorate([
    Component({
        imports: [DatePipe, ReactiveFormsModule],
        templateUrl: './playlists-page.html',
        styleUrl: './playlists-page.css',
    })
], PlaylistsPageComponent);
export { PlaylistsPageComponent };
