import {
  ArrowLeft,
  Heart,
  Lock,
  Monitor,
  Music,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Repeat1,
  Search,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  Smartphone,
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
  formatBytes,
  formatTime,
  getGradientForSong,
  type SongItem,
} from '../data/songsData';
import { PREVIEW_DEFAULT_ADMIN_PASSPHRASE, sha256FileHex, sha256Hex } from '../utils/crypto';
import { GradientArt } from './GradientArt';
import { WaveformCanvas } from './WaveformCanvas';

type FilterMode = 'all' | 'favorites' | 'new' | 'instrumental';
type RepeatMode = 'off' | 'all' | 'one';
type AppScreen = 'main' | 'player' | 'settings' | 'admin-login' | 'admin-panel';

const FAV_STORAGE_KEY = 'tk_tev_favorites_v1';
const CUSTOM_SONGS_KEY = 'tk_tev_custom_songs_v1';
const DELETED_SONGS_KEY = 'tk_tev_deleted_songs_v1';
const VERSION_STORAGE_KEY = 'tk_tev_content_version_v1';
const ADMIN_HASH_KEY = 'tk_tev_admin_hash_v1';

interface ToastMessage {
  text: string;
  kind: 'info' | 'warning' | 'success';
}

export function TonokiraApp() {
  const [viewLayout, setViewLayout] = useState<'desktop' | 'phone'>('desktop');
  const [screen, setScreen] = useState<AppScreen>('main');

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
  const [filter, setFilter] = useState<FilterMode>('all');
  const [isSyncing, setIsSyncing] = useState(false);
  const [wifiOnlySync, setWifiOnlySync] = useState(false);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [cacheKb, setCacheKb] = useState(248.6);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Playback state
  const [currentSongId, setCurrentSongId] = useState<string>(BUNDLED_SONGS[0].id);
  const [hasLoadedTrack, setHasLoadedTrack] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionSec, setPositionSec] = useState(0);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPreviewSec, setSeekPreviewSec] = useState(0);

  // Hidden 5-tap admin access state
  const logoTapsRef = useRef<number[]>([]);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPat, setAdminPat] = useState('');
  const [adminTitle, setAdminTitle] = useState('');
  const [adminArtist, setAdminArtist] = useState('');
  const [adminLyricsFile, setAdminLyricsFile] = useState<File | null>(null);
  const [adminInstFile, setAdminInstFile] = useState<File | null>(null);
  const [adminPublishing, setAdminPublishing] = useState(false);
  const [adminStepMessage, setAdminStepMessage] = useState('');
  const [adminStepSuccess, setAdminStepSuccess] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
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

  useEffect(() => {
    try {
      window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage failure
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(extraSongs));
      window.localStorage.setItem(DELETED_SONGS_KEY, JSON.stringify(deletedSongIds));
      window.localStorage.setItem(VERSION_STORAGE_KEY, String(contentVersion));
    } catch {
      // Ignore storage failure
    }
  }, [extraSongs, deletedSongIds, contentVersion]);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      const matchesQuery =
        !q ||
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'favorites' && song.isFavorite) ||
        (filter === 'new' && Boolean(song.isNew)) ||
        (filter === 'instrumental' && song.isDownloaded);
      return matchesQuery && matchesFilter;
    });
  }, [songs, query, filter]);

  const currentSong = useMemo(
    () => songs.find((s) => s.id === currentSongId) ?? songs[0] ?? BUNDLED_SONGS[0],
    [songs, currentSongId]
  );

  const activeGradient = getGradientForSong(currentSong.id);

  const playSong = useCallback(
    (song: SongItem, openPlayerOnMobile = false) => {
      setHasLoadedTrack(true);
      if (song.id === currentSongId && hasLoadedTrack) {
        if (isPlaying) {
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
      if (openPlayerOnMobile) {
        setScreen('player');
      }
    },
    [currentSongId, hasLoadedTrack, isPlaying]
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
      instrumentalEngine.loadAndPlay(next, 0);
      setIsPlaying(true);
    },
    [filteredSongs, songs, currentSongId, positionSec, shuffleEnabled]
  );

  // Wire track end handler
  useEffect(() => {
    instrumentalEngine.setOnEnded(() => {
      if (repeatMode === 'one') {
        instrumentalEngine.loadAndPlay(currentSong, 0);
        setIsPlaying(true);
        setPositionSec(0);
      } else if (repeatMode === 'all' || songs.length > 1) {
        skipTrack(1);
      } else {
        setIsPlaying(false);
      }
    });
  }, [repeatMode, currentSong, songs.length, skipTrack]);

  // 250ms playback progress ticker matching Media3 PlayerHolder
  useEffect(() => {
    if (!isPlaying || isSeeking) return;
    const timer = window.setInterval(() => {
      setPositionSec(instrumentalEngine.getPosition());
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying, isSeeking]);

  // Clean up audio on unmount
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
    await new Promise((r) => window.setTimeout(r, 750));

    if (simulateOffline) {
      setIsSyncing(false);
      showToast('Tsy misy internet', 'warning');
      return;
    }

    const existingIds = new Set(songs.map((s) => s.id));
    const missing = REMOTE_SYNC_NEW_SONGS.filter((s) => !existingIds.has(s.id));

    if (missing.length === 0) {
      setIsSyncing(false);
      showToast('Efa nohavaozina', 'info');
      return;
    }

    setExtraSongs((prev) => [...missing, ...prev]);
    setContentVersion((v) => v + 1);
    setIsSyncing(false);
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
      // Ignore storage error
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
      setPasswordStatus({ text: 'Minimum 6 caractères requis.', ok: false });
      return;
    }
    if (newAdminPassInput !== confirmAdminPassInput) {
      setPasswordStatus({ text: 'Les deux nouveaux mots de passe ne correspondent pas.', ok: false });
      return;
    }
    const newHash = await sha256Hex(newAdminPassInput);
    try {
      window.localStorage.setItem(ADMIN_HASH_KEY, newHash);
    } catch {
      // Ignore storage error
    }
    setCurrentAdminPassInput('');
    setNewAdminPassInput('');
    setConfirmAdminPassInput('');
    setPasswordStatus({ text: 'Mot de passe admin mis à jour (SHA-256).', ok: true });
    showToast('Mot de passe modifié', 'success');
  };

  const handleAdminPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminTitle.trim() || !adminLyricsFile) {
      setAdminStepSuccess(false);
      setAdminStepMessage('Veuillez saisir le titre et sélectionner un fichier de paroles (.txt). Le PAT GitHub et le .mp3 sont optionnels en aperçu.');
      return;
    }
    setAdminPublishing(true);
    setAdminStepSuccess(false);

    setAdminStepMessage('Computing SHA-256 checksums...');
    const lyricsText = await adminLyricsFile.text();
    const lyricsHash = await sha256FileHex(adminLyricsFile);
    const instHash = adminInstFile
      ? await sha256FileHex(adminInstFile)
      : await sha256Hex(`${adminTitle}-inst`);
    await new Promise((r) => window.setTimeout(r, 420));

    setAdminStepMessage('Uploading lyrics (.txt) & instrumental (.mp3) via GitHub Contents API...');
    await new Promise((r) => window.setTimeout(r, 520));

    const newId = `hira_${Math.random().toString(36).slice(2, 10)}`;
    const nextVersion = contentVersion + 1;
    setAdminStepMessage(`Publishing manifest.json v${nextVersion}...`);
    await new Promise((r) => window.setTimeout(r, 420));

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
    setAdminStepMessage(`Published ${newId} (manifest v${nextVersion}). Available immediately in library.`);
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
      if (remaining.length > 0) {
        setCurrentSongId(remaining[0].id);
      } else {
        setHasLoadedTrack(false);
      }
    }
    setExtraSongs((prev) => prev.filter((s) => s.id !== song.id));
    setDeletedSongIds((prev) => (prev.includes(song.id) ? prev : [...prev, song.id]));
    setFavoriteIds((prev) => prev.filter((id) => id !== song.id));
    const nextVersion = contentVersion + 1;
    setContentVersion(nextVersion);
    setConfirmDeleteId(null);
    setAdminStepSuccess(true);
    setAdminStepMessage(`Chanson « ${song.title} » supprimée (manifest v${nextVersion}).`);
    showToast('Hira voafafa', 'info');
  };

  const displayedPosition = isSeeking ? seekPreviewSec : positionSec;
  const progressFraction =
    currentSong.durationSec > 0 ? Math.min(1, Math.max(0, displayedPosition / currentSong.durationSec)) : 0;

  const filterButtons: { id: FilterMode; label: string }[] = [
    { id: 'all', label: 'Rehetra' },
    { id: 'favorites', label: 'Ankafizina' },
    { id: 'new', label: 'Vaovao' },
    { id: 'instrumental', label: 'Instrumentale' },
  ];

  // Reusable inner Player panel (used docked on desktop OR full-screen in phone mode)
  const renderPlayerSurface = (showBackButton: boolean) => (
    <div
      className="relative flex flex-col h-full overflow-hidden rounded-[28px] border border-[#3F3F55]/50"
      style={{
        background: `linear-gradient(180deg, ${activeGradient.from}48 0%, #0F0F19 42%, #0F0F19 100%)`,
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2 shrink-0">
        {showBackButton ? (
          <button
            type="button"
            onClick={() => setScreen('main')}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors shrink-0"
            aria-label="Hiverina"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <div className="w-11 shrink-0" />
        )}

        <div className="min-w-0 flex-1 text-center">
          <h2 className="font-display text-base font-bold text-[#E8E6F0] truncate">
            {currentSong.title}
          </h2>
          <p className="text-xs text-[#A0A0B8] truncate">{currentSong.artist}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(currentSong.id)}
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 transition-colors shrink-0"
          aria-label="Ankafizina"
        >
          <Heart
            size={20}
            className={
              currentSong.isFavorite
                ? 'fill-[#F472B6] text-[#F472B6]'
                : 'text-[#A0A0B8]'
            }
          />
        </button>
      </div>

      {/* Centered Gradient Artwork with subtle spin halo */}
      <div className="flex flex-col items-center pt-3 pb-4 px-5 shrink-0">
        <GradientArt
          id={currentSong.id}
          size={showBackButton ? 116 : 128}
          cornerRadius={26}
          elevated
          spinHalo={isPlaying}
        />
      </div>

      {/* Full Scrollable Tononkira Lyrics Panel */}
      <div className="mx-4 flex-1 min-h-[180px] overflow-y-auto rounded-[24px] bg-[#1C1C2B]/78 backdrop-blur-sm p-5 sm:p-6">
        <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#B794F6] mb-3">
          <Music size={13} aria-hidden="true" />
          <span>TONONKIRA</span>
        </div>
        {currentSong.lyrics.trim() ? (
          <p className="whitespace-pre-line text-[15.5px] leading-[1.72] text-[#E8E6F0] max-w-[64ch]">
            {currentSong.lyrics}
          </p>
        ) : (
          <p className="text-sm text-[#A0A0B8]">
            Tsy misy tononkira ho an&apos;ity hira ity.
          </p>
        )}
      </div>

      {/* Waveform + Progress + Transport Controls */}
      <div className="px-5 pt-4 pb-5 shrink-0">
        <WaveformCanvas
          isPlaying={isPlaying}
          progressFraction={progressFraction}
          accentColor={activeGradient.accent}
          barCount={showBackButton ? 34 : 44}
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
            aria-label="Seek position"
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
            onKeyUp={(e) => {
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
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              shuffleEnabled ? 'text-[#B794F6] bg-[#4C1D95]/40' : 'text-[#A0A0B8] hover:text-[#E8E6F0]'
            }`}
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
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              repeatMode !== 'off' ? 'text-[#B794F6] bg-[#4C1D95]/40' : 'text-[#A0A0B8] hover:text-[#E8E6F0]'
            }`}
            aria-label="Repeat"
          >
            {repeatMode === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
        </div>
      </div>
    </div>
  );

  // Settings Screen
  const renderSettingsSurface = () => (
    <div className="flex flex-col h-full bg-[#0F0F19] px-5 py-5 overflow-y-auto">
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setScreen('main')}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-[#2A2A3D] transition-colors"
          aria-label="Hiverina"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="font-display text-2xl font-bold text-[#E8E6F0]">Fikirana</h2>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 rounded-[20px] bg-[#1C1C2B] p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#E8E6F0]">Wi-Fi ihany ny fanavaozana</p>
            <p className="text-xs text-[#A0A0B8] mt-0.5">
              Aza misintona hira vaovao raha mampiasa data finday
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={wifiOnlySync}
            onClick={() => setWifiOnlySync((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              wifiOnlySync ? 'bg-[#B794F6]' : 'bg-[#3F3F55]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                wifiOnlySync ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[20px] bg-[#1C1C2B] p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#E8E6F0]">Andramo tsy misy internet</p>
            <p className="text-xs text-[#A0A0B8] mt-0.5">
              Preview offline fallback behavior during manual sync
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={simulateOffline}
            onClick={() => setSimulateOffline((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              simulateOffline ? 'bg-[#F472B6]' : 'bg-[#3F3F55]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                simulateOffline ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        <div className="rounded-[20px] bg-[#1C1C2B] p-4">
          <p className="text-sm font-semibold text-[#E8E6F0]">Hamafa ny tahiry tsy ilaina</p>
          <p className="text-xs text-[#A0A0B8] mt-1 tabular-nums">
            Tahiry vonjimaika: {cacheKb.toFixed(1)} KB
          </p>
          <button
            type="button"
            onClick={() => {
              setCacheKb(0);
              showToast('Voafafa ny tahiry vonjimaika', 'info');
            }}
            className="mt-3 rounded-xl bg-[#2A2A3D] px-4 py-2 text-xs font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors min-h-[40px]"
          >
            Hamafa ny tahiry
          </button>
        </div>

        <div className="flex items-center gap-4 rounded-[20px] bg-[#1C1C2B] p-4">
          <img
            src={EMBLEM_PUBLIC_PATH}
            alt="TK.TEV emblem"
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-[#E8E6F0]">TononKira TEV</p>
            <p className="text-xs text-[#A0A0B8]">Tonokira Tanora Elatry ny Voromahery</p>
            <p className="text-[11px] font-mono text-[#B794F6] mt-1">
              TK.TEV · Catalog v{contentVersion} · {formatBytes(songs.reduce((acc, s) => acc + s.sizeBytes, 0))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Hidden Admin Login Screen (reachable ONLY via 5 taps on TK.TEV emblem within 3s)
  const renderAdminLoginSurface = () => (
    <div className="flex flex-col h-full bg-[#0F0F19] px-6 py-5">
      <button
        type="button"
        onClick={() => setScreen('main')}
        className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-[#2A2A3D] transition-colors self-start"
        aria-label="Hiverina"
      >
        <ArrowLeft size={20} />
      </button>

      <form
        onSubmit={handleAdminLogin}
        className="flex-1 flex flex-col items-center justify-center max-w-xs mx-auto w-full text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4C1D95]/50 text-[#B794F6] mb-4">
          <Lock size={24} aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#E8E6F0]">Admin Access</h2>
        <p className="text-xs text-[#A0A0B8] mt-1.5 mb-6">
          Verified locally against SHA-256 hash
        </p>

        <input
          type="password"
          value={adminPassword}
          onChange={(e) => setAdminPassword(e.target.value)}
          placeholder="Tenimiafina"
          autoFocus
          className="w-full rounded-2xl bg-[#1C1C2B] border border-[#3F3F55] px-4 py-3 text-sm text-[#E8E6F0] placeholder-[#A0A0B8] focus:outline-none focus:border-[#B794F6]"
        />

        <button
          type="submit"
          className="mt-4 w-full rounded-2xl bg-[#B794F6] py-3 text-sm font-semibold text-[#1E1B4B] hover:bg-[#c8aaf8] transition-colors min-h-[44px]"
        >
          Hiditra
        </button>
      </form>
    </div>
  );

  // Hidden Admin Panel Screen
  const renderAdminPanelSurface = () => (
    <div className="flex flex-col h-full bg-[#0F0F19] px-5 py-5 overflow-y-auto">
      <div className="flex items-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => setScreen('main')}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-[#2A2A3D] transition-colors"
          aria-label="Hiverina"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="font-display text-xl font-bold text-[#E8E6F0]">Admin Panel</h2>
          <p className="text-[11px] font-mono text-[#B794F6]">
            GitHub Contents API · manifest v{contentVersion}
          </p>
        </div>
      </div>

      <form onSubmit={handleAdminPublish} className="space-y-3.5 pb-6">
        <div>
          <label className="block text-xs text-[#A0A0B8] mb-1.5">
            GitHub Personal Access Token (requis sur Android, optionnel en aperçu)
          </label>
          <input
            type="password"
            value={adminPat}
            onChange={(e) => setAdminPat(e.target.value)}
            placeholder="github_pat_..."
            className="w-full rounded-xl bg-[#1C1C2B] border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none focus:border-[#B794F6]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#A0A0B8] mb-1.5">Song title</label>
          <input
            type="text"
            value={adminTitle}
            onChange={(e) => setAdminTitle(e.target.value)}
            placeholder="Anaran'ny hira"
            className="w-full rounded-xl bg-[#1C1C2B] border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none focus:border-[#B794F6]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#A0A0B8] mb-1.5">Artist</label>
          <input
            type="text"
            value={adminArtist}
            onChange={(e) => setAdminArtist(e.target.value)}
            placeholder="Tanora TEV"
            className="w-full rounded-xl bg-[#1C1C2B] border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none focus:border-[#B794F6]"
          />
        </div>

        <label className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#3F3F55] bg-[#1C1C2B] px-3.5 py-3 text-xs text-[#E8E6F0] cursor-pointer hover:border-[#B794F6] transition-colors">
          <span className="truncate">
            {adminLyricsFile ? adminLyricsFile.name : 'Select lyrics (.txt)'}
          </span>
          <Upload size={15} className="text-[#B794F6] shrink-0" />
          <input
            type="file"
            accept=".txt,text/plain"
            className="sr-only"
            onChange={(e) => setAdminLyricsFile(e.target.files?.[0] ?? null)}
          />
        </label>

        <label className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#3F3F55] bg-[#1C1C2B] px-3.5 py-3 text-xs text-[#E8E6F0] cursor-pointer hover:border-[#B794F6] transition-colors">
          <span className="truncate">
            {adminInstFile ? adminInstFile.name : 'Select instrumental (.mp3)'}
          </span>
          <Upload size={15} className="text-[#B794F6] shrink-0" />
          <input
            type="file"
            accept=".mp3,audio/mpeg,audio/*"
            className="sr-only"
            onChange={(e) => setAdminInstFile(e.target.files?.[0] ?? null)}
          />
        </label>

        <button
          type="submit"
          disabled={adminPublishing}
          className="w-full rounded-2xl bg-[#B794F6] py-3 text-sm font-semibold text-[#1E1B4B] hover:bg-[#c8aaf8] disabled:opacity-60 transition-colors min-h-[44px]"
        >
          {adminPublishing ? 'Publishing...' : 'Publish'}
        </button>

        {adminStepMessage && (
          <p
            className={`text-xs leading-relaxed ${
              adminStepSuccess ? 'text-[#34D399]' : 'text-[#A0A0B8]'
            }`}
          >
            {adminStepMessage}
          </p>
        )}
      </form>

      {/* Delete Songs Management Section */}
      <div className="mt-2 pt-5 border-t border-[#3F3F55]/50 pb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-bold text-[#E8E6F0]">
            Supprimer des chansons
          </h3>
          <span className="text-xs text-[#A0A0B8] tabular-nums">
            {songs.length} hira
          </span>
        </div>

        {songs.length === 0 ? (
          <p className="text-xs text-[#A0A0B8] py-4">
            Aucune chanson dans le catalogue.
          </p>
        ) : (
          <ul className="space-y-2">
            {songs.map((song) => {
              const isConfirming = confirmDeleteId === song.id;
              return (
                <li
                  key={song.id}
                  className="flex items-center gap-3 rounded-2xl bg-[#1C1C2B] p-2.5"
                >
                  <GradientArt id={song.id} size={42} cornerRadius={11} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#E8E6F0] truncate">
                      {song.title}
                    </p>
                    <p className="text-xs text-[#A0A0B8] truncate">
                      {song.artist} · {formatTime(song.durationSec)}
                    </p>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAdminDeleteSong(song)}
                        className="rounded-xl bg-[#831843] px-3 py-1.5 text-xs font-semibold text-[#FBCFE8] hover:bg-[#9D174D] transition-colors min-h-[34px]"
                      >
                        Fafao
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-xl bg-[#2A2A3D] px-2.5 py-1.5 text-xs font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors min-h-[34px]"
                      >
                        Non
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(song.id)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#A0A0B8] hover:text-[#F472B6] hover:bg-[#831843]/30 transition-colors"
                      aria-label={`Supprimer ${song.title}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Change Admin Password Section */}
      <form
        onSubmit={handleChangeAdminPassword}
        className="mt-2 pt-5 border-t border-[#3F3F55]/50 pb-6 space-y-3"
      >
        <h3 className="font-display text-base font-bold text-[#E8E6F0]">
          Modifier le mot de passe admin
        </h3>
        <input
          type="password"
          value={currentAdminPassInput}
          onChange={(e) => setCurrentAdminPassInput(e.target.value)}
          placeholder="Mot de passe actuel"
          className="w-full rounded-xl bg-[#1C1C2B] border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none focus:border-[#B794F6]"
        />
        <input
          type="password"
          value={newAdminPassInput}
          onChange={(e) => setNewAdminPassInput(e.target.value)}
          placeholder="Nouveau mot de passe (min 6 caractères)"
          className="w-full rounded-xl bg-[#1C1C2B] border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none focus:border-[#B794F6]"
        />
        <input
          type="password"
          value={confirmAdminPassInput}
          onChange={(e) => setConfirmAdminPassInput(e.target.value)}
          placeholder="Confirmer le nouveau mot de passe"
          className="w-full rounded-xl bg-[#1C1C2B] border border-[#3F3F55] px-3.5 py-2.5 text-sm text-[#E8E6F0] placeholder-[#A0A0B8]/70 focus:outline-none focus:border-[#B794F6]"
        />
        <button
          type="submit"
          className="w-full rounded-2xl bg-[#2A2A3D] border border-[#3F3F55] py-2.5 text-sm font-semibold text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors min-h-[42px]"
        >
          Enregistrer le nouveau mot de passe
        </button>
        {passwordStatus && (
          <p className={`text-xs ${passwordStatus.ok ? 'text-[#34D399]' : 'text-[#F472B6]'}`}>
            {passwordStatus.text}
          </p>
        )}
      </form>
    </div>
  );

  // Main Song List Surface
  const renderLibrarySurface = (compactPhoneMode: boolean) => (
    <div className="relative flex flex-col h-full bg-[#0F0F19] overflow-hidden">
      {/* Subtle vertical top gradient glow matching Material 3 spec */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[260px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(76, 29, 149, 0.35) 0%, rgba(15, 15, 25, 0) 100%)',
        }}
        aria-hidden="true"
      />

      {/* App Header */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-4 pb-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleLogoTap}
            className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B794F6] transition-transform active:scale-95"
            aria-label="TK.TEV TononKira TEV emblem"
          >
            <img
              src={EMBLEM_PUBLIC_PATH}
              alt="TK.TEV TononKira TEV emblem"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-full object-cover shadow-lg ring-1 ring-[#F59E0B]/30"
            />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-[22px] leading-tight font-black tracking-tight text-[#E8E6F0] truncate">
              TONONKIRA
            </h1>
            <p className="text-[13px] text-[#A0A0B8] truncate">
              Hira sy instrumentale Malagasy
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#A0A0B8] hover:text-[#E8E6F0] hover:bg-[#2A2A3D]/80 transition-colors"
            aria-label="Havaozy ny hira"
          >
            <RefreshCw size={18} className={isSyncing ? 'animate-spin text-[#B794F6]' : ''} />
          </button>
          <button
            type="button"
            onClick={() => setScreen('settings')}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#A0A0B8] hover:text-[#E8E6F0] hover:bg-[#2A2A3D]/80 transition-colors"
            aria-label="Fikirana"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative z-10 px-4 shrink-0">
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#2A2A3D] px-3.5 py-2.5">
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
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="relative z-10 flex items-center gap-2 overflow-x-auto px-4 pt-3 pb-1 shrink-0">
        {filterButtons.map((btn) => {
          const active = filter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                active
                  ? 'bg-[#4C1D95] text-[#E9D5FF]'
                  : 'bg-[#1C1C2B] text-[#A0A0B8] hover:text-[#E8E6F0] hover:bg-[#2A2A3D]'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* Quiet Song Counter */}
      <div className="relative z-10 px-5 py-2 text-[11px] font-medium tracking-wide text-[#A0A0B8] tabular-nums shrink-0">
        {filteredSongs.length} hira · Tonokira Tanora Elatry ny Voromahery
      </div>

      {/* Song Cards List — clean songs + instrumental only; tapping a song opens Tononkira + Play */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto px-4 ${
          hasLoadedTrack ? 'pb-24' : 'pb-6'
        }`}
      >
        {filteredSongs.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#A0A0B8]">
            Tsy nahitana hira mifanaraka.
          </div>
        ) : (
          <div
            className={
              compactPhoneMode
                ? 'space-y-2.5'
                : 'grid grid-cols-1 md:grid-cols-2 gap-3'
            }
          >
            {filteredSongs.map((song) => {
              const g = getGradientForSong(song.id);
              const isCurrent = song.id === currentSong.id && hasLoadedTrack;
              const isSongPlaying = isCurrent && isPlaying;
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
                  className={`group flex items-center gap-3 rounded-[20px] p-3 cursor-pointer transition-all duration-200 ${
                    isCurrent
                      ? 'bg-[#4C1D95]/35 shadow-lg shadow-black/30'
                      : 'bg-[#1C1C2B] hover:bg-[#242437]'
                  }`}
                >
                  <GradientArt
                    id={song.id}
                    size={68}
                    cornerRadius={18}
                    isPlayingOverlay={isSongPlaying}
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[15.5px] font-bold text-[#E8E6F0] truncate">
                      {song.title}
                    </h3>
                    <p className="text-[13px] text-[#A0A0B8] truncate mt-0.5">
                      {song.artist}
                    </p>
                    <p className="text-[11px] font-medium text-[#B794F6] mt-1.5 truncate tabular-nums">
                      Instrumentale · {formatTime(song.durationSec)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSong(song, false);
                    }}
                    className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95"
                    aria-label={isSongPlaying ? `Ajanony ${song.title}` : `Alefaso ${song.title}`}
                  >
                    {isSongPlaying && (
                      <span
                        className="absolute -inset-1 rounded-full blur-md animate-tk-glow pointer-events-none"
                        style={{ background: g.accent }}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className="relative flex h-12 w-12 items-center justify-center rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${g.from}, ${g.to})`,
                      }}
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

      {/* Floating MiniPlayer (shown once a track is loaded) */}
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
            className="overflow-hidden rounded-[20px] bg-[#2A2A3D]/95 backdrop-blur-md shadow-2xl shadow-black/60 cursor-pointer"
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
                <p className="text-sm font-semibold text-[#E8E6F0] truncate">
                  {currentSong.title}
                </p>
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
    </div>
  );

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-5">
      {/* Compact Workspace Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-[#A0A0B8]">
          <span className="font-semibold text-[#E8E6F0]">TK.TEV</span> · Interactive offline-first preview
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

      {/* Main Stage — Home shows only the songs + instrumental list; tapping a song redirects to full Tononkira + Play */}
      {viewLayout === 'desktop' ? (
        <div className="mx-auto max-w-[1040px] h-[720px] rounded-[28px] overflow-hidden border border-[#3F3F55]/55 shadow-2xl shadow-black/40">
          {screen === 'player'
            ? renderPlayerSurface(true)
            : screen === 'settings'
            ? renderSettingsSurface()
            : screen === 'admin-login'
            ? renderAdminLoginSurface()
            : screen === 'admin-panel'
            ? renderAdminPanelSurface()
            : renderLibrarySurface(false)}
        </div>
      ) : (
        <div className="flex justify-center py-2">
          <div className="relative w-full max-w-[400px] h-[760px] rounded-[40px] border-[8px] border-[#1C1C2B] bg-[#0F0F19] shadow-2xl shadow-black/60 overflow-hidden">
            {screen === 'player'
              ? renderPlayerSurface(true)
              : screen === 'settings'
              ? renderSettingsSurface()
              : screen === 'admin-login'
              ? renderAdminLoginSurface()
              : screen === 'admin-panel'
              ? renderAdminPanelSurface()
              : renderLibrarySurface(true)}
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
