export interface SongItem {
  id: string;
  title: string;
  artist: string;
  lyrics: string;
  lyricsFile: string;
  instFile: string;
  lyricsSha256: string;
  instSha256: string;
  sizeBytes: number;
  durationSec: number;
  dateAdded: number;
  isFavorite: boolean;
  isDownloaded: boolean;
  isNew?: boolean;
  folderId?: string;
  bpm: number;
  keyRootHz: number;
  chords: number[][]; // semitone offsets relative to keyRootHz
}

export interface GradientPair {
  name: string;
  from: string;
  to: string;
  accent: string;
}

// 14 curated premium gradients matching GradientArt.kt identically
export const TK_GRADIENTS: GradientPair[] = [
  { name: 'Violet', from: '#7C3AED', to: '#4C1D95', accent: '#B794F6' },
  { name: 'Rose', from: '#EC4899', to: '#9D174D', accent: '#F472B6' },
  { name: 'Cyan', from: '#06B6D4', to: '#155E75', accent: '#67E8F9' },
  { name: 'Emerald', from: '#10B981', to: '#065F46', accent: '#34D399' },
  { name: 'Gold', from: '#F59E0B', to: '#92400E', accent: '#FCD34D' },
  { name: 'Lavender', from: '#A78BFA', to: '#5B21B6', accent: '#DDD6FE' },
  { name: 'Peach', from: '#FB7185', to: '#9F1239', accent: '#FDA4AF' },
  { name: 'Periwinkle', from: '#818CF8', to: '#3730A3', accent: '#A5B4FC' },
  { name: 'Teal', from: '#14B8A6', to: '#115E59', accent: '#5EEAD4' },
  { name: 'Orchid', from: '#D946EF', to: '#701A75', accent: '#F0ABFC' },
  { name: 'Sky', from: '#38BDF8', to: '#075985', accent: '#7DD3FC' },
  { name: 'Amber', from: '#F97316', to: '#9A3412', accent: '#FDBA74' },
  { name: 'Mint', from: '#34D399', to: '#047857', accent: '#6EE7B7' },
  { name: 'Royal', from: '#6366F1', to: '#312E81', accent: '#C4B5FD' },
];

// Matches Kotlin/JVM String.hashCode() deterministically
export function javaHashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return hash;
}

export function getGradientForSong(id: string): GradientPair {
  const index = Math.abs(javaHashCode(id)) % TK_GRADIENTS.length;
  return TK_GRADIENTS[index];
}

export const INITIAL_CONTENT_VERSION = 12;

export const BUNDLED_SONGS: SongItem[] = [
  {
    id: 'hira_elatra_01',
    title: 'Elatry ny Voromahery',
    artist: 'Tanora TEV',
    lyricsFile: 'songs/hira_elatra_01.txt',
    instFile: 'instrumentals/hira_elatra_01_inst.mp3',
    lyricsSha256: '4f8d2b1c9a6e3f7041c2b8d5e9a3f1c7b2e4d6a8c0f1e3b5d7a9c1e3f5b7d9a1',
    instSha256: '9c1a7e5b3d2f8a4c6e0b9d1f3a5c7e9b2d4f6a8c0e1b3d5f7a9c2e4b6d8f0a2c',
    sizeBytes: 3456789,
    durationSec: 128,
    dateAdded: 1735689600000,
    isFavorite: true,
    isDownloaded: true,
    isNew: false,
    bpm: 88,
    keyRootHz: 261.63, // C4
    chords: [
      [0, 4, 7, 12],
      [7, 11, 14, 19],
      [9, 12, 16, 21],
      [5, 9, 12, 17],
    ],
    lyrics: `Andininy 1
Raha tonga ny rivo-mahery,
Ka reraka ny fanahinao,
Tadidio fa tsy irery ianao,
Misy elatra manandratra anao.

Fiverenany
O! Elatry ny Voromahery,
Manidina ambony tsy mihena,
Ao amin'ny hazavana mahery,
No misy hery sy fandresena.

Andininy 2
Aoka tsy hisy olona hanao
Tsinontsinona ny hatanoranao,
Fa aoka ho fianarana ianao
Amin'ny fitiavana sy finoana.

Fiverenany
O! Elatry ny Voromahery,
Manidina ambony tsy mihena,
Ao amin'ny hazavana mahery,
No misy hery sy fandresena.`,
  },
  {
    id: 'hira_tanora_02',
    title: 'Mitsangàna Ry Tanora',
    artist: 'Antoko Mpihira TEV',
    lyricsFile: 'songs/hira_tanora_02.txt',
    instFile: 'instrumentals/hira_tanora_02_inst.mp3',
    lyricsSha256: '7a2c4e6f8b0d1a3c5e7f9b1d3a5c7e9f0b2d4a6c8e0f2b4d6a8c0e2f4b6d8a0c',
    instSha256: '2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f6a8c0e2b4d',
    sizeBytes: 3892140,
    durationSec: 116,
    dateAdded: 1735776000000,
    isFavorite: false,
    isDownloaded: true,
    isNew: false,
    bpm: 102,
    keyRootHz: 293.66, // D4
    chords: [
      [0, 4, 7, 11],
      [9, 12, 16, 19],
      [5, 9, 12, 16],
      [7, 11, 14, 17],
    ],
    lyrics: `Andininy 1
Mitsangàna ry tanora mandroso,
Ento am-po ny fanantenana,
Aza matahotra ny ho avy maizina,
Fa mamiratra ny maraina vaovao.

Fiverenany
Indreto izahay vonona hiasa,
Hitory fiadanana sy fifaliana,
Amin'ny feo iray sy fo miray,
Hanome voninahitra mandrakizay.

Andininy 2
Raha lavitra ny làlana izorana,
Ka mavesatra ny entana entinao,
Topazo maso ny lanitra manga,
Ao no iavian'ny fanampiana anao.`,
  },
  {
    id: 'hira_hazavana_03',
    title: 'Hazavan\'ny Maraina',
    artist: 'TEV Acoustic',
    lyricsFile: 'songs/hira_hazavana_03.txt',
    instFile: 'instrumentals/hira_hazavana_03_inst.mp3',
    lyricsSha256: '1f3e5d7c9b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4b6a8f0e2d4c6b8a0f2e',
    instSha256: '8c6a4e2b0d9f7c5a3e1b8d6f4c2a0e9b7d5f3c1a8e6b4d2f0c9a7e5b3d1f8c6a',
    sizeBytes: 3124560,
    durationSec: 134,
    dateAdded: 1735862400000,
    isFavorite: true,
    isDownloaded: true,
    isNew: true,
    bpm: 76,
    keyRootHz: 220.0, // A3
    chords: [
      [0, 3, 7, 12],
      [8, 12, 15, 20],
      [3, 7, 10, 15],
      [10, 14, 17, 22],
    ],
    lyrics: `Andininy 1
Miposaka ny masoandro maraina,
Manala ny alina sy ny alahelo,
Ny rivotra malefaka mitsoka moramora,
Mitondra fiononana ao am-po.

Fiverenany
Hazavan'ny maraina, mamirapiratra,
Manazava ny dianay ety an-tany,
Raha miaraka Aminao izahay,
Tsy mba ho resy na ho kivy intsony.

Andininy 2
Ndeha hiray saina isika rahalahy,
Hizara ny soa sy ny teny mamy,
Satria lehibe ny fitiavana
Nomen'ny Tompo ho antsika rehetra.`,
  },
  {
    id: 'hira_finoana_04',
    title: 'Ny Finoako Tsy Miova',
    artist: 'Tanora TEV',
    lyricsFile: 'songs/hira_finoana_04.txt',
    instFile: 'instrumentals/hira_finoana_04_inst.mp3',
    lyricsSha256: '5d9c3b7a1f4e8d2c6b0a5f9e3d7c1b4a8f2e6d0c5b9a3f7e1d4c8b2a6f0e5d9c',
    instSha256: '3a7e1c5b9d2f6a0e4c8b1d5f9a3e7c0b4d8f2a6e1c5b9d3f7a0e4c8b2d6f1a5e',
    sizeBytes: 4012800,
    durationSec: 142,
    dateAdded: 1735948800000,
    isFavorite: false,
    isDownloaded: true,
    isNew: false,
    bpm: 82,
    keyRootHz: 246.94, // B3
    chords: [
      [0, 4, 7, 11],
      [7, 11, 14, 18],
      [9, 12, 16, 20],
      [5, 9, 12, 16],
    ],
    lyrics: `Andininy 1
Na mandalo aza ny onja mahery,
Ka mihozongozona ny tany manontolo,
Ny foko miorina tsara sy matoky,
Satria ny teninao no vatolampy.

Fiverenany
Ny finoako tsy miova,
Mandrakizay doria,
Ianao no aro sy heriko,
Mpitantana ny fiainako rehetra.

Andininy 2
Amin'ny andro fahasambarana sy tsiky,
Na amin'ny fotoana sarotra indrindra,
Ny feoko hidera ny anaranao,
Mandritra ny androm-piainako rehetra.`,
  },
  {
    id: 'hira_hira_vaovao_05',
    title: 'Hiran\'ny Fihavanana',
    artist: 'Mpihira TEV',
    lyricsFile: 'songs/hira_hira_vaovao_05.txt',
    instFile: 'instrumentals/hira_hira_vaovao_05_inst.mp3',
    lyricsSha256: '9b2e4d6f8a0c1e3b5d7f9a2c4e6b8d0f1a3c5e7b9d2f4a6c8e0b1d3f5a7c9e2b',
    instSha256: '4c8e0a2b4d6f8c0e2a4b6d8f0c2e4a6b8d0f2c4e6a8b0d2f4c6e8a0b2d4f6c8e',
    sizeBytes: 3589210,
    durationSec: 120,
    dateAdded: 1736035200000,
    isFavorite: false,
    isDownloaded: true,
    isNew: true,
    bpm: 94,
    keyRootHz: 329.63, // E4
    chords: [
      [0, 4, 7, 12],
      [5, 9, 12, 17],
      [7, 11, 14, 19],
      [0, 4, 7, 11],
    ],
    lyrics: `Andininy 1
Aoka hifankatia sy hifamela isika,
Toy ny mpirahalahy iray trano ihany,
Ny fihavanana no harena lehibe,
Tsy azo vidina vola na volamena.

Fiverenany
Hiran'ny fihavanana no kaloinay,
Eo ambany elatry ny voromahery,
Tafondro sy ady ho foana avokoa,
Rehefa ny fitiavana no manjaka.

Andininy 2
Avia ry namana hiara-hihira,
Ny hira vaovao feno fiadanana,
Ho an'i Gasikara malalantsika,
Sy ho an'ny taranaka fara mandimby.`,
  },
  {
    id: 'hira_saotra_06',
    title: 'Misaotra Anao',
    artist: 'Tanora TEV',
    lyricsFile: 'songs/hira_saotra_06.txt',
    instFile: 'instrumentals/hira_saotra_06_inst.mp3',
    lyricsSha256: '6e4d2c0b8a6f4e2d0c8b6a4f2e0d8c6b4a2f0e8d6c4b2a0f8e6d4c2b0a8f6e4d',
    instSha256: '0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4b6a8f0e2d4c6b8a0f2e',
    sizeBytes: 2980450,
    durationSec: 112,
    dateAdded: 1736121600000,
    isFavorite: false,
    isDownloaded: true,
    isNew: false,
    bpm: 72,
    keyRootHz: 196.0, // G3
    chords: [
      [0, 4, 7, 12],
      [9, 12, 16, 21],
      [5, 9, 12, 16],
      [7, 11, 14, 19],
    ],
    lyrics: `Andininy 1
Misaotra Anao ry Ray Tsitoha,
Noho ny andro vaovao nomenao anay,
Noho ny rivotra iainanay isan'andro,
Sy ny fitahiana tsy hay isaina.

Fiverenany
Misaotra Anao, misaotra Anao,
Am-pifaliana no ilazanay izany,
Mandrakizay ny fideranay,
Ho Anao irery ihany.

Andininy 2
Na kely aza izay mba atolotray,
Raiso re ho fanatitra ankasitrahana,
Ny fonay sy ny fiainanay manontolo,
Atolotray ho Anao anio.`,
  },
];

// Simulated remote GitHub release songs fetched during manual/background Sync
export const REMOTE_SYNC_NEW_SONGS: SongItem[] = [
  {
    id: 'hira_sync_07',
    title: 'Diavin\'ny Tanora',
    artist: 'TEV Praise',
    lyricsFile: 'songs/hira_sync_07.txt',
    instFile: 'instrumentals/hira_sync_07_inst.mp3',
    lyricsSha256: '3f1e9d7c5b3a1f9e7d5c3b1a9f7e5d3c1b9a7f5e3d1c9b7a5f3e1d9c7b5a3f1e',
    instSha256: '8b6d4f2a0c8e6b4d2f0a8c6e4b2d0f8a6c4e2b0d8f6a4c2e0b8d6f4a2c0e8b6d',
    sizeBytes: 3670112,
    durationSec: 126,
    dateAdded: 1736208000000,
    isFavorite: false,
    isDownloaded: true,
    isNew: true,
    bpm: 98,
    keyRootHz: 277.18, // C#4
    chords: [
      [0, 4, 7, 11],
      [7, 11, 14, 19],
      [4, 7, 11, 16],
      [9, 12, 16, 21],
    ],
    lyrics: `Andininy 1
Mandeha amim-pahasahiana isika,
Manaraka ny dian'ny fahamarinana,
Na lavitra aza ny tanjona tratrarina,
Ny firaisankina no hery mandresy.

Fiverenany
Diavin'ny tanora feno hafanana,
Manorina ho avy mamirapiratra,
Eo ambany elatry ny voromahery,
Tsy misy mahasakana ny dianay.`,
  },
];

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
