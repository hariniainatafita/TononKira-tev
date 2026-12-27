import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Folder,
  Heart,
  ListMusic,
  Lock,
  Menu,
  Monitor,
  Music,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  Repeat1,
  Search,
  ShieldCheck,
  Shuffle,
  SkipBack,
  SkipForward,
  Smartphone,
  Timer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMBLEM_PUBLIC_PATH } from '../androidProject';
import { instrumentalEngine } from '../audio/instrumentalEngine';
import {
  BUNDLED_SONGS,
  INITIAL_CONTENT_VERSION,
  REMOTE_SYNC_NEW_SONGS,
  formatTime,
  getGradientForSong,
  type SongItem,
} from '../data/songsData';
import { PREVIEW_DEFAULT_ADMIN_PASSPHRASE, sha256FileHex, sha256Hex } from '../utils/crypto';
import { GradientArt } from './GradientArt';
import {
  AboutScreenView,
  ArtistsScreenView,
  HelpScreenView,
  HistoryScreenView,
  PlaylistsScreenView,
  SettingsScreenView,
  SyncScreenView,
  type PreviewFolder,
  type PreviewHistoryEntry,
  type PreviewPlaylist,
  type PreviewSettings,
  type PreviewSyncLog,
} from './TonokiraExtraScreens';
import { TonokiraSidebar, type PaletteTokens, type SidebarRoute } from './TonokiraSidebar';
import { WaveformCanvas } from './WaveformCanvas';

type AppScreen =
  | SidebarRoute
  | 'player'
  | 'artist-detail'
  | 'playlist-detail'
  | 'folder-detail'
  | 'admin-login'
  | 'admin-panel';

const FAV_STORAGE_KEY = 'tk_tev_favorites_v1';
const CUSTOM_SONGS_KEY = 'tk_tev_custom_songs_v1';
const DELETED_SONGS_KEY = 'tk_tev_deleted_songs_v1';
const VERSION_STORAGE_KEY = 'tk_tev_content_version_v1';
const ADMIN_HASH_KEY = 'tk_tev_admin_hash_v1';
const FOLDERS_KEY = 'tk_tev_folders_v1';
const PLAYLISTS_KEY = 'tk_tev_playlists_v1';
const HISTORY_KEY = 'tk_tev_history_v1';
const SETTINGS_KEY = 'tk_tev_settings_v1';
const SYNC_LOGS_KEY = 'tk_tev_sync_logs_v1';
const LAST_SYNC_KEY = 'tk_tev_last_sync_v1';

const DEFAULT_SETTINGS: PreviewSettings = {
  syncAuto: true,
  syncIntervalHours: 12,
  syncWifiOnly: true,
  syncOnOpen: true,
  accentColor: 'lavande',
  themeMode: 'dark',
  lyricsFontSize: 15,
  lyricsLineHeight: 1.5,
  lyricsAutoScroll: false,
  keepScreenOn: true,
  animateButtons: true,
  autoNext: true,
  shuffleDefault: false,
  repeatMode: 'off',
  playbackSpeed: 1,
  sleepTimerDefault: 0,
  notifNewSong: true,
  notifPlayback: true,
};

function getPaletteTokens(settings: PreviewSettings): PaletteTokens {
  const accents: Record<
    PreviewSettings['accentColor'],
    Pick<
      PaletteTokens,
      'primary' | 'primaryContainer' | 'onPrimaryContainer' | 'secondary' | 'secondaryContainer'
    >
  > = {
    lavande: {
      primary: '#B794F6',
      primaryContainer: '#4C1D95',
      onPrimaryContainer: '#E9D5FF',
      secondary: '#F472B6',
      secondaryContainer: '#831843',
    },
    mavokely: {
      primary: '#F472B6',
      primaryContainer: '#831843',
      onPrimaryContainer: '#FCE7F3',
      secondary: '#FB7185',
      secondaryContainer: '#881337',
    },
    maintso: {
      primary: '#34D399',
      primaryContainer: '#065F46',
      onPrimaryContainer: '#D1FAE5',
      secondary: '#10B981',
      secondaryContainer: '#064E3B',
    },
    volamena: {
      primary: '#FBBF24',
      primaryContainer: '#78350F',
      onPrimaryContainer: '#FEF3C7',
      secondary: '#F59E0B',
      secondaryContainer: '#92400E',
    },
  };

  const bgs: Record<
    PreviewSettings['themeMode'],
    Pick<PaletteTokens, 'background' | 'surface' | 'surfaceVariant' | 'outline'>
  > = {
    dark: {
      background: '#0F0F19',
      surface: '#1C1C2B',
      surfaceVariant: '#2A2A3D',
      outline: '#3F3F55',
    },
    amoled: {
      background: '#000000',
      surface: '#0D0D14',
      surfaceVariant: '#1A1A26',
      outline: '#2E2E40',
    },
    night_blue: {
      background: '#0A1120',
      surface: '#131D33',
      surfaceVariant: '#1E2B47',
      outline: '#334466',
    },
  };

  return { ...accents[settings.accentColor], ...bgs[settings.themeMode] };
}

interface ToastMessage {
  text: string;
  kind: 'info' | 'warning' | 'success';
}

export function TonokiraApp() {
  const [viewLayout, setViewLayout] = useState<'desktop' | 'phone'>('desktop');
  const [screen, setScreen] = useState<AppScreen>('main');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Navigation context
  const [selectedArtist, setSelectedArtist] = useState('');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('');
  const [selectedFolderViewId, setSelectedFolderViewId] = useState('');
  const [selectedFolderChip, setSelectedFolderChip] = useState('');
  const [playlistSheetSongId, setPlaylistSheetSongId] = useState<string | null>(null);

  // Persisted settings
  const [settings, setSettings] = useState<PreviewSettings>(() => {
    try {
      const saved = window.localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const palette = useMemo(() => getPaletteTokens(settings), [settings]);

  // Persisted favorites
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(FAV_STORAGE_KEY);
      return saved ? JSON.parse(saved) : BUNDLED_SONGS.filter((s) => s.isFavorite).map((s) => s.id);
    } catch {
      return ['hira_elatra_01', 'hira_hazavana_03'];
    }
  });

  // Persisted synced/admin-added songs
  const [extraSongs, setExtraSongs] = useState<SongItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOM_SONGS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [deletedSongIds, setDeletedSongIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(DELETED_SONGS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persisted Admin-created genre folders
  const [folders, setFolders] = useState<PreviewFolder[]>(() => {
    try {
      const saved = window.localStorage.getItem(FOLDERS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persisted user playlists
  const [playlists, setPlaylists] = useState<PreviewPlaylist[]>(() => {
    try {
      const saved = window.localStorage.getItem(PLAYLISTS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persisted history
  const [history, setHistory] = useState<PreviewHistoryEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync logs
  const [syncLogs, setSyncLogs] = useState<PreviewSyncLog[]>(() => {
    try {
      const saved = window.localStorage.getItem(SYNC_LOGS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastSyncAt, setLastSyncAt] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem(LAST_SYNC_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  const [contentVersion, setContentVersion] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem(VERSION_STORAGE_KEY));
      return Number.isFinite(saved) && saved > 0 ? saved : INITIAL_CONTENT_VERSION;
    } catch {
      return INITIAL_CONTENT_VERSION;
    }
  });

  const songs: SongItem[] = useMemo(() => {
    const merged = [...extraSongs, ...BUNDLED_SONGS].filter(
      (s) => !deletedSongIds.includes(s.id)
    );
    return merged.map((s) => ({ ...s, isFavorite: favoriteIds.includes(s.id) }));
  }, [extraSongs, deletedSongIds, favoriteIds]);

  const [query, setQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Playback state
  const [currentSongId, setCurrentSongId] = useState<string>(BUNDLED_SONGS[0].id);
  const [hasLoadedTrack, setHasLoadedTrack] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionSec, setPositionSec] = useState(0);
  const [shuffleEnabled, setShuffleEnabled] = useState(settings.shuffleDefault);
  const [repeatMode, setRepeatMode] = useState<PreviewSettings['repeatMode']>(settings.repeatMode);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPreviewSec, setSeekPreviewSec] = useState(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState(0);
  const lyricsRef = useRef<HTMLDivElement | null>(null);

  // Hidden 5-tap admin access state
  const logoTapsRef = useRef<number[]>([]);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPat, setAdminPat] = useState('');
  const [adminTitle, setAdminTitle] = useState('');
  const [adminArtist, setAdminArtist] = useState('');
  const [adminFolderId, setAdminFolderId] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [adminLyricsFile, setAdminLyricsFile] = useState<File | null>(null);
  const [adminInstFile, setAdminInstFile] = useState<File | null>(null);
  const [adminPublishing, setAdminPublishing] = useState(false);
  const [adminStepMessage, setAdminStepMessage] = useState('');
  const [adminStepSuccess, setAdminStepSuccess] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<'upload' | 'folders' | 'songs' | 'security'>('upload');
  const [adminSongSearch, setAdminSongSearch] = useState('');
  const [currentAdminPassInput, setCurrentAdminPassInput] = useState('');
  const [newAdminPassInput, setNewAdminPassInput] = useState('');
  const [confirmAdminPassInput, setConfirmAdminPassInput] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ text: string; ok: boolean } | null>(null);

  const showToast = useCallback((text: string, kind: ToastMessage['kind'] = 'info') => {
    setToast({ text, kind });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist state slices
  useEffect(() => {
    try {
      window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favoriteIds));
      window.localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(extraSongs));
      window.localStorage.setItem(DELETED_SONGS_KEY, JSON.stringify(deletedSongIds));
      window.localStorage.setItem(VERSION_STORAGE_KEY, String(contentVersion));
      window.localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
      window.localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      window.localStorage.setItem(SYNC_LOGS_KEY, JSON.stringify(syncLogs));
      window.localStorage.setItem(LAST_SYNC_KEY, String(lastSyncAt));
    } catch {
      // Ignore storage failure
    }
  }, [
    favoriteIds,
    extraSongs,
    deletedSongIds,
    contentVersion,
    folders,
    playlists,
    history,
    settings,
    syncLogs,
    lastSyncAt,
  ]);

  const updateSettings = (patch: Partial<PreviewSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.shuffleDefault !== undefined) setShuffleEnabled(patch.shuffleDefault);
      if (patch.repeatMode !== undefined) setRepeatMode(patch.repeatMode);
      if (patch.sleepTimerDefault !== undefined) {
        setSleepRemainingSec(patch.sleepTimerDefault > 0 ? patch.sleepTimerDefault * 60 : 0);
      }
      return next;
    });
  };

  // Sleep timer countdown
  useEffect(() => {
    if (sleepRemainingSec <= 0) return;
    const t = window.setInterval(() => {
      setSleepRemainingSec((s) => {
        if (s <= 1) {
          instrumentalEngine.pause();
          setIsPlaying(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [sleepRemainingSec > 0]);

  // Auto-scroll lyrics when playing
  useEffect(() => {
    if (screen !== 'player' || !isPlaying || !settings.lyricsAutoScroll) return;
    const t = window.setInterval(() => {
      if (lyricsRef.current) {
        lyricsRef.current.scrollTop += 1;
      }
    }, 65);
    return () => window.clearInterval(t);
  }, [screen, isPlaying, settings.lyricsAutoScroll]);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      const matchesQuery =
        !q ||
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q);
      if (!matchesQuery) return false;

      if (screen === 'favorites') return song.isFavorite;
      if (screen === 'new') return Boolean(song.isNew) || Date.now() - song.dateAdded < 7 * 86400000;
      if (screen === 'instrumentals') {
        return song.isDownloaded && (!selectedFolderChip || song.folderId === selectedFolderChip);
      }
      if (screen === 'artist-detail') {
        return (song.artist.trim() || 'Tanora TEV') === selectedArtist;
      }
      if (screen === 'playlist-detail') {
        const pl = playlists.find((p) => p.id === selectedPlaylistId);
        return pl ? pl.songIds.includes(song.id) : false;
      }
      if (screen === 'folder-detail') {
        return song.folderId === selectedFolderViewId;
      }
      return !selectedFolderChip || song.folderId === selectedFolderChip;
    });
  }, [
    songs,
    query,
    screen,
    selectedFolderChip,
    selectedArtist,
    playlists,
    selectedPlaylistId,
    selectedFolderViewId,
  ]);

  const currentSong = useMemo(
    () => songs.find((s) => s.id === currentSongId) ?? songs[0] ?? BUNDLED_SONGS[0],
    [songs, currentSongId]
  );

  const activeGradient = getGradientForSong(currentSong.id);

  const recordHistory = useCallback((songId: string) => {
    setHistory((prev) => [
      { songId, playedAt: Date.now() },
      ...prev.filter((h) => h.songId !== songId),
    ].slice(0, 50));
  }, []);

  const playSong = useCallback(
    (song: SongItem, openPlayerOnClick = false) => {
      setHasLoadedTrack(true);
      recordHistory(song.id);
      if (song.id === currentSongId && hasLoadedTrack) {
        if (isPlaying && !openPlayerOnClick) {
          instrumentalEngine.pause();
          setIsPlaying(false);
        } else {
          instrumentalEngine.resume();
          setIsPlaying(true);
        }
      } else {
        setCurrentSongId(song.id);
        setPositionSec(0);
        instrumentalEngine.loadAndPlay(song, 0);
        setIsPlaying(true);
      }
      if (openPlayerOnClick) {
        setScreen('player');
      }
    },
    [currentSongId, hasLoadedTrack, isPlaying, recordHistory]
  );

  const togglePlayPause = useCallback(() => {
    if (!hasLoadedTrack) {
      playSong(currentSong, false);
      return;
    }
    if (isPlaying) {
      instrumentalEngine.pause();
      setIsPlaying(false);
    } else {
      instrumentalEngine.resume();
      setIsPlaying(true);
    }
  }, [hasLoadedTrack, isPlaying, playSong, currentSong]);

  const skipTrack = useCallback(
    (direction: 1 | -1) => {
      const list = filteredSongs.length > 0 ? filteredSongs : songs;
      if (list.length === 0) return;
      const idx = list.findIndex((s) => s.id === currentSongId);
      let nextIdx = 0;
      if (direction === -1 && positionSec > 3) {
        instrumentalEngine.seek(0);
        setPositionSec(0);
        return;
      }
      if (shuffleEnabled && list.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * list.length);
        } while (nextIdx === idx);
      } else {
        nextIdx = (idx + direction + list.length) % list.length;
      }
      const next = list[nextIdx];
      setCurrentSongId(next.id);
      setHasLoadedTrack(true);
      setPositionSec(0);
      recordHistory(next.id);
      instrumentalEngine.loadAndPlay(next, 0);
      setIsPlaying(true);
    },
    [filteredSongs, songs, currentSongId, positionSec, shuffleEnabled, recordHistory]
  );

  useEffect(() => {
    instrumentalEngine.setOnEnded(() => {
      if (repeatMode === 'one') {
        instrumentalEngine.loadAndPlay(currentSong, 0);
        setIsPlaying(true);
        setPositionSec(0);
      } else if (settings.autoNext && (repeatMode === 'all' || songs.length > 1)) {
        skipTrack(1);
      } else {
        setIsPlaying(false);
      }
    });
  }, [repeatMode, settings.autoNext, currentSong, songs.length, skipTrack]);

  useEffect(() => {
    if (!isPlaying || isSeeking) return;
    const timer = window.setInterval(() => {
      setPositionSec(instrumentalEngine.getPosition());
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying, isSeeking]);

  useEffect(() => {
    return () => {
      instrumentalEngine.pause();
    };
  }, []);

  const toggleFavorite = (songId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
    );
  };

  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    await new Promise((r) => window.setTimeout(r, 650));

    const now = Date.now();
    const existingIds = new Set(songs.map((s) => s.id));
    const missing = REMOTE_SYNC_NEW_SONGS.filter((s) => !existingIds.has(s.id));

    setLastSyncAt(now);
    if (missing.length === 0) {
      setIsSyncing(false);
      setSyncLogs((prev) => [{ ts: now, outcome: 'Efa nohavaozina', added: 0 }, ...prev].slice(0, 5));
      showToast('Efa nohavaozina', 'info');
      return;
    }

    setExtraSongs((prev) => [...missing, ...prev]);
    setContentVersion((v) => v + 1);
    setIsSyncing(false);
    setSyncLogs((prev) =>
      [{ ts: now, outcome: `${missing.length} hira vaovao`, added: missing.length }, ...prev].slice(0, 5)
    );
    showToast(`${missing.length} hira vaovao`, 'success');
  };

  // Secret hidden gesture: tap the TK.TEV emblem 5 times within 3 seconds
  const handleLogoTap = () => {
    const now = Date.now();
    const recent = logoTapsRef.current.filter((t) => now - t <= 3000);
    recent.push(now);
    logoTapsRef.current = recent;
    if (recent.length >= 5) {
      logoTapsRef.current = [];
      setAdminPassword('');
      setAdminStepMessage('');
      setScreen('admin-login');
    }
  };

  const getExpectedAdminHash = async () => {
    try {
      const override = window.localStorage.getItem(ADMIN_HASH_KEY);
      if (override && override.length === 64) return override;
    } catch {
      // Ignore
    }
    return sha256Hex(PREVIEW_DEFAULT_ADMIN_PASSPHRASE);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const [expectedHash, inputHash] = await Promise.all([
      getExpectedAdminHash(),
      sha256Hex(adminPassword),
    ]);
    if (inputHash === expectedHash) {
      setAdminPassword('');
      setPasswordStatus(null);
      setScreen('admin-panel');
    } else {
      showToast('Diso ny tenimiafina', 'warning');
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const [expectedHash, currentHash] = await Promise.all([
      getExpectedAdminHash(),
      sha256Hex(currentAdminPassInput),
    ]);
    if (currentHash !== expectedHash) {
      setPasswordStatus({ text: 'Diso ny tenimiafina ankehitriny.', ok: false });
      return;
    }
    if (newAdminPassInput.length < 6) {
      setPasswordStatus({ text: 'Tokony ho 6 litera farafahakeliny.', ok: false });
      return;
    }
    if (newAdminPassInput !== confirmAdminPassInput) {
      setPasswordStatus({ text: 'Tsy mitovy ny tenimiafina vaovao.', ok: false });
      return;
    }
    const newHash = await sha256Hex(newAdminPassInput);
    try {
      window.localStorage.setItem(ADMIN_HASH_KEY, newHash);
    } catch {
      // Ignore
    }
    setCurrentAdminPassInput('');
    setNewAdminPassInput('');
    setConfirmAdminPassInput('');
    setPasswordStatus({ text: 'Voahova ny tenimiafina admin.', ok: true });
    showToast('Voahova ny tenimiafina', 'success');
  };

  const handleAdminCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFolderName.trim();
    if (!clean) return;
    const id = `dosie_${Math.random().toString(36).slice(2, 9)}`;
    setFolders((prev) => [...prev, { id, name: clean }]);
    setAdminFolderId(id);
    setNewFolderName('');
    setContentVersion((v) => v + 1);
    setAdminStepSuccess(true);
    setAdminStepMessage(`Voamorona ny dosie « ${clean} ».`);
    showToast(`Dosie ${clean} voamorona`, 'success');
  };

  const handleAdminDeleteFolder = (folder: PreviewFolder) => {
    setFolders((prev) => prev.filter((f) => f.id !== folder.id));
    setExtraSongs((prev) =>
      prev.map((s) => (s.folderId === folder.id ? { ...s, folderId: undefined } : s))
    );
    if (adminFolderId === folder.id) setAdminFolderId('');
    if (selectedFolderChip === folder.id) setSelectedFolderChip('');
    setContentVersion((v) => v + 1);
    setAdminStepSuccess(true);
    setAdminStepMessage(`Voafafa ny dosie « ${folder.name} ».`);
    showToast('Dosie voafafa', 'info');
  };

  const handleAdminPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminTitle.trim() || !adminLyricsFile) {
      setAdminStepSuccess(false);
      setAdminStepMessage('Fenoy ny lohateny sy fidio ny fichier tononkira (.txt).');
      return;
    }
    setAdminPublishing(true);
    setAdminStepSuccess(false);
    setAdminStepMessage('Mamaky fichiers...');

    const lyricsText = await adminLyricsFile.text();
    const lyricsHash = await sha256FileHex(adminLyricsFile);
    const instHash = adminInstFile
      ? await sha256FileHex(adminInstFile)
      : await sha256Hex(`${adminTitle}-inst`);
    await new Promise((r) => window.setTimeout(r, 450));

    const newId = `hira_${Math.random().toString(36).slice(2, 10)}`;
    const nextVersion = contentVersion + 1;

    const publishedSong: SongItem = {
      id: newId,
      title: adminTitle.trim(),
      artist: adminArtist.trim() || 'Tanora TEV',
      lyrics: lyricsText.trim(),
      lyricsFile: `songs/${newId}.txt`,
      instFile: `instrumentals/${newId}_inst.mp3`,
      lyricsSha256: lyricsHash,
      instSha256: instHash,
      sizeBytes: adminLyricsFile.size + (adminInstFile?.size ?? 3100000),
      durationSec: 124,
      dateAdded: Date.now(),
      isFavorite: false,
      isDownloaded: true,
      isNew: true,
      folderId: adminFolderId || undefined,
      bpm: 90,
      keyRootHz: 261.63,
      chords: [
        [0, 4, 7, 12],
        [5, 9, 12, 17],
        [7, 11, 14, 19],
        [9, 12, 16, 21],
      ],
    };

    setExtraSongs((prev) => [publishedSong, ...prev]);
    setContentVersion(nextVersion);
    setAdminPublishing(false);
    setAdminStepSuccess(true);
    setAdminStepMessage(`Voalefa ${newId} (manifest v${nextVersion}).`);
    setAdminTitle('');
    setAdminArtist('');
    setAdminLyricsFile(null);
    setAdminInstFile(null);
    showToast('1 hira vaovao', 'success');
  };

  const handleAdminDeleteSong = (song: SongItem) => {
    const remaining = songs.filter((s) => s.id !== song.id);
    if (currentSongId === song.id) {
      instrumentalEngine.stop();
      setIsPlaying(false);
      setPositionSec(0);
      if (remaining.length > 0) setCurrentSongId(remaining[0].id);
      else setHasLoadedTrack(false);
    }
    setExtraSongs((prev) => prev.filter((s) => s.id !== song.id));
    setDeletedSongIds((prev) => (prev.includes(song.id) ? prev : [...prev, song.id]));
    setFavoriteIds((prev) => prev.filter((id) => id !== song.id));
    setContentVersion((v) => v + 1);
    setConfirmDeleteId(null);
    setAdminStepSuccess(true);
    setAdminStepMessage(`Voafafa « ${song.title} ».`);
    showToast('Hira voafafa', 'info');
  };

  const handleCreatePlaylist = (name: string) => {
    const id = `pl_${Math.random().toString(36).slice(2, 9)}`;
    setPlaylists((prev) => [...prev, { id, name, songIds: [] }]);
    showToast(`Playlist « ${name} » voamorona`, 'success');
  };

  const handleAddSongToPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId && !p.songIds.includes(songId)
          ? { ...p, songIds: [...p.songIds, songId] }
          : p
      )
    );
    const pl = playlists.find((p) => p.id === playlistId);
    showToast(`Voampiditra ao amin'ny ${pl?.name ?? 'playlist'}`, 'success');
    setPlaylistSheetSongId(null);
  };

  const navigateFromSidebar = (route: SidebarRoute) => {
    setDrawerOpen(false);
    setSelectedFolderChip('');
    setQuery('');
    setScreen(route);
  };

  const displayedPosition = isSeeking ? seekPreviewSec : positionSec;
  const progressFraction =
    currentSong.durationSec > 0
      ? Math.min(1, Math.max(0, displayedPosition / currentSong.durationSec))
      : 0;
  const totalStorageBytes = songs.reduce((acc, s) => acc + s.sizeBytes, 0);

  const catalogHeaderTitle =
    screen === 'favorites'
      ? 'Tianao'
      : screen === 'new'
      ? 'Vao haingana'
      : screen === 'instrumentals'
      ? 'Instrumentale'
      : screen === 'artist-detail'
      ? selectedArtist
      : screen === 'playlist-detail'
      ? playlists.find((p) => p.id === selectedPlaylistId)?.name ?? 'Playlist'
      : screen === 'folder-detail'
      ? folders.find((f) => f.id === selectedFolderViewId)?.name ?? 'Dosie'
      : null;

  const isDetailCatalog =
    screen === 'artist-detail' || screen === 'playlist-detail' || screen === 'folder-detail';

  const renderPlayerSurface = () => (
    <div
      className="relative flex flex-col h-full overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${activeGradient.from}48 0%, ${palette.background} 42%, ${palette.background} 100%)`,
      }}
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => setScreen('main')}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors shrink-0"
          aria-label="Hiverina"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <h2 className="font-display text-base font-bold text-[#E8E6F0] truncate">
            {currentSong.title}
          </h2>
          <p className="text-xs text-[#A0A0B8] truncate">{currentSong.artist}</p>
        </div>

        {sleepRemainingSec > 0 && (
          <span
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium tabular-nums"
            style={{
              backgroundColor: `${palette.primaryContainer}99`,
              color: palette.onPrimaryContainer,
            }}
          >
            <Timer size={12} />
            {formatTime(sleepRemainingSec)}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleFavorite(currentSong.id)}
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 transition-colors shrink-0"
          aria-label="Tianao"
        >
          <Heart
            size={20}
            className={currentSong.isFavorite ? 'fill-[#F472B6] text-[#F472B6]' : 'text-[#A0A0B8]'}
          />
        </button>
      </div>

      <div className="flex flex-col items-center pt-3 pb-4 px-5 shrink-0">
        <GradientArt
          id={currentSong.id}
          size={116}
          cornerRadius={26}
          elevated
          spinHalo={isPlaying && settings.animateButtons}
        />
      </div>

      <div
        ref={lyricsRef}
        className="mx-4 flex-1 min-h-[160px] overflow-y-auto rounded-[24px] p-5 sm:p-6"
        style={{ backgroundColor: `${palette.surface}CC` }}
      >
        <div
          className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider mb-3"
          style={{ color: palette.primary }}
        >
          <Music size={13} aria-hidden="true" />
          <span>TONONKIRA</span>
        </div>
        {currentSong.lyrics.trim() ? (
          <p
            className="whitespace-pre-line text-[#E8E6F0] max-w-[64ch]"
            style={{
              fontSize: `${settings.lyricsFontSize}px`,
              lineHeight: settings.lyricsLineHeight,
            }}
          >
            {currentSong.lyrics}
          </p>
        ) : (
          <p className="text-sm text-[#A0A0B8]">Tsy misy tononkira ho an&apos;ity hira ity.</p>
        )}
      </div>

      <div className="px-5 pt-4 pb-5 shrink-0">
        <WaveformCanvas
          isPlaying={isPlaying}
          progressFraction={progressFraction}
          accentColor={activeGradient.accent}
          barCount={36}
          height={24}
        />

        <div className="relative mt-2 flex items-center">
          <div className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-[#3F3F55]/50 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${progressFraction * 100}%`,
                background: `linear-gradient(90deg, ${activeGradient.from}, ${activeGradient.accent})`,
              }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={currentSong.durationSec}
            step={0.5}
            value={displayedPosition}
            aria-label="Toerana"
            style={{ ['--slider-accent' as string]: activeGradient.accent }}
            onChange={(e) => {
              setIsSeeking(true);
              setSeekPreviewSec(Number(e.target.value));
            }}
            onMouseUp={(e) => {
              const v = Number((e.target as HTMLInputElement).value);
              instrumentalEngine.seek(v);
              setPositionSec(v);
              setIsSeeking(false);
            }}
            onTouchEnd={(e) => {
              const v = Number((e.target as HTMLInputElement).value);
              instrumentalEngine.seek(v);
              setPositionSec(v);
              setIsSeeking(false);
            }}
            className="tk-slider relative z-10 w-full h-5"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#A0A0B8] mt-0.5">
          <span>{formatTime(displayedPosition)}</span>
          <span>{formatTime(currentSong.durationSec)}</span>
        </div>

        <div className="mt-3 flex items-center justify-evenly">
          <button
            type="button"
            onClick={() => setShuffleEnabled((s) => !s)}
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors"
            style={{
              color: shuffleEnabled ? palette.primary : '#A0A0B8',
              backgroundColor: shuffleEnabled ? `${palette.primaryContainer}66` : 'transparent',
            }}
            aria-label="Shuffle"
          >
            <Shuffle size={18} />
          </button>

          <button
            type="button"
            onClick={() => skipTrack(-1)}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors"
            aria-label="Teo aloha"
          >
            <SkipBack size={26} />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            className="relative flex h-[68px] w-[68px] items-center justify-center rounded-full text-white transition-transform active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${activeGradient.from}, ${activeGradient.to})`,
              boxShadow: `0 12px 28px -6px ${activeGradient.from}AA`,
            }}
            aria-label={isPlaying ? 'Ajanony' : 'Alefaso'}
          >
            {isPlaying ? <Pause size={30} /> : <Play size={30} className="translate-x-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => skipTrack(1)}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors"
            aria-label="Manaraka"
          >
            <SkipForward size={26} />
          </button>

          <button
            type="button"
            onClick={() =>
              setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'))
            }
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors"
            style={{
              color: repeatMode !== 'off' ? palette.primary : '#A0A0B8',
              backgroundColor:
                repeatMode !== 'off' ? `${palette.primaryContainer}66` : 'transparent',
            }}
            aria-label="Famerina"
          >
            {repeatMode === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
        </div>
      </div>
    </div>
  );

  const renderAdminLoginSurface = () => (
    <div
      className="flex flex-col h-full px-6 py-5"
      style={{ backgroundColor: palette.background }}
    >
      <button
        type="button"
        onClick={() => setScreen('main')}
        className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 self-start"
        aria-label="Hiverina"
      >
        <ArrowLeft size={20} />
      </button>

      <form
        onSubmit={handleAdminLogin}
        className="flex-1 flex flex-col items-center justify-center max-w-xs mx-auto w-full text-center"
      >
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl mb-4"
          style={{
            backgroundColor: `${palette.primaryContainer}80`,
            color: palette.primary,
          }}
        >
          <Lock size={24} />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#E8E6F0]">Fidiran&apos;ny Admin</h2>
        <p className="text-xs text-[#A0A0B8] mt-1.5 mb-6">Voatokana ho an&apos;ny mpitantana</p>
        <input
          type="password"
          value={adminPassword}
          onChange={(e) => setAdminPassword(e.target.value)}
          placeholder="Tenimiafina"
          autoFocus
          className="w-full rounded-2xl border border-[#3F3F55] px-4 py-3 text-sm text-[#E8E6F0] placeholder-[#A0A0B8] focus:outline-none"
          style={{ backgroundColor: palette.surface }}
        />
        <button
          type="submit"
          className="mt-4 w-full rounded-2xl py-3 text-sm font-semibold text-[#141226] min-h-[44px]"
          style={{ backgroundColor: palette.primary }}
        >
          Hiditra
        </button>
      </form>
    </div>
  );

  const renderAdminPanelSurface = () => {
    const filteredAdminSongs = songs.filter((s) => {
      const q = adminSongSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q)
      );
    });

    const folderCounts = new Map<string, number>();
    songs.forEach((s) => {
      if (s.folderId) {
        folderCounts.set(s.folderId, (folderCounts.get(s.folderId) ?? 0) + 1);
      }
    });

    const folderNameById = new Map(folders.map((f) => [f.id, f.name]));

    const adminTabs: {
      id: 'upload' | 'folders' | 'songs' | 'security';
      label: string;
      icon: typeof Upload;
      badge?: number;
    }[] = [
      { id: 'upload', label: 'Hampiditra', icon: Upload },
      { id: 'folders', label: 'Dosie', icon: Folder, badge: folders.length },
      { id: 'songs', label: 'Hira', icon: Music, badge: songs.length },
      { id: 'security', label: 'Fiarovana', icon: ShieldCheck },
    ];

    return (
      <div
        className="flex flex-col h-full overflow-hidden"
        style={{ backgroundColor: palette.background }}
      >
        {/* Top bar */}
        <div
          className="shrink-0 px-4 pt-4 pb-3 border-b"
          style={{
            borderColor: `${palette.outline}40`,
            backgroundColor: palette.background,
          }}
        >
          <div className="flex items-center gap-2.5 mb-3.5">
            <button
              type="button"
              onClick={() => setScreen('main')}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors"
              aria-label="Hiverina"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold text-[#E8E6F0] truncate">
                Fitantanana Admin
              </h2>
              <p className="text-[11px] font-mono truncate" style={{ color: palette.primary }}>
                hariniainatafita/tonokira-content
              </p>
            </div>
            <span
              className="shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-mono font-semibold"
              style={{
                backgroundColor: `${palette.primaryContainer}B3`,
                color: palette.onPrimaryContainer,
              }}
            >
              v{contentVersion}
            </span>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-2 mb-3.5">
            <div
              className="rounded-2xl px-3 py-2 text-center"
              style={{ backgroundColor: palette.surface }}
            >
              <p className="text-base font-bold text-[#E8E6F0] tabular-nums leading-tight">
                {songs.length}
              </p>
              <p className="text-[10.5px] text-[#A0A0B8] mt-0.5">Hira</p>
            </div>
            <div
              className="rounded-2xl px-3 py-2 text-center"
              style={{ backgroundColor: palette.surface }}
            >
              <p className="text-base font-bold text-[#E8E6F0] tabular-nums leading-tight">
                {folders.length}
              </p>
              <p className="text-[10.5px] text-[#A0A0B8] mt-0.5">Dosie</p>
            </div>
            <div
              className="rounded-2xl px-3 py-2 text-center"
              style={{ backgroundColor: palette.surface }}
            >
              <p
                className="text-base font-bold tabular-nums leading-tight"
                style={{ color: adminPat.trim() ? '#34D399' : '#F472B6' }}
              >
                {adminPat.trim() ? 'Vonona' : 'Tsy misy'}
              </p>
              <p className="text-[10.5px] text-[#A0A0B8] mt-0.5">Token</p>
            </div>
          </div>

          {/* Section navigation tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {adminTabs.map((tab) => {
              const Icon = tab.icon;
              const active = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminTab(tab.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: active ? palette.primary : palette.surface,
                    color: active ? '#141226' : '#A0A0B8',
                  }}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && (
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] leading-none tabular-nums"
                      style={{
                        backgroundColor: active ? 'rgba(20,18,38,0.18)' : `${palette.outline}55`,
                        color: active ? '#141226' : '#E8E6F0',
                      }}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable active section content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {adminTab === 'upload' && (
            <form onSubmit={handleAdminPublish} className="space-y-4 pb-4">
              {!adminPat.trim() && (
                <button
                  type="button"
                  onClick={() => setAdminTab('security')}
                  className="flex w-full items-center gap-3 rounded-[18px] px-4 py-3 text-left border"
                  style={{
                    backgroundColor: `${palette.surface}`,
                    borderColor: '#F472B666',
                  }}
                >
                  <AlertCircle size={18} className="shrink-0 text-[#F472B6]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#E8E6F0]">
                      GitHub PAT tsy mbola voapetraka
                    </p>
                    <p className="text-[11px] text-[#A0A0B8]">
                      Tsindrio eto raha hametraka token (tsy voatery amin&apos;ny aperçu).
                    </p>
                  </div>
                </button>
              )}

              {/* Section 1: Song info */}
              <div>
                <p
                  className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: palette.primary }}
                >
                  Momba ny hira
                </p>
                <div
                  className="rounded-[20px] p-4 space-y-3"
                  style={{ backgroundColor: palette.surface }}
                >
                  <div>
                    <label className="block text-[11px] font-medium text-[#A0A0B8] mb-1.5">
                      Lohatenin&apos;ny hira
                    </label>
                    <input
                      type="text"
                      value={adminTitle}
                      onChange={(e) => setAdminTitle(e.target.value)}
                      placeholder="Ohatra: Ianao no tena tiako"
                      className="w-full rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#A0A0B8] mb-1.5">
                      Mpihira
                    </label>
                    <input
                      type="text"
                      value={adminArtist}
                      onChange={(e) => setAdminArtist(e.target.value)}
                      placeholder="Ohatra: Elatry ny Voromahery"
                      className="w-full rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-medium text-[#A0A0B8]">
                        Dosie / Genre (tsy voatery)
                      </label>
                      <button
                        type="button"
                        onClick={() => setAdminTab('folders')}
                        className="text-[11px] font-semibold"
                        style={{ color: palette.primary }}
                      >
                        + Hitantana dosie
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setAdminFolderId('')}
                        className="rounded-xl px-3 py-1.5 text-xs font-medium transition-colors"
                        style={{
                          backgroundColor: !adminFolderId
                            ? palette.primaryContainer
                            : palette.background,
                          color: !adminFolderId ? palette.onPrimaryContainer : '#A0A0B8',
                        }}
                      >
                        Tsy misy
                      </button>
                      {folders.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setAdminFolderId(f.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors"
                          style={{
                            backgroundColor:
                              adminFolderId === f.id
                                ? palette.primaryContainer
                                : palette.background,
                            color:
                              adminFolderId === f.id ? palette.onPrimaryContainer : '#A0A0B8',
                          }}
                        >
                          <Folder size={12} />
                          {f.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Files */}
              <div>
                <p
                  className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: palette.primary }}
                >
                  Rakikira (.txt sy .mp3)
                </p>
                <div
                  className="rounded-[20px] p-4 space-y-3"
                  style={{ backgroundColor: palette.surface }}
                >
                  <label
                    className="flex items-center gap-3 rounded-2xl border border-dashed px-3.5 py-3.5 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: palette.background,
                      borderColor: adminLyricsFile ? `${palette.primary}99` : '#3F3F55',
                    }}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: adminLyricsFile
                          ? `${palette.primaryContainer}B3`
                          : palette.surface,
                        color: adminLyricsFile ? palette.primary : '#A0A0B8',
                      }}
                    >
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#E8E6F0]">
                        Tononkira (.txt)
                      </p>
                      <p
                        className="text-[11px] truncate mt-0.5"
                        style={{ color: adminLyricsFile ? palette.primary : '#A0A0B8' }}
                      >
                        {adminLyricsFile ? adminLyricsFile.name : 'Tsindrio eto hifidy fichier .txt'}
                      </p>
                    </div>
                    <Upload size={16} style={{ color: palette.primary }} />
                    <input
                      type="file"
                      accept=".txt,text/plain"
                      className="sr-only"
                      onChange={(e) => setAdminLyricsFile(e.target.files?.[0] ?? null)}
                    />
                  </label>

                  <label
                    className="flex items-center gap-3 rounded-2xl border border-dashed px-3.5 py-3.5 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: palette.background,
                      borderColor: adminInstFile ? `${palette.primary}99` : '#3F3F55',
                    }}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: adminInstFile
                          ? `${palette.primaryContainer}B3`
                          : palette.surface,
                        color: adminInstFile ? palette.primary : '#A0A0B8',
                      }}
                    >
                      <Music size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#E8E6F0]">
                        Instrumentale (.mp3)
                      </p>
                      <p
                        className="text-[11px] truncate mt-0.5"
                        style={{ color: adminInstFile ? palette.primary : '#A0A0B8' }}
                      >
                        {adminInstFile ? adminInstFile.name : 'Tsindrio eto hifidy fichier .mp3'}
                      </p>
                    </div>
                    <Upload size={16} style={{ color: palette.primary }} />
                    <input
                      type="file"
                      accept=".mp3,audio/mpeg,audio/*"
                      className="sr-only"
                      onChange={(e) => setAdminInstFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </div>

              {/* Publish action */}
              <button
                type="submit"
                disabled={adminPublishing}
                className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-[#141226] min-h-[48px] disabled:opacity-60 transition-opacity"
                style={{ backgroundColor: palette.primary }}
              >
                <Upload size={17} />
                {adminPublishing ? 'Mandefa...' : "Alefa any amin'ny GitHub"}
              </button>

              {adminStepMessage && (
                <div
                  className="flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs"
                  style={{
                    backgroundColor: adminStepSuccess ? '#064E3B40' : '#83184340',
                    color: adminStepSuccess ? '#6EE7B7' : '#FBCFE8',
                  }}
                >
                  {adminStepSuccess ? (
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  )}
                  <span className="leading-relaxed break-words">{adminStepMessage}</span>
                </div>
              )}
            </form>
          )}

          {adminTab === 'folders' && (
            <div className="space-y-4 pb-4">
              <div>
                <p
                  className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: palette.primary }}
                >
                  Hamorona dosie vaovao
                </p>
                <form
                  onSubmit={handleAdminCreateFolder}
                  className="rounded-[20px] p-4 space-y-3"
                  style={{ backgroundColor: palette.surface }}
                >
                  <p className="text-[11.5px] text-[#A0A0B8] leading-relaxed">
                    Ny Admin ihany no afaka mamorona sy mamafa dosie (genre) handaminana ny instrumentale sy ny hira.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="Ohatra: Fiderana, Finoana..."
                      className="flex-1 rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#141226]"
                      style={{ backgroundColor: palette.primary }}
                    >
                      <Plus size={15} />
                      Forony
                    </button>
                  </div>
                </form>
              </div>

              <div>
                <p
                  className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: palette.primary }}
                >
                  Lisitry ny dosie ({folders.length})
                </p>
                {folders.length === 0 ? (
                  <div
                    className="rounded-[20px] p-6 text-center"
                    style={{ backgroundColor: palette.surface }}
                  >
                    <Folder size={28} className="mx-auto mb-2 text-[#A0A0B8]/60" />
                    <p className="text-sm font-semibold text-[#E8E6F0]">Tsy mbola misy dosie</p>
                    <p className="text-xs text-[#A0A0B8] mt-1">
                      Mamorona dosie iray etsy ambony raha hanomboka.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {folders.map((folder) => {
                      const count = folderCounts.get(folder.id) ?? 0;
                      const isConfirming = confirmDeleteFolderId === folder.id;
                      return (
                        <div
                          key={folder.id}
                          className="flex items-center gap-3 rounded-[18px] px-4 py-3"
                          style={{ backgroundColor: palette.surface }}
                        >
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                            style={{
                              backgroundColor: `${palette.primaryContainer}B3`,
                              color: palette.primary,
                            }}
                          >
                            <Folder size={18} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#E8E6F0] truncate">
                              {folder.name}
                            </p>
                            <p className="text-[11px] text-[#A0A0B8]">{count} hira</p>
                          </div>
                          {isConfirming ? (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  handleAdminDeleteFolder(folder);
                                  setConfirmDeleteFolderId(null);
                                }}
                                className="rounded-lg bg-[#831843] px-2.5 py-1.5 text-xs font-semibold text-[#FBCFE8]"
                              >
                                Fafao
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFolderId(null)}
                                className="rounded-lg bg-[#2A2A3D] px-2.5 py-1.5 text-xs text-[#E8E6F0]"
                              >
                                Tsia
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFolderId(folder.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#A0A0B8] hover:bg-white/5 hover:text-[#F472B6]"
                              aria-label={`Fafao ${folder.name}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {adminTab === 'songs' && (
            <div className="space-y-3 pb-4">
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A0A0B8]"
                />
                <input
                  type="text"
                  value={adminSongSearch}
                  onChange={(e) => setAdminSongSearch(e.target.value)}
                  placeholder="Mitady hira na mpihira..."
                  className="w-full rounded-2xl border border-[#3F3F55] pl-10 pr-9 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none"
                  style={{ backgroundColor: palette.surface }}
                />
                {adminSongSearch && (
                  <button
                    type="button"
                    onClick={() => setAdminSongSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A0A0B8] hover:text-[#E8E6F0]"
                    aria-label="Fafao ny fikarohana"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <p
                className="px-1 pt-1 text-[11px] font-bold uppercase tracking-[0.08em]"
                style={{ color: palette.primary }}
              >
                Fitantanana hira ({filteredAdminSongs.length})
              </p>

              {filteredAdminSongs.length === 0 ? (
                <div
                  className="rounded-[20px] p-6 text-center"
                  style={{ backgroundColor: palette.surface }}
                >
                  <Music size={28} className="mx-auto mb-2 text-[#A0A0B8]/60" />
                  <p className="text-sm font-semibold text-[#E8E6F0]">Tsy nahitana hira</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredAdminSongs.map((song) => {
                    const isConfirming = confirmDeleteId === song.id;
                    const folderName = song.folderId ? folderNameById.get(song.folderId) : undefined;
                    return (
                      <div
                        key={song.id}
                        className="flex items-center gap-3 rounded-[18px] p-3"
                        style={{ backgroundColor: palette.surface }}
                      >
                        <GradientArt id={song.id} size={42} cornerRadius={12} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#E8E6F0] truncate">
                            {song.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-xs text-[#A0A0B8] truncate">{song.artist}</p>
                            {folderName && (
                              <span
                                className="shrink-0 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px]"
                                style={{
                                  backgroundColor: `${palette.primaryContainer}80`,
                                  color: palette.onPrimaryContainer,
                                }}
                              >
                                <Folder size={9} />
                                {folderName}
                              </span>
                            )}
                          </div>
                        </div>
                        {isConfirming ? (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdminDeleteSong(song)}
                              className="rounded-lg bg-[#831843] px-2.5 py-1.5 text-xs font-semibold text-[#FBCFE8]"
                            >
                              Fafao
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg bg-[#2A2A3D] px-2.5 py-1.5 text-xs text-[#E8E6F0]"
                            >
                              Tsia
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(song.id)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#A0A0B8] hover:bg-white/5 hover:text-[#F472B6]"
                            aria-label={`Fafao ${song.title}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {adminTab === 'security' && (
            <div className="space-y-4 pb-4">
              {/* GitHub PAT Card */}
              <div>
                <p
                  className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: palette.primary }}
                >
                  GitHub & Token
                </p>
                <div
                  className="rounded-[20px] p-4 space-y-3"
                  style={{ backgroundColor: palette.surface }}
                >
                  <div
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs"
                    style={{ backgroundColor: palette.background }}
                  >
                    <span className="text-[#A0A0B8]">Dépôt</span>
                    <span className="font-mono text-[#E8E6F0] truncate ml-3">
                      hariniainatafita/tonokira-content
                    </span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#A0A0B8] mb-1.5">
                      GitHub PAT (Contents: Read & Write)
                    </label>
                    <input
                      type="password"
                      value={adminPat}
                      onChange={(e) => setAdminPat(e.target.value)}
                      placeholder="github_pat_..."
                      className="w-full rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                  </div>
                  <p className="text-[11px] text-[#A0A0B8] leading-relaxed">
                    Eo amin&apos;ny finday dia voatahiry ao amin&apos;ny EncryptedSharedPreferences ity token ity.
                  </p>
                </div>
              </div>

              {/* Password Card */}
              <div>
                <p
                  className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: palette.primary }}
                >
                  Hanova tenimiafina admin
                </p>
                <form
                  onSubmit={handleChangeAdminPassword}
                  className="rounded-[20px] p-4 space-y-3"
                  style={{ backgroundColor: palette.surface }}
                >
                  <div>
                    <label className="block text-[11px] font-medium text-[#A0A0B8] mb-1.5">
                      Tenimiafina ankehitriny
                    </label>
                    <input
                      type="password"
                      value={currentAdminPassInput}
                      onChange={(e) => setCurrentAdminPassInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#A0A0B8] mb-1.5">
                      Tenimiafina vaovao (6+ litera)
                    </label>
                    <input
                      type="password"
                      value={newAdminPassInput}
                      onChange={(e) => setNewAdminPassInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#A0A0B8] mb-1.5">
                      Hamafiso ny tenimiafina vaovao
                    </label>
                    <input
                      type="password"
                      value={confirmAdminPassInput}
                      onChange={(e) => setConfirmAdminPassInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/60 focus:outline-none"
                      style={{ backgroundColor: palette.background }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-2xl border border-[#3F3F55] py-3 text-sm font-semibold text-[#E8E6F0] hover:bg-white/5 transition-colors"
                    style={{ backgroundColor: palette.surfaceVariant }}
                  >
                    Tehirizo ny tenimiafina
                  </button>
                  {passwordStatus && (
                    <p
                      className={`text-xs ${
                        passwordStatus.ok ? 'text-[#34D399]' : 'text-[#F472B6]'
                      }`}
                    >
                      {passwordStatus.text}
                    </p>
                  )}
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderLibrarySurface = (compactPhoneMode: boolean) => (
    <div
      className="relative flex flex-col h-full overflow-hidden"
      style={{ backgroundColor: palette.background }}
    >
      {/* Top radial glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[260px]"
        style={{
          background: `linear-gradient(180deg, ${palette.primaryContainer}59 0%, transparent 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Header with hamburger button (☰) BEFORE TONONKIRA */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3 pt-3.5 pb-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {isDetailCatalog ? (
            <button
              type="button"
              onClick={() =>
                setScreen(
                  screen === 'artist-detail' ? 'artists' : 'playlists'
                )
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors"
              aria-label="Hiverina"
            >
              <ArrowLeft size={20} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors"
              aria-label="Sokafy ny menu"
            >
              <Menu size={22} />
            </button>
          )}

          {catalogHeaderTitle === null && (
            <button
              type="button"
              onClick={handleLogoTap}
              className="shrink-0 rounded-full focus:outline-none transition-transform active:scale-95"
              aria-label="TK.TEV"
            >
              <img
                src={EMBLEM_PUBLIC_PATH}
                alt="TK.TEV"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full object-cover shadow-lg ring-1 ring-[#F59E0B]/30"
              />
            </button>
          )}

          <div className="min-w-0">
            <h1 className="font-display text-[20px] leading-tight font-black tracking-tight text-[#E8E6F0] truncate">
              {catalogHeaderTitle ?? 'TONONKIRA'}
            </h1>
            {catalogHeaderTitle === null && (
              <p className="text-[12px] text-[#A0A0B8] truncate">
                Hira sy instrumentale Malagasy
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualSync}
          disabled={isSyncing}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#A0A0B8] hover:text-[#E8E6F0] hover:bg-white/10 transition-colors"
          aria-label="Havaozy"
        >
          <RefreshCw
            size={18}
            className={isSyncing ? 'animate-spin' : ''}
            style={isSyncing ? { color: palette.primary } : undefined}
          />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative z-10 px-4 shrink-0">
        <div
          className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5"
          style={{ backgroundColor: palette.surfaceVariant }}
        >
          <Search size={17} className="text-[#A0A0B8] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hitady hira..."
            className="w-full bg-transparent text-[15px] text-[#E8E6F0] placeholder-[#A0A0B8] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[#A0A0B8] hover:text-[#E8E6F0] p-0.5"
              aria-label="Fafao"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Admin genre folder chips when folders exist */}
      {folders.length > 0 && (screen === 'main' || screen === 'instrumentals') && (
        <div className="relative z-10 flex items-center gap-2 overflow-x-auto px-4 pt-3 shrink-0">
          <button
            type="button"
            onClick={() => setSelectedFolderChip('')}
            className="rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            style={{
              backgroundColor: !selectedFolderChip ? palette.primaryContainer : palette.surface,
              color: !selectedFolderChip ? palette.onPrimaryContainer : '#A0A0B8',
            }}
          >
            Rehetra
          </button>
          {folders.map((folder) => {
            const active = selectedFolderChip === folder.id;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setSelectedFolderChip(active ? '' : folder.id)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: active ? palette.primaryContainer : palette.surface,
                  color: active ? palette.onPrimaryContainer : '#A0A0B8',
                }}
              >
                <Folder size={13} />
                {folder.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Counter */}
      <div className="relative z-10 px-5 py-2 text-[11px] font-medium tracking-wide text-[#A0A0B8] tabular-nums shrink-0">
        {filteredSongs.length} hira
      </div>

      {/* Song Cards */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto px-4 ${
          hasLoadedTrack ? 'pb-24' : 'pb-6'
        }`}
      >
        {filteredSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            {screen === 'favorites' && !query && (
              <div
                className="mb-3.5 flex h-16 w-16 items-center justify-center rounded-full text-white"
                style={{
                  background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                }}
              >
                <Heart size={28} />
              </div>
            )}
            <p className="text-sm text-[#A0A0B8]">
              {query
                ? 'Tsy nahitana hira mifanaraka.'
                : screen === 'favorites'
                ? 'Tsy mbola nanisy tianao ianao.'
                : screen === 'new'
                ? "Tsy misy hira vaovao amin'izao."
                : screen === 'instrumentals'
                ? "Tsy misy instrumentale amin'izao."
                : screen === 'playlist-detail'
                ? "Tsy mbola misy hira ao anatin'ity playlist ity."
                : screen === 'folder-detail'
                ? "Tsy mbola misy hira ao anatin'ity dosie ity."
                : 'Tsy mbola misy hira.'}
            </p>
          </div>
        ) : (
          <div className={compactPhoneMode ? 'space-y-2.5' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}>
            {filteredSongs.map((song) => {
              const g = getGradientForSong(song.id);
              const isCurrent = song.id === currentSong.id && hasLoadedTrack;
              const isSongPlaying = isCurrent && isPlaying;
              const isNewBadge =
                screen === 'new' || Boolean(song.isNew) || Date.now() - song.dateAdded < 7 * 86400000;
              return (
                <div
                  key={song.id}
                  onClick={() => playSong(song, true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playSong(song, true);
                    }
                  }}
                  className="group flex items-center gap-3 rounded-[20px] p-3 cursor-pointer transition-all duration-200 hover:brightness-105"
                  style={{
                    backgroundColor: isCurrent ? `${palette.primaryContainer}59` : palette.surface,
                  }}
                >
                  <GradientArt
                    id={song.id}
                    size={68}
                    cornerRadius={18}
                    isPlayingOverlay={isSongPlaying}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="font-display text-[15.5px] font-bold text-[#E8E6F0] truncate">
                        {song.title}
                      </h3>
                      {isNewBadge && (
                        <span
                          className="shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase"
                          style={{
                            backgroundColor: palette.secondaryContainer,
                            color: '#FBCFE8',
                          }}
                        >
                          VAOVAO
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[#A0A0B8] truncate mt-0.5">{song.artist}</p>
                    <p
                      className="text-[11px] font-medium mt-1.5 truncate tabular-nums"
                      style={{ color: palette.primary }}
                    >
                      Instrumentale · {formatTime(song.durationSec)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlaylistSheetSongId(song.id);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A0A0B8] hover:text-[#E8E6F0] hover:bg-white/10"
                    aria-label="Ampidiro ao anaty playlist"
                  >
                    <ListMusic size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSong(song, false);
                    }}
                    className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95"
                    aria-label={isSongPlaying ? `Ajanony ${song.title}` : `Alefaso ${song.title}`}
                  >
                    {isSongPlaying && settings.animateButtons && (
                      <span
                        className="absolute -inset-1 rounded-full blur-md animate-tk-glow pointer-events-none"
                        style={{ background: g.accent }}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className="relative flex h-12 w-12 items-center justify-center rounded-full"
                      style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                    >
                      {isSongPlaying ? (
                        <Pause size={21} />
                      ) : (
                        <Play size={21} className="translate-x-0.5" />
                      )}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating MiniPlayer */}
      {hasLoadedTrack && (
        <div className="absolute inset-x-3 bottom-3 z-20">
          <div
            onClick={() => setScreen('player')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setScreen('player');
              }
            }}
            className="overflow-hidden rounded-[20px] backdrop-blur-md shadow-2xl shadow-black/60 cursor-pointer"
            style={{ backgroundColor: `${palette.surfaceVariant}F0` }}
          >
            <div className="h-[3px] w-full bg-[#3F3F55]/50">
              <div
                className="h-full"
                style={{
                  width: `${progressFraction * 100}%`,
                  background: `linear-gradient(90deg, ${activeGradient.from}, ${activeGradient.accent})`,
                }}
              />
            </div>
            <div className="flex items-center gap-3 px-3 py-2.5">
              <GradientArt id={currentSong.id} size={44} cornerRadius={12} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#E8E6F0] truncate">{currentSong.title}</p>
                <p className="text-xs text-[#A0A0B8] truncate">{currentSong.artist}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlayPause();
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
                style={{
                  background: `linear-gradient(135deg, ${activeGradient.from}, ${activeGradient.to})`,
                }}
                aria-label={isPlaying ? 'Ajanony' : 'Alefaso'}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} className="translate-x-0.5" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add to playlist bottom sheet */}
      {playlistSheetSongId && (
        <div
          className="absolute inset-0 z-30 flex items-end bg-black/55"
          onClick={() => setPlaylistSheetSongId(null)}
        >
          <div
            className="w-full rounded-t-[24px] p-5 shadow-2xl"
            style={{ backgroundColor: palette.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#E8E6F0]">Ampidiro ao anaty playlist</h3>
            <div className="mt-3 space-y-1.5">
              {playlists.length === 0 ? (
                <p className="text-xs text-[#A0A0B8] py-3">
                  Tsy mbola misy playlist. Mamoròna ao amin&apos;ny Playlists.
                </p>
              ) : (
                playlists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => handleAddSongToPlaylist(pl.id, playlistSheetSongId)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#E8E6F0] hover:bg-white/5"
                  >
                    <ListMusic size={17} style={{ color: palette.primary }} />
                    <span>{pl.name}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderActiveSurface = (compactPhoneMode: boolean) => {
    switch (screen) {
      case 'player':
        return renderPlayerSurface();
      case 'settings':
        return (
          <SettingsScreenView
            settings={settings}
            onUpdate={updateSettings}
            palette={palette}
            songCount={songs.length}
            storageBytes={totalStorageBytes}
            lastSyncAt={lastSyncAt}
            isSyncing={isSyncing}
            onSyncNow={handleManualSync}
            onClearFiles={() => showToast('Voafafa ny fichiers', 'info')}
            onBack={() => setScreen('main')}
          />
        );
      case 'artists':
        return (
          <ArtistsScreenView
            songs={songs}
            palette={palette}
            onBack={() => setScreen('main')}
            onOpenArtist={(artist) => {
              setSelectedArtist(artist);
              setScreen('artist-detail');
            }}
          />
        );
      case 'playlists':
        return (
          <PlaylistsScreenView
            playlists={playlists}
            folders={folders}
            songs={songs}
            palette={palette}
            onBack={() => setScreen('main')}
            onCreatePlaylist={handleCreatePlaylist}
            onDeletePlaylist={(id) =>
              setPlaylists((prev) => prev.filter((p) => p.id !== id))
            }
            onOpenPlaylist={(id) => {
              setSelectedPlaylistId(id);
              setScreen('playlist-detail');
            }}
            onOpenFolder={(id) => {
              setSelectedFolderViewId(id);
              setScreen('folder-detail');
            }}
          />
        );
      case 'history':
        return (
          <HistoryScreenView
            history={history}
            songs={songs}
            palette={palette}
            onBack={() => setScreen('main')}
            onClearAll={() => {
              setHistory([]);
              showToast('Voafafa ny tantara', 'info');
            }}
            onPlaySong={(song) => playSong(song, true)}
          />
        );
      case 'sync':
        return (
          <SyncScreenView
            contentVersion={contentVersion}
            remoteVersion={contentVersion}
            lastSyncAt={lastSyncAt}
            lastSummary={syncLogs[0]?.outcome ?? 'Tsy mbola nisy'}
            logs={syncLogs}
            isSyncing={isSyncing}
            onSyncNow={handleManualSync}
            palette={palette}
            onBack={() => setScreen('main')}
          />
        );
      case 'about':
        return <AboutScreenView palette={palette} onBack={() => setScreen('main')} />;
      case 'help':
        return <HelpScreenView palette={palette} onBack={() => setScreen('main')} />;
      case 'admin-login':
        return renderAdminLoginSurface();
      case 'admin-panel':
        return renderAdminPanelSurface();
      default:
        return renderLibrarySurface(compactPhoneMode);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-5">
      {/* Compact Workspace Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-[#A0A0B8]">
          <span className="font-semibold text-[#E8E6F0]">TK.TEV</span> · Aperçu interactif
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl bg-[#1C1C2B] p-1 border border-[#3F3F55]/50">
          <button
            type="button"
            onClick={() => {
              setViewLayout('desktop');
              if (screen === 'player') setScreen('main');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewLayout === 'desktop'
                ? 'bg-[#2A2A3D] text-[#E8E6F0]'
                : 'text-[#A0A0B8] hover:text-[#E8E6F0]'
            }`}
          >
            <Monitor size={14} aria-hidden="true" />
            Full View
          </button>
          <button
            type="button"
            onClick={() => setViewLayout('phone')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewLayout === 'phone'
                ? 'bg-[#2A2A3D] text-[#E8E6F0]'
                : 'text-[#A0A0B8] hover:text-[#E8E6F0]'
            }`}
          >
            <Smartphone size={14} aria-hidden="true" />
            Phone View
          </button>
        </div>
      </div>

      {/* Main Stage with Slide-over Malagasy Sidebar */}
      {viewLayout === 'desktop' ? (
        <div className="relative mx-auto max-w-[1040px] h-[720px] rounded-[28px] overflow-hidden border border-[#3F3F55]/55 shadow-2xl shadow-black/40">
          {renderActiveSurface(false)}
          <TonokiraSidebar
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            activeRoute={screen}
            songCount={songs.length}
            favoriteCount={favoriteIds.length}
            lastSyncAt={lastSyncAt}
            palette={palette}
            onNavigate={navigateFromSidebar}
          />
        </div>
      ) : (
        <div className="flex justify-center py-2">
          <div className="relative w-full max-w-[400px] h-[760px] rounded-[40px] border-[8px] border-[#1C1C2B] bg-[#0F0F19] shadow-2xl shadow-black/60 overflow-hidden">
            {renderActiveSurface(true)}
            <TonokiraSidebar
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              activeRoute={screen}
              songCount={songs.length}
              favoriteCount={favoriteIds.length}
              lastSyncAt={lastSyncAt}
              palette={palette}
              onNavigate={navigateFromSidebar}
            />
          </div>
        </div>
      )}

      {/* Toast / Snackbar */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#2A2A3D] border border-[#3F3F55] px-5 py-3 text-sm font-medium text-[#E8E6F0] shadow-2xl shadow-black/60 whitespace-nowrap"
        >
          <span
            className={
              toast.kind === 'success'
                ? 'text-[#34D399]'
                : toast.kind === 'warning'
                ? 'text-[#F472B6]'
                : 'text-[#E8E6F0]'
            }
          >
            {toast.text}
          </span>
        </div>
      )}
    </div>
  );
}
