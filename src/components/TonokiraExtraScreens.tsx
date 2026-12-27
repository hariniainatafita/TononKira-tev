import {
  AlignJustify,
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronRight,
  Clock,
  Folder,
  Gauge,
  HardDrive,
  Info,
  Library,
  ListMusic,
  Music,
  Palette,
  Plus,
  RefreshCw,
  Repeat,
  Shield,
  Shuffle,
  SkipForward,
  Smartphone,
  Sparkles,
  Timer,
  Trash2,
  Type,
  User,
  Wifi,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatBytes, type SongItem } from '../data/songsData';
import { GradientArt } from './GradientArt';
import { formatRelativeTimeMg, type PaletteTokens } from './TonokiraSidebar';

export interface PreviewFolder {
  id: string;
  name: string;
}

export interface PreviewPlaylist {
  id: string;
  name: string;
  songIds: string[];
}

export interface PreviewHistoryEntry {
  songId: string;
  playedAt: number;
}

export interface PreviewSyncLog {
  ts: number;
  outcome: string;
  added: number;
}

export interface PreviewSettings {
  syncAuto: boolean;
  syncIntervalHours: number;
  syncWifiOnly: boolean;
  syncOnOpen: boolean;
  accentColor: 'lavande' | 'mavokely' | 'maintso' | 'volamena';
  themeMode: 'dark' | 'amoled' | 'night_blue';
  lyricsFontSize: number;
  lyricsLineHeight: number;
  lyricsAutoScroll: boolean;
  keepScreenOn: boolean;
  animateButtons: boolean;
  autoNext: boolean;
  shuffleDefault: boolean;
  repeatMode: 'off' | 'one' | 'all';
  playbackSpeed: number;
  sleepTimerDefault: number;
  notifNewSong: boolean;
  notifPlayback: boolean;
}

const ACCENTS: {
  key: PreviewSettings['accentColor'];
  label: string;
  from: string;
  to: string;
}[] = [
  { key: 'lavande', label: 'Lavande', from: '#B794F6', to: '#F472B6' },
  { key: 'mavokely', label: 'Mavokely', from: '#F472B6', to: '#FB7185' },
  { key: 'maintso', label: 'Maintso', from: '#34D399', to: '#10B981' },
  { key: 'volamena', label: 'Volamena', from: '#FBBF24', to: '#F59E0B' },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Ahoana no mampiasa ny application?',
    a: "Tsindrio fotsiny ny hira iray eo amin'ny lisitra dia misokatra avy hatrany ny tononkira miaraka amin'ny feon'ny instrumentale. Afaka manindry ny kisary Play eo amin'ny karatra koa ianao raha te-hihaino avy hatrany.",
  },
  {
    q: 'Ahoana no mampiditra hira vaovao?',
    a: "Tsindrio ny bokotra Synchronisation (na ny kisary ↻ eo ambony) rehefa misy internet dia ho azo avy hatrany ny hira sy instrumentale vaovao.",
  },
  {
    q: 'Tsy misy internet aho, afaka milalao ve?',
    a: "Eny! Rehefa voatahiry ao anaty findainao ny hira sy ny instrumentale dia mandeha 100% tsy mila internet intsony.",
  },
  {
    q: 'Ahoana no manisy tianao?',
    a: "Sokafy ny hira iray dia tsindrio ny kisary fo eo ambony havanana. Hita ao amin'ny fizarana Tianao avy eo ny lisitra rehetra.",
  },
  {
    q: 'Ahoana no manamboatra playlist?',
    a: "Sokafy ny menu havia (☰) dia midira ao amin'ny Playlists, tsindrio ny bokotra + raha hamorona playlist vaovao. Tsindrio ny kisary playlist eo amin'ny hira iray raha hampiditra azy ao.",
  },
];

function ScreenShell({
  title,
  onBack,
  palette,
  actions,
  children,
}: {
  title: string;
  onBack: () => void;
  palette: PaletteTokens;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="relative flex h-full flex-col overflow-hidden"
      style={{ backgroundColor: palette.background }}
    >
      <div className="flex items-center gap-2 px-3 pt-3.5 pb-2 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#E8E6F0] hover:bg-white/10 transition-colors"
          aria-label="Hiverina"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="font-display text-xl font-bold text-[#E8E6F0] flex-1 truncate">
          {title}
        </h2>
        {actions}
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-6">{children}</div>
    </div>
  );
}

function SectionTitle({ label, color }: { label: string; color: string }) {
  return (
    <p
      className="px-1 pt-5 pb-2 text-[11px] font-bold uppercase tracking-[0.08em]"
      style={{ color }}
    >
      {label}
    </p>
  );
}

function SettingsCard({
  palette,
  children,
}: {
  palette: PaletteTokens;
  children: ReactNode;
}) {
  return (
    <div
      className="rounded-[20px] px-4 py-2 divide-y"
      style={{
        backgroundColor: palette.surface,
        borderColor: `${palette.outline}40`,
      }}
    >
      {children}
    </div>
  );
}

function ToggleRow({
  icon,
  title,
  subtitle,
  checked,
  onToggle,
  palette,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  checked: boolean;
  onToggle: () => void;
  palette: PaletteTokens;
}) {
  return (
    <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
      <span className="shrink-0" style={{ color: palette.primary }}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] text-[#E8E6F0]">{title}</p>
        {subtitle && <p className="text-[11px] text-[#A0A0B8] mt-0.5">{subtitle}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
        style={{ backgroundColor: checked ? palette.primary : '#3F3F55' }}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsScreenView({
  settings,
  onUpdate,
  palette,
  songCount,
  storageBytes,
  lastSyncAt,
  isSyncing,
  onSyncNow,
  onClearFiles,
  onBack,
}: {
  settings: PreviewSettings;
  onUpdate: (patch: Partial<PreviewSettings>) => void;
  palette: PaletteTokens;
  songCount: number;
  storageBytes: number;
  lastSyncAt: number;
  isSyncing: boolean;
  onSyncNow: () => void;
  onClearFiles: () => void;
  onBack: () => void;
}) {
  const [dialog, setDialog] = useState<'none' | 'about' | 'privacy' | 'clear'>('none');

  const intervalLabel = settings.syncIntervalHours > 0 ? `${settings.syncIntervalHours} ora` : 'Tsy misy';
  const themeLabels: Record<PreviewSettings['themeMode'], string> = {
    dark: 'Maizina',
    amoled: 'Mainty tanteraka',
    night_blue: 'Bleu nuit',
  };
  const repeatLabels: Record<PreviewSettings['repeatMode'], string> = {
    off: 'Tsy misy',
    one: 'Hira iray',
    all: 'Ny rehetra',
  };

  return (
    <ScreenShell title="Fandrindrana" onBack={onBack} palette={palette}>
      {/* 1. SYNCHRONISATION */}
      <SectionTitle label="SYNCHRONISATION" color={palette.primary} />
      <div className="space-y-2.5">
        <SettingsCard palette={palette}>
          <ToggleRow
            icon={<RefreshCw size={18} />}
            title="Sync automatique"
            checked={settings.syncAuto}
            onToggle={() => onUpdate({ syncAuto: !settings.syncAuto })}
            palette={palette}
          />
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <Clock size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Intervalle de sync</span>
            <select
              value={settings.syncIntervalHours}
              onChange={(e) => onUpdate({ syncIntervalHours: Number(e.target.value) })}
              className="rounded-lg bg-[#2A2A3D] px-2.5 py-1 text-xs text-[#E8E6F0] focus:outline-none"
            >
              <option value={6}>6 ora</option>
              <option value={12}>12 ora</option>
              <option value={24}>24 ora</option>
              <option value={0}>Tsy misy</option>
            </select>
            <span className="sr-only">{intervalLabel}</span>
          </div>
          <ToggleRow
            icon={<Wifi size={18} />}
            title="Wi-Fi uniquement"
            subtitle="Aza misintona raha data finday"
            checked={settings.syncWifiOnly}
            onToggle={() => onUpdate({ syncWifiOnly: !settings.syncWifiOnly })}
            palette={palette}
          />
          <ToggleRow
            icon={<RefreshCw size={18} />}
            title="Sync amin'ny fisokafana"
            checked={settings.syncOnOpen}
            onToggle={() => onUpdate({ syncOnOpen: !settings.syncOnOpen })}
            palette={palette}
          />
        </SettingsCard>

        <SettingsCard palette={palette}>
          <button
            type="button"
            disabled={isSyncing}
            onClick={onSyncNow}
            className="flex w-full items-center gap-3.5 py-2.5 text-left"
          >
            <RefreshCw
              size={18}
              className={isSyncing ? 'animate-spin' : ''}
              style={{ color: palette.primary }}
            />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Sync ankehitriny</span>
            <ChevronRight size={16} className="text-[#A0A0B8]" />
          </button>
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <Clock size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Sync farany</span>
            <span className="text-xs text-[#A0A0B8]">{formatRelativeTimeMg(lastSyncAt)}</span>
          </div>
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <HardDrive size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Espace utilisé</span>
            <span className="text-xs text-[#A0A0B8] tabular-nums">{formatBytes(storageBytes)}</span>
          </div>
        </SettingsCard>
      </div>

      {/* 2. APARENCE */}
      <SectionTitle label="APARENCE" color={palette.primary} />
      <div className="space-y-2.5">
        <SettingsCard palette={palette}>
          <div className="py-3">
            <div className="flex items-center gap-3.5 mb-2.5">
              <Palette size={18} style={{ color: palette.primary }} />
              <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Loko fototra</span>
            </div>
            <div className="flex items-center gap-3 pl-8">
              {ACCENTS.map((a) => {
                const selected = settings.accentColor === a.key;
                return (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => onUpdate({ accentColor: a.key })}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className={`h-8 w-8 rounded-full transition-transform ${
                        selected ? 'ring-2 ring-white scale-110' : 'opacity-80'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${a.from}, ${a.to})`,
                      }}
                    />
                    <span className="text-[10px] text-[#A0A0B8]">{a.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <Palette size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Mise en page</span>
            <select
              value={settings.themeMode}
              onChange={(e) =>
                onUpdate({ themeMode: e.target.value as PreviewSettings['themeMode'] })
              }
              className="rounded-lg bg-[#2A2A3D] px-2.5 py-1 text-xs text-[#E8E6F0] focus:outline-none"
            >
              {Object.entries(themeLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </SettingsCard>

        <SettingsCard palette={palette}>
          <div className="py-3 space-y-2">
            <div className="flex items-center gap-3.5">
              <Type size={18} style={{ color: palette.primary }} />
              <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Haben&apos;ny tononkira</span>
              <span className="text-xs font-medium" style={{ color: palette.primary }}>
                {settings.lyricsFontSize}sp
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={28}
              step={1}
              value={settings.lyricsFontSize}
              onChange={(e) => onUpdate({ lyricsFontSize: Number(e.target.value) })}
              className="w-full accent-[#B794F6]"
            />
            <p
              className="text-[#A0A0B8] transition-all"
              style={{
                fontSize: `${settings.lyricsFontSize}px`,
                lineHeight: settings.lyricsLineHeight,
              }}
            >
              O! Elatry ny Voromahery, manidina ambony...
            </p>
          </div>
          <div className="py-3 space-y-2 border-[#3F3F55]/25">
            <div className="flex items-center gap-3.5">
              <AlignJustify size={18} style={{ color: palette.primary }} />
              <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Elanelan&apos;ny andalana</span>
              <span className="text-xs font-medium" style={{ color: palette.primary }}>
                {settings.lyricsLineHeight.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={2}
              step={0.1}
              value={settings.lyricsLineHeight}
              onChange={(e) => onUpdate({ lyricsLineHeight: Number(e.target.value) })}
              className="w-full accent-[#B794F6]"
            />
          </div>
          <ToggleRow
            icon={<Sparkles size={18} />}
            title="Auto-scroll tononkira"
            checked={settings.lyricsAutoScroll}
            onToggle={() => onUpdate({ lyricsAutoScroll: !settings.lyricsAutoScroll })}
            palette={palette}
          />
        </SettingsCard>

        <SettingsCard palette={palette}>
          <ToggleRow
            icon={<Smartphone size={18} />}
            title="Tsy maty ny écran"
            subtitle="Mandritra ny filalaovana hira"
            checked={settings.keepScreenOn}
            onToggle={() => onUpdate({ keepScreenOn: !settings.keepScreenOn })}
            palette={palette}
          />
          <ToggleRow
            icon={<Sparkles size={18} />}
            title="Animer les boutons"
            checked={settings.animateButtons}
            onToggle={() => onUpdate({ animateButtons: !settings.animateButtons })}
            palette={palette}
          />
        </SettingsCard>
      </div>

      {/* 3. FANDRINDRANA NY FEON'NY HIRA */}
      <SectionTitle label="FANDRINDRANA NY FEON'NY HIRA" color={palette.primary} />
      <div className="space-y-2.5">
        <SettingsCard palette={palette}>
          <ToggleRow
            icon={<SkipForward size={18} />}
            title="Hira manaraka auto"
            checked={settings.autoNext}
            onToggle={() => onUpdate({ autoNext: !settings.autoNext })}
            palette={palette}
          />
          <ToggleRow
            icon={<Shuffle size={18} />}
            title="Shuffle"
            checked={settings.shuffleDefault}
            onToggle={() => onUpdate({ shuffleDefault: !settings.shuffleDefault })}
            palette={palette}
          />
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <Repeat size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Famerina</span>
            <select
              value={settings.repeatMode}
              onChange={(e) =>
                onUpdate({ repeatMode: e.target.value as PreviewSettings['repeatMode'] })
              }
              className="rounded-lg bg-[#2A2A3D] px-2.5 py-1 text-xs text-[#E8E6F0] focus:outline-none"
            >
              {Object.entries(repeatLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </SettingsCard>

        <SettingsCard palette={palette}>
          <div className="flex items-center gap-3.5 py-2.5">
            <Gauge size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Hafainganana</span>
            <select
              value={settings.playbackSpeed}
              onChange={(e) => onUpdate({ playbackSpeed: Number(e.target.value) })}
              className="rounded-lg bg-[#2A2A3D] px-2.5 py-1 text-xs text-[#E8E6F0] focus:outline-none"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((sp) => (
                <option key={sp} value={sp}>
                  {sp}x
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <Timer size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Timer de sommeil</span>
            <select
              value={settings.sleepTimerDefault}
              onChange={(e) => onUpdate({ sleepTimerDefault: Number(e.target.value) })}
              className="rounded-lg bg-[#2A2A3D] px-2.5 py-1 text-xs text-[#E8E6F0] focus:outline-none"
            >
              <option value={0}>Tsy misy</option>
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={60}>60 min</option>
            </select>
          </div>
        </SettingsCard>
      </div>

      {/* 4. DATA */}
      <SectionTitle label="DATA" color={palette.primary} />
      <div className="space-y-2.5">
        <SettingsCard palette={palette}>
          <div className="flex items-center gap-3.5 py-2.5">
            <Library size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Tontalin&apos;ny hira</span>
            <span className="text-xs text-[#A0A0B8]">{songCount} hira</span>
          </div>
          <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
            <HardDrive size={18} style={{ color: palette.primary }} />
            <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Haben&apos;ny rakikira</span>
            <span className="text-xs text-[#A0A0B8] tabular-nums">{formatBytes(storageBytes)}</span>
          </div>
          <button
            type="button"
            onClick={() => setDialog('clear')}
            className="flex w-full items-center gap-3.5 py-2.5 text-left border-[#3F3F55]/25 text-[#F87171]"
          >
            <Trash2 size={18} />
            <span className="text-[14.5px] font-medium">Vider les fichiers</span>
          </button>
        </SettingsCard>
      </div>

      {/* 5. FANAMPIANA */}
      <SectionTitle label="FANAMPIANA" color={palette.primary} />
      <SettingsCard palette={palette}>
        <ToggleRow
          icon={<Bell size={18} />}
          title="Fampandrenesana hira vaovao"
          checked={settings.notifNewSong}
          onToggle={() => onUpdate({ notifNewSong: !settings.notifNewSong })}
          palette={palette}
        />
        <ToggleRow
          icon={<Bell size={18} />}
          title="Fampandrenesana playback"
          checked={settings.notifPlayback}
          onToggle={() => onUpdate({ notifPlayback: !settings.notifPlayback })}
          palette={palette}
        />
      </SettingsCard>

      {/* 6. MOMBAMOMBA */}
      <SectionTitle label="MOMBAMOMBA" color={palette.primary} />
      <SettingsCard palette={palette}>
        <div className="flex items-center gap-3.5 py-2.5">
          <Info size={18} style={{ color: palette.primary }} />
          <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Anaran&apos;ny application</span>
          <span className="text-xs text-[#A0A0B8]">TEV</span>
        </div>
        <div className="flex items-center gap-3.5 py-2.5 border-[#3F3F55]/25">
          <Info size={18} style={{ color: palette.primary }} />
          <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Version</span>
          <span className="text-xs text-[#A0A0B8]">1.0.0 (build 1)</span>
        </div>
        <button
          type="button"
          onClick={() => setDialog('about')}
          className="flex w-full items-center gap-3.5 py-2.5 text-left border-[#3F3F55]/25"
        >
          <Info size={18} style={{ color: palette.primary }} />
          <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Mombamomba</span>
          <ChevronRight size={16} className="text-[#A0A0B8]" />
        </button>
        <button
          type="button"
          onClick={() => setDialog('privacy')}
          className="flex w-full items-center gap-3.5 py-2.5 text-left border-[#3F3F55]/25"
        >
          <Shield size={18} style={{ color: palette.primary }} />
          <span className="flex-1 text-[14.5px] text-[#E8E6F0]">Fanamarinana ny lalàna</span>
          <ChevronRight size={16} className="text-[#A0A0B8]" />
        </button>
      </SettingsCard>

      {dialog !== 'none' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 p-5">
          <div
            className="w-full max-w-sm rounded-[24px] p-5 shadow-2xl"
            style={{ backgroundColor: palette.surface }}
          >
            <h3 className="text-lg font-bold text-[#E8E6F0]">
              {dialog === 'clear'
                ? 'Vider les fichiers'
                : dialog === 'about'
                ? 'Tonokira Tanora Elatry ny Voromahery'
                : 'Fanamarinana ny lalàna'}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A0A0B8]">
              {dialog === 'clear'
                ? 'Hamafa ny fichiers rehetra ve ianao? Tsy ho afaka milalao hira ianao mandra-pisync vaovao.'
                : dialog === 'about'
                ? "TANORA ELATRY NY VOROMAHERY (TEV) — Fiaram Ampangabe Tsinjony. Teny filamatra: Manantanteraka aloha vao mitaraina."
                : 'Tsy manangona data ny application. Tsy misy analytics. Tsy misy doka. Voatahiry ao anaty findainao irery ny tianao sy ny fikirana.'}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              {dialog === 'clear' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setDialog('none')}
                    className="rounded-xl px-3.5 py-2 text-xs font-medium text-[#A0A0B8] hover:text-[#E8E6F0]"
                  >
                    Tsia
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearFiles();
                      setDialog('none');
                    }}
                    className="rounded-xl bg-[#831843] px-3.5 py-2 text-xs font-semibold text-[#FBCFE8]"
                  >
                    Fafao
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setDialog('none')}
                  className="rounded-xl px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: palette.primaryContainer,
                    color: palette.onPrimaryContainer,
                  }}
                >
                  Eny
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </ScreenShell>
  );
}

export function ArtistsScreenView({
  songs,
  palette,
  onBack,
  onOpenArtist,
}: {
  songs: SongItem[];
  palette: PaletteTokens;
  onBack: () => void;
  onOpenArtist: (artist: string) => void;
}) {
  const counts = new Map<string, number>();
  songs.forEach((s) => {
    const key = s.artist.trim() || 'Tanora TEV';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  const artists = Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <ScreenShell title="Mpihira" onBack={onBack} palette={palette}>
      {artists.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#A0A0B8]">Tsy mbola misy mpihira.</p>
      ) : (
        <div className="space-y-2.5">
          {artists.map(([name, count]) => (
            <button
              key={name}
              type="button"
              onClick={() => onOpenArtist(name)}
              className="flex w-full items-center gap-3.5 rounded-[18px] p-3.5 text-left transition-colors hover:brightness-110"
              style={{ backgroundColor: palette.surface }}
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: `${palette.primaryContainer}80`,
                  color: palette.primary,
                }}
              >
                <User size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#E8E6F0] truncate">{name}</p>
                <p className="text-xs text-[#A0A0B8]">{count} hira</p>
              </div>
              <ChevronRight size={18} className="text-[#A0A0B8]" />
            </button>
          ))}
        </div>
      )}
    </ScreenShell>
  );
}

export function PlaylistsScreenView({
  playlists,
  folders,
  songs,
  palette,
  onBack,
  onCreatePlaylist,
  onDeletePlaylist,
  onOpenPlaylist,
  onOpenFolder,
}: {
  playlists: PreviewPlaylist[];
  folders: PreviewFolder[];
  songs: SongItem[];
  palette: PaletteTokens;
  onBack: () => void;
  onCreatePlaylist: (name: string) => void;
  onDeletePlaylist: (id: string) => void;
  onOpenPlaylist: (id: string) => void;
  onOpenFolder: (id: string) => void;
}) {
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    onCreatePlaylist(clean);
    setNewName('');
    setCreating(false);
  };

  return (
    <ScreenShell
      title="Playlists"
      onBack={onBack}
      palette={palette}
      actions={
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: palette.primary }}
          aria-label="Mamorona playlist"
        >
          <Plus size={18} />
        </button>
      }
    >
      {creating && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 flex gap-2 rounded-[18px] p-3"
          style={{ backgroundColor: palette.surface }}
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Anaran'ny playlist vaovao"
            autoFocus
            className="flex-1 rounded-xl bg-[#2A2A3D] px-3 py-2 text-sm text-[#E8E6F0] placeholder-[#A0A0B8] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl px-3.5 py-2 text-xs font-semibold text-[#141226]"
            style={{ backgroundColor: palette.primary }}
          >
            Forony
          </button>
        </form>
      )}

      {folders.length > 0 && (
        <>
          <SectionTitle label="DOSIE (GENRE)" color={palette.primary} />
          <div className="space-y-2.5">
            {folders.map((folder) => {
              const count = songs.filter((s) => s.folderId === folder.id).length;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onOpenFolder(folder.id)}
                  className="flex w-full items-center gap-3.5 rounded-[18px] p-3.5 text-left"
                  style={{ backgroundColor: palette.surface }}
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]"
                    style={{
                      backgroundColor: `${palette.primaryContainer}80`,
                      color: palette.primary,
                    }}
                  >
                    <Folder size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#E8E6F0] truncate">{folder.name}</p>
                    <p className="text-xs text-[#A0A0B8]">{count} hira</p>
                  </div>
                  <ChevronRight size={18} className="text-[#A0A0B8]" />
                </button>
              );
            })}
          </div>
        </>
      )}

      <SectionTitle label="PLAYLISTS" color={palette.primary} />
      {playlists.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#A0A0B8]">
          Tsy mbola misy playlist. Tsindrio + raha hamorona.
        </p>
      ) : (
        <div className="space-y-2.5">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => onOpenPlaylist(pl.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenPlaylist(pl.id);
              }}
              className="flex cursor-pointer items-center gap-3.5 rounded-[18px] p-3.5"
              style={{ backgroundColor: palette.surface }}
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]"
                style={{
                  backgroundColor: `${palette.secondaryContainer}80`,
                  color: palette.secondary,
                }}
              >
                <ListMusic size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#E8E6F0] truncate">{pl.name}</p>
                <p className="text-xs text-[#A0A0B8]">{pl.songIds.length} hira</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeletePlaylist(pl.id);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A0A0B8] hover:text-[#F472B6]"
                aria-label={`Fafao ${pl.name}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </ScreenShell>
  );
}

export function HistoryScreenView({
  history,
  songs,
  palette,
  onBack,
  onClearAll,
  onPlaySong,
}: {
  history: PreviewHistoryEntry[];
  songs: SongItem[];
  palette: PaletteTokens;
  onBack: () => void;
  onClearAll: () => void;
  onPlaySong: (song: SongItem) => void;
}) {
  const byId = new Map(songs.map((s) => [s.id, s]));
  const items = history
    .map((h) => ({ song: byId.get(h.songId), playedAt: h.playedAt }))
    .filter((x): x is { song: SongItem; playedAt: number } => Boolean(x.song));

  const groupLabel = (ts: number) => {
    const days = Math.floor((Date.now() - ts) / 86400000);
    if (days === 0) return 'Androany';
    if (days === 1) return 'Omaly';
    if (days < 7) return 'Ity herinandro ity';
    return 'Taloha';
  };

  const groups = new Map<string, { song: SongItem; playedAt: number }[]>();
  items.forEach((item) => {
    const label = groupLabel(item.playedAt);
    const list = groups.get(label) ?? [];
    list.push(item);
    groups.set(label, list);
  });

  return (
    <ScreenShell
      title="Tantara"
      onBack={onBack}
      palette={palette}
      actions={
        items.length > 0 ? (
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#F472B6] hover:bg-white/5"
          >
            Fafao ny rehetra
          </button>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#A0A0B8]">
          Tsy mbola misy tantara fihainoana.
        </p>
      ) : (
        Array.from(groups.entries()).map(([label, list]) => (
          <div key={label}>
            <SectionTitle label={label} color={palette.primary} />
            <div className="space-y-2">
              {list.map(({ song, playedAt }) => (
                <button
                  key={`${song.id}-${playedAt}`}
                  type="button"
                  onClick={() => onPlaySong(song)}
                  className="flex w-full items-center gap-3 rounded-[18px] p-3 text-left"
                  style={{ backgroundColor: palette.surface }}
                >
                  <GradientArt id={song.id} size={46} cornerRadius={12} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#E8E6F0] truncate">{song.title}</p>
                    <p className="text-xs text-[#A0A0B8] truncate">{song.artist}</p>
                  </div>
                  <span className="text-[11px] text-[#A0A0B8] shrink-0">
                    {formatRelativeTimeMg(playedAt)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))
      )}
    </ScreenShell>
  );
}

export function SyncScreenView({
  contentVersion,
  remoteVersion,
  lastSyncAt,
  lastSummary,
  logs,
  isSyncing,
  onSyncNow,
  palette,
  onBack,
}: {
  contentVersion: number;
  remoteVersion: number;
  lastSyncAt: number;
  lastSummary: string;
  logs: PreviewSyncLog[];
  isSyncing: boolean;
  onSyncNow: () => void;
  palette: PaletteTokens;
  onBack: () => void;
}) {
  return (
    <ScreenShell title="Synchronisation" onBack={onBack} palette={palette}>
      <div className="space-y-3">
        <div
          className="rounded-[20px] p-4 space-y-2"
          style={{ backgroundColor: palette.surface }}
        >
          <div className="flex justify-between text-sm">
            <span className="text-[#A0A0B8]">Version eto</span>
            <span className="font-semibold text-[#E8E6F0]">v{contentVersion}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#A0A0B8]">Version farany (GitHub)</span>
            <span className="font-semibold" style={{ color: palette.primary }}>
              v{Math.max(remoteVersion, contentVersion)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#A0A0B8]">Sync farany</span>
            <span className="text-[#E8E6F0]">{formatRelativeTimeMg(lastSyncAt)}</span>
          </div>
          <p className="pt-1 text-xs text-[#A0A0B8]">{lastSummary}</p>
        </div>

        <button
          type="button"
          disabled={isSyncing}
          onClick={onSyncNow}
          className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-[#141226] disabled:opacity-60"
          style={{ backgroundColor: palette.primary }}
        >
          <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
          <span>{isSyncing ? 'Manao sync...' : 'Sync ankehitriny'}</span>
        </button>

        <SectionTitle label="TANTARAN'NY SYNC" color={palette.primary} />
        {logs.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#A0A0B8]">Tsy mbola nisy sync.</p>
        ) : (
          <div className="space-y-2">
            {logs.slice(0, 5).map((log, idx) => (
              <div
                key={`${log.ts}-${idx}`}
                className="flex items-center justify-between rounded-[16px] px-4 py-3 text-xs"
                style={{ backgroundColor: palette.surface }}
              >
                <span className="text-[#E8E6F0]">{log.outcome}</span>
                <span className="text-[#A0A0B8]">{formatRelativeTimeMg(log.ts)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ScreenShell>
  );
}

export function AboutScreenView({
  palette,
  onBack,
}: {
  palette: PaletteTokens;
  onBack: () => void;
}) {
  return (
    <ScreenShell title="Mombamomba" onBack={onBack} palette={palette}>
      <div className="flex flex-col items-center text-center pt-2 pb-4">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-[22px] text-white shadow-xl"
          style={{
            background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
          }}
        >
          <Music size={38} />
        </div>
        <h3 className="mt-3 text-lg font-bold text-[#E8E6F0]">
          Tonokira Tanora Elatry ny Voromahery
        </h3>
        <p className="text-xs text-[#A0A0B8]">Version 1.0.0 (build 1)</p>
      </div>

      <div
        className="rounded-[20px] p-4 sm:p-5 space-y-3 text-[13.5px] leading-relaxed text-[#E8E6F0]"
        style={{ backgroundColor: palette.surface }}
      >
        <p className="text-sm font-bold" style={{ color: palette.primary }}>
          Filazana mombamomba ny Tanora Elatry ny Voromahery — Fiaram Ampangabe Tsinjony
        </p>
        <p>
          Ny Tanora dia sampam-panompoana na fikambanana iray najoron’i Jesosy sy ny mpaminany eto amin’ny fiangonana ara-pilazantsara izay ratsana iray afaka manao ireo asa rehetra tandrify azy eto amin’ny fiangonana, arahana fitsipika izay ifampifehezan’ny fikambanana izay efa nifanekena tamin’i Jesosy tompo hatramin’ny nihoerenan’ny asa mandrak’androany.
        </p>
        <p>
          Ka amin’ny maha fikambanana azy dia manana ny sata mifehy azy ny Tanora Ara-pilazantsara, izay ahitana ireo rafitra rehetra napetraka hatrany ampiandohana, izay taritin’ireo mpiandraikitra isatsokajiny, dia ny tonia sy ny tonia lefitra ny tanora, ao anatin’izany ireo mpikambana tsirairay avy izay samy manana ny anjara andraikitra ao amin’ny fikambanana toy ny Chef de Section sy ny chef de groupe, eo ihany koa ny mpiandraikitra ny resaka fiodinambola ao amin’ny fikambanana ka ahitana ny Mpitambola na Tresorier sy ny Mpitantsoratra na ny Secretaire.
        </p>
        <p>
          Mitazona ny anjara toerana goavana ny tanora eo amin’ny asa fanompoana ka mandray anjara voalohany amin’ny asa fitoriana filazantsara Ankalamanjana, ny porte porte, eo ihany koa ny fitoriana ankira izay atao antsehatra amin’ny alalan’ny fitetezamparitra sy eto antoerana, izay atao isaky ny fotoana voatendry anaovana izany.
        </p>
        <p>
          Ny fikambanana Tanora Ara-pilazantsara eto Ampangabe Tsinjony dia misalotra ny anarana nomen’i Jesosy Tompo azy hoe: TANORA ELATRY NY VOROMAHERY (TEV). Izay ahitana mpikambana miisa 25 isa, ny mpikambana tsirairay dia manana ny antontantaratasy manamarina ny maha tanora Fiaram Ampangabe Tsinjony azy, izay manamora ny fanarahamaso ny ara-panahin’izy ireo eo anivon’ny asa fanompoana atao.
        </p>
        <p>
          Ny Tanora dia tsy maintsy manantateraka vavaka sy fifadiankanina indrai-mandeha isam-bolana farafahakeliny mba entina hanaovana ny asa sy hitahirizana ny fanahin’ireo mpikambana tsirairay, ary koa manao ny asa fifankatiavana isambolana koa mba ho fandraisana anjara amin’ny asa fanorenana sy ho fanampiana ny caisse tanora.
        </p>
        <p>
          Manantanteraka fivoriana masina isaky ny Sabotsy ny tanora mba entina hitaizana ny fanahy sy anaovana ireo formation na fihofanana rehetra mifanaraka amin’ireo tanjona tiana tsatsarina amin’ny fanopoana. Hita sy tonga ihany koa amin’ny fivoriana atao amin’ny andavanandro toy ny Fivoriambavaka amin’ny androny avy, ka izany rehetra izany dia voaramaso amin’ny alalan’ny carnet maha mpikambana ahitana ny fandraisana ireo fotoana nahatongavana isampotoana avy, eo ihany koa ny badge maha tanora mba anamorana ny fahafantarana ny maha tanora raha sendra misy ny fotoana mivoaka ivelan’ny vakiparitra mba hisorohana amin’ireo mety ho karazana endrika mety hisian’ny hosoka sy ny fihazampanahy.
        </p>
        <p>
          Mandray anjara feno amin’ny asa fanorenana atao eto anivon’ny fiangonana anefa ny tanora ka tompon’andraikitra feno amin’izany asa izany.
        </p>
        <p className="font-bold" style={{ color: palette.secondary }}>
          Teny Filamatra : « Manantanteraka aloha vao mitaraina »
        </p>
        <p>
          Izay hanaporofoina ny fahavononana amin’ny asa rehetra atao, miezaka ihany koa anefa ny hikaroka ny hevitra rehetra hampandrosoana ny asa ho voninahitr’i Jesosy. Sady vonona hanaraka ny fandrosoana mifanaraka amin’ny fenitry ny fanahy takian’i Jesosy Tompo.
        </p>
      </div>

      <div
        className="mt-3 rounded-[20px] p-4 space-y-1"
        style={{ backgroundColor: palette.surface }}
      >
        <p className="text-sm font-semibold" style={{ color: palette.primary }}>
          Credit
        </p>
        <p className="text-xs text-[#E8E6F0]">Tanora Elatry ny Voromahery (TEV) · 2026</p>
        <p className="text-[11px] text-[#A0A0B8]">
          Tsy manangona data ianao. Tsy misy analytics. Tsy misy doka.
        </p>
      </div>
    </ScreenShell>
  );
}

export function HelpScreenView({
  palette,
  onBack,
}: {
  palette: PaletteTokens;
  onBack: () => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <ScreenShell title="Fanampiana" onBack={onBack} palette={palette}>
      <div className="space-y-2.5">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-[18px] overflow-hidden"
              style={{ backgroundColor: palette.surface }}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span className="flex-1 text-sm font-semibold text-[#E8E6F0]">{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`text-[#A0A0B8] transition-transform ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && (
                <p className="px-4 pb-4 text-xs leading-relaxed text-[#A0A0B8]">{item.a}</p>
              )}
            </div>
          );
        })}
      </div>
    </ScreenShell>
  );
}
