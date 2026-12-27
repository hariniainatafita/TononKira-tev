import fs from 'node:fs';
import path from 'node:path';
import { CORE_KOTLIN_FILES } from '../src/androidProject/coreKotlin';
import { EXTRA_SCREENS_FILES } from '../src/androidProject/extraScreensKotlin';
import { GRADLE_AND_MANIFEST_FILES } from '../src/androidProject/gradleAndManifest';
import { README_DOC_FILE } from '../src/androidProject/readmeAndDocs';
import { SETTINGS_AND_SIDEBAR_FILES } from '../src/androidProject/settingsAndExtraKotlin';
import { UI_KOTLIN_FILES } from '../src/androidProject/uiKotlin';

const outDir = path.resolve(process.cwd(), process.argv[2] ?? 'android-export');
const emblemSrc = path.resolve(
  process.cwd(),
  'public/assets/aistudio/Glossy_Golden_TEV_Eagle_Emblem_43a69ba1.png'
);

const files = [
  ...GRADLE_AND_MANIFEST_FILES,
  ...CORE_KOTLIN_FILES,
  ...SETTINGS_AND_SIDEBAR_FILES,
  ...UI_KOTLIN_FILES,
  ...EXTRA_SCREENS_FILES,
  README_DOC_FILE,
].filter((f) => !f.path.startsWith('.github/'));

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of files) {
  const target = path.join(outDir, file.path);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, file.content, 'utf8');
}

const instDir = path.join(outDir, 'app/src/main/assets/instrumentals');
fs.mkdirSync(instDir, { recursive: true });

if (fs.existsSync(emblemSrc)) {
  const emblemDest = path.join(outDir, 'app/src/main/res/drawable/tk_tev_emblem.png');
  fs.mkdirSync(path.dirname(emblemDest), { recursive: true });
  fs.copyFileSync(emblemSrc, emblemDest);
}

console.log(`Extracted ${files.length} Android project files to ${outDir}`);
