export type AndroidFileCategory =
  | 'Gradle & Config'
  | 'Manifest & Resources'
  | 'App & Data'
  | 'Sync & Playback'
  | 'Admin'
  | 'UI Theme & Components'
  | 'UI Screens & ViewModels'
  | 'Assets & Docs';

export interface AndroidProjectFile {
  path: string;
  category: AndroidFileCategory;
  language: 'kotlin' | 'xml' | 'json' | 'markdown' | 'properties' | 'text';
  summary: string;
  content: string;
}
