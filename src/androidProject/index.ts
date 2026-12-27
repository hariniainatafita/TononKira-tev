import JSZip from 'jszip';
import { CORE_KOTLIN_FILES } from './coreKotlin';
import { EXTRA_SCREENS_FILES } from './extraScreensKotlin';
import { GRADLE_AND_MANIFEST_FILES } from './gradleAndManifest';
import { README_DOC_FILE } from './readmeAndDocs';
import { SETTINGS_AND_SIDEBAR_FILES } from './settingsAndExtraKotlin';
import { UI_KOTLIN_FILES } from './uiKotlin';
import type { AndroidProjectFile } from './types';

export const EMBLEM_PUBLIC_PATH = '/assets/aistudio/Glossy_Golden_TEV_Eagle_Emblem_43a69ba1.png';

export const ALL_ANDROID_FILES: AndroidProjectFile[] = [
  ...GRADLE_AND_MANIFEST_FILES,
  ...CORE_KOTLIN_FILES,
  ...SETTINGS_AND_SIDEBAR_FILES,
  ...UI_KOTLIN_FILES,
  ...EXTRA_SCREENS_FILES,
  README_DOC_FILE,
];

/**
 * Packages the entire Kotlin + Jetpack Compose Android Studio project —
 * including the user's attached TK.TEV golden eagle emblem PNG — into a
 * downloadable .zip archive ready to open in Android Studio.
 */
export async function exportAndroidProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('TononKiraTEV');
  if (!root) throw new Error('Unable to initialize ZIP archive.');

  for (const file of ALL_ANDROID_FILES) {
    root.file(file.path, file.content);
  }

  // Bundle the real TK.TEV golden eagle emblem as res/drawable/tk_tev_emblem.png
  try {
    const res = await fetch(EMBLEM_PUBLIC_PATH);
    if (res.ok) {
      const blob = await res.blob();
      root.file('app/src/main/res/drawable/tk_tev_emblem.png', blob);
    }
  } catch {
    // Keep ZIP export succeeding even if asset fetch fails offline
  }

  // Ensure empty instrumentals folder exists as a hint for bundling MP3s
  root.folder('app/src/main/assets/instrumentals');

  const archive = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(archive);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'TononKira-TEV-Android.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
