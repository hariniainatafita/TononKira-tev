import type { AndroidProjectFile } from './types';

export const README_CONTENT = `# TononKira TEV (TK.TEV)
**Tonokira Tanora Elatry ny Voromahery**

Offline-first Android music and lyrics library built with Kotlin, Jetpack Compose, Material 3, Room, Media3 (ExoPlayer), WorkManager, OkHttp, and EncryptedSharedPreferences.

---

## 1. Create the GitHub Content Repository (Content Only)

Create a separate GitHub repository (for example \`hariniainatafita/tonokira-content\`) containing **only** song assets and the manifest (no Android source code):

\`\`\`text
tonokira-content/
├── manifest.json
├── songs/
│   ├── hira_elatra_01.txt
│   └── hira_tanora_02.txt
└── instrumentals/
    ├── hira_elatra_01_inst.mp3
    └── hira_tanora_02_inst.mp3
\`\`\`

\`manifest.json\` schema:

\`\`\`json
{
  "schema_version": 1,
  "content_version": 12,
  "updated_at": "2025-01-15T10:00:00Z",
  "songs": [
    {
      "id": "hira_elatra_01",
      "title": "Elatry ny Voromahery",
      "artist": "Tanora TEV",
      "lyrics_file": "songs/hira_elatra_01.txt",
      "inst_file": "instrumentals/hira_elatra_01_inst.mp3",
      "lyrics_sha256": "<64-char hex>",
      "inst_sha256": "<64-char hex>",
      "size_bytes": 3456789
    }
  ]
}
\`\`\`

Recommended CDN base URL (jsDelivr):
\`https://cdn.jsdelivr.net/gh/hariniainatafita/tonokira-content@main\`

Alternative raw GitHub URL:
\`https://raw.githubusercontent.com/hariniainatafita/tonokira-content/main\`

---

## 2. Generate \`ADMIN_PASSWORD_HASH\`

Never commit the plaintext admin password or \`gradle.properties\` to git.

**macOS / Linux:**
\`\`\`bash
printf "YourStrongPassword" | sha256sum | awk '{print $1}'
\`\`\`

**Windows PowerShell:**
\`\`\`powershell
$bytes = [System.Text.Encoding]::UTF8.GetBytes("YourStrongPassword")
([System.Security.Cryptography.SHA256]::Create().ComputeHash($bytes) | ForEach-Object { $_.ToString("x2") }) -join ""
\`\`\`

Copy \`gradle.properties.template\` to \`gradle.properties\` and fill in:
\`\`\`properties
ADMIN_PASSWORD_HASH=<generated-64-char-hex>
CONTENT_BASE_URL=https://cdn.jsdelivr.net/gh/hariniainatafita/tonokira-content@main
GITHUB_REPO=hariniainatafita/tonokira-content
\`\`\`

*(Interactive web preview demo passphrase: \`tev2025\` — tap the TK.TEV emblem 5 times within 3 seconds.)*

---

## 3. Bundle Initial Assets & TK.TEV App Icon

1. Place your initial catalog inside:
   - \`app/src/main/assets/manifest.json\`
   - \`app/src/main/assets/songs/*.txt\`
   - \`app/src/main/assets/instrumentals/*.mp3\`
2. The provided golden emblem (**TK.TEV / TononKira TEV**) is exported automatically as \`app/src/main/res/drawable/tk_tev_emblem.png\`.
   - For sharp multi-density adaptive icons, right-click \`res/\` in Android Studio -> **New -> Image Asset** -> select \`tk_tev_emblem.png\` with background color \`#0F0F19\`.

---

## 4. Build & Sign the Release APK

1. Open the extracted project in **Android Studio Ladybug (2024.2+)** with JDK 17.
2. Sync Gradle and verify \`gradle.properties\` is present.
3. Generate a signing keystore (keep it backed up outside git):
   \`\`\`bash
   keytool -genkeypair -v -keystore tk-tev-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias tktev
   \`\`\`
4. In Android Studio: **Build -> Generate Signed Bundle / APK -> APK -> release**, or via CLI:
   \`\`\`bash
   ./gradlew assembleRelease
   \`\`\`

---

## 5. Admin Upload Flow (Hidden 5-Tap Access)

1. In GitHub, create a **Fine-grained Personal Access Token** scoped **only** to \`tonokira-content\` with **Contents: Read and write**.
2. Open the TK.TEV app and **tap the TK.TEV golden eagle emblem 5 times within 3 seconds**.
3. Enter the admin password (verified locally against \`BuildConfig.ADMIN_PASSWORD_HASH\`).
4. Paste the GitHub PAT (stored securely in \`EncryptedSharedPreferences\`).
5. Pick the \`.txt\` lyrics file and \`.mp3\` instrumental file using the Android file picker.
6. Enter Title and Artist, then press **Publish**:
   - Generates a unique song UUID
   - Computes SHA-256 digests for both files
   - Uploads lyrics and instrumental via GitHub Contents API (\`PUT /repos/{owner}/{repo}/contents/{path}\`)
   - Fetches current \`manifest.json\` + its \`sha\`
   - Increments \`content_version\`, appends the new song entry, and uploads the updated manifest.
`;

export const README_DOC_FILE: AndroidProjectFile = {
  path: 'README.md',
  category: 'Assets & Docs',
  language: 'markdown',
  summary: 'Complete setup guide: content repo, SHA-256 hash, assets, signing APK, and admin upload.',
  content: README_CONTENT,
};

export interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export const TESTING_CHECKLIST: ChecklistItem[] = [
  {
    id: 'offline-launch',
    title: 'Offline first launch',
    detail: 'Disable Wi-Fi & mobile data before opening a fresh install. Confirm the catalog displays in under 1 second with no errors.',
  },
  {
    id: 'seeding',
    title: 'Initial asset seeding',
    detail: 'Confirm Room DB is populated once from assets/manifest.json, files exist in filesDir/songs & filesDir/instrumentals, and content_version is saved.',
  },
  {
    id: 'sync-new-song',
    title: 'Sync with a new song',
    detail: 'Bump content_version in the remote manifest with 1 new song. Trigger manual refresh and verify toast shows "1 hira vaovao" and running sync again returns "Efa nohavaozina".',
  },
  {
    id: 'checksum-failure',
    title: 'SHA-256 checksum mismatch handling',
    detail: 'Corrupt one SHA-256 hash in the remote manifest. Verify SyncManager discards the bad file, skips that song without crashing, and keeps valid songs.',
  },
  {
    id: 'admin-login',
    title: 'Hidden 5-tap admin login',
    detail: 'Confirm no visible admin menu exists. Tap the TK.TEV emblem 5 times within 3 seconds, test wrong password ("Diso ny tenimiafina"), then correct password.',
  },
  {
    id: 'admin-upload',
    title: 'Admin GitHub upload & manifest bump',
    detail: 'Save a scoped PAT in EncryptedSharedPreferences, pick .txt and .mp3 files, publish, and verify both files + incremented manifest.json appear in GitHub.',
  },
  {
    id: 'wifi-only',
    title: 'Wi-Fi-only sync toggle',
    detail: 'Enable "Wi-Fi ihany ny fanavaozana" in Settings and verify WorkManager reschedules with NetworkType.UNMETERED.',
  },
  {
    id: 'playback',
    title: 'Media3 background playback & notification',
    detail: 'Play an instrumental, seek with the slider, lock the screen, and confirm play/pause/prev/next controls work in the media notification.',
  },
  {
    id: 'lyrics-display',
    title: 'Scrollable lyrics display',
    detail: 'Open PlayerScreen on both populated and empty lyrics songs; confirm bodyLarge text reads cleanly and empty songs show the Malagasy fallback.',
  },
  {
    id: 'favorites',
    title: 'Favorite toggle persistence',
    detail: 'Tap the heart icon in PlayerScreen, switch to the "Ankafizina" filter, restart the app, and confirm the favorite state persists in Room.',
  },
];
