import {
  HelpCircle,
  History,
  Info,
  Library,
  ListMusic,
  Music,
  Piano,
  RefreshCw,
  Settings,
  Sparkles,
  User,
  Heart,
} from 'lucide-react';
import type { ComponentType } from 'react';

export type SidebarRoute =
  | 'main'
  | 'favorites'
  | 'new'
  | 'instrumentals'
  | 'artists'
  | 'playlists'
  | 'history'
  | 'sync'
  | 'settings'
  | 'about'
  | 'help';

export interface PaletteTokens {
  primary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  outline: string;
}

interface NavItem {
  label: string;
  route: SidebarRoute;
  Icon: ComponentType<{ size?: number; className?: string }>;
}

const PRIMARY_ITEMS: NavItem[] = [
  { label: 'Hira rehetra', route: 'main', Icon: Library },
  { label: 'Tianao', route: 'favorites', Icon: Heart },
  { label: 'Vao haingana', route: 'new', Icon: Sparkles },
  { label: 'Instrumentale', route: 'instrumentals', Icon: Piano },
  { label: 'Mpihira', route: 'artists', Icon: User },
  { label: 'Playlists', route: 'playlists', Icon: ListMusic },
  { label: 'Tantara', route: 'history', Icon: History },
];

const SECONDARY_ITEMS: NavItem[] = [
  { label: 'Synchronisation', route: 'sync', Icon: RefreshCw },
  { label: 'Fandrindrana', route: 'settings', Icon: Settings },
  { label: 'Mombamomba', route: 'about', Icon: Info },
  { label: 'Fanampiana', route: 'help', Icon: HelpCircle },
];

export function formatRelativeTimeMg(timestampMs: number): string {
  if (!timestampMs || timestampMs <= 0) return 'Tsy mbola nisy';
  const diffMs = Math.max(0, Date.now() - timestampMs);
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);
  if (minutes < 1) return 'Vao teo';
  if (minutes < 60) return `${minutes} min lasa`;
  if (hours < 24) return `${hours} ora lasa`;
  if (days === 1) return 'omaly';
  return `${days} andro lasa`;
}

interface TonokiraSidebarProps {
  open: boolean;
  onClose: () => void;
  activeRoute: string;
  songCount: number;
  favoriteCount: number;
  lastSyncAt: number;
  palette: PaletteTokens;
  onNavigate: (route: SidebarRoute) => void;
}

export function TonokiraSidebar({
  open,
  onClose,
  activeRoute,
  songCount,
  favoriteCount,
  lastSyncAt,
  palette,
  onNavigate,
}: TonokiraSidebarProps) {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-40 flex">
      {/* Backdrop scrim */}
      <button
        type="button"
        aria-label="Akatony ny menu"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer Sheet */}
      <aside
        className="relative z-10 flex h-full w-[82%] max-w-[320px] flex-col overflow-y-auto rounded-r-[24px] shadow-2xl shadow-black/70"
        style={{ backgroundColor: palette.surface }}
      >
        {/* Header */}
        <div
          className="p-5"
          style={{
            background: `linear-gradient(180deg, ${palette.primaryContainer}59 0%, ${palette.surface} 100%)`,
          }}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
              }}
            >
              <Music size={28} />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-bold leading-snug text-[#E8E6F0]">
                Tonokira Tanora
                <br />
                Elatry ny Voromahery
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#A0A0B8] tabular-nums">
                {songCount} hira • {favoriteCount} tianao
              </p>
            </div>
          </div>
        </div>

        {/* Primary Items */}
        <nav className="px-3 pt-1 space-y-0.5" aria-label="Menu lehibe">
          {PRIMARY_ITEMS.map(({ label, route, Icon }) => {
            const selected = activeRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                className="flex w-full items-center gap-3.5 rounded-[14px] px-3.5 py-2.5 text-left text-sm font-medium transition-colors"
                style={{
                  backgroundColor: selected ? `${palette.primaryContainer}80` : 'transparent',
                  color: '#E8E6F0',
                }}
              >
                <span style={{ color: selected ? palette.primary : '#A0A0B8' }}>
                  <Icon size={19} />
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div
          className="mx-4 my-2 h-px"
          style={{ backgroundColor: `${palette.outline}4D` }}
        />

        {/* Secondary Items */}
        <nav className="px-3 space-y-0.5" aria-label="Fandrindrana sy fanampiana">
          {SECONDARY_ITEMS.map(({ label, route, Icon }) => {
            const selected = activeRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                className="flex w-full items-center gap-3.5 rounded-[14px] px-3.5 py-2.5 text-left text-sm font-medium transition-colors"
                style={{
                  backgroundColor: selected ? `${palette.primaryContainer}80` : 'transparent',
                  color: '#E8E6F0',
                }}
              >
                <span style={{ color: selected ? palette.primary : '#A0A0B8' }}>
                  <Icon size={19} />
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Pinned Footer */}
        <div className="mt-auto p-4 text-[11px] leading-relaxed text-[#A0A0B8]">
          <p>Sync farany: {formatRelativeTimeMg(lastSyncAt)}</p>
          <p className="opacity-70">Version 1.0.0 (1)</p>
        </div>
      </aside>
    </div>
  );
}
