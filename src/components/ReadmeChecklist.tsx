import { Check, Copy, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TESTING_CHECKLIST } from '../androidProject/readmeAndDocs';
import { EMBLEM_PUBLIC_PATH } from '../androidProject';

const STORAGE_KEY = 'tk_tev_qa_checklist_v1';

const SHA_LINUX_CMD = `printf "YourStrongPassword" | sha256sum | awk '{print $1}'`;
const KEYTOOL_CMD = `keytool -genkeypair -v -keystore tk-tev-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias tktev`;

const MANIFEST_SNIPPET = `{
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
}`;

export function ReadmeChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const completedCount = checkedIds.length;

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Editorial Setup Guide */}
        <article className="lg:col-span-7 space-y-8">
          <header className="flex items-center gap-4 pb-6 border-b border-[#3F3F55]/50">
            <img
              src={EMBLEM_PUBLIC_PATH}
              alt="TK.TEV TononKira TEV emblem"
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-full object-cover shrink-0 shadow-lg"
            />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E8E6F0]">
                Deployment & Content Setup Guide
              </h1>
              <p className="mt-1 text-sm text-[#A0A0B8]">
                TK.TEV · Tonokira Tanora Elatry ny Voromahery · Offline-first Android architecture
              </p>
            </div>
          </header>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#E8E6F0]">
              01. Create the GitHub Content Repository
            </h2>
            <p className="text-sm leading-relaxed text-[#A0A0B8] max-w-[68ch]">
              Keep media separate from Android source code in a dedicated repository (for example{' '}
              <span className="font-mono text-[#E8E6F0]">hariniainatafita/tonokira-content</span>). Serve it via jsDelivr CDN
              for fast caching or raw GitHub URLs configured through{' '}
              <span className="font-mono text-[#E8E6F0]">BuildConfig.CONTENT_BASE_URL</span>.
            </p>
            <div className="relative rounded-2xl bg-[#1C1C2B] border border-[#3F3F55]/55 p-4 font-mono text-xs text-[#E8E6F0]/90 overflow-x-auto">
              <button
                type="button"
                onClick={() => copyText('manifest', MANIFEST_SNIPPET)}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#2A2A3D] px-2.5 py-1.5 text-[11px] font-sans font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors"
              >
                {copiedId === 'manifest' ? <Check size={12} className="text-[#34D399]" /> : <Copy size={12} />}
                {copiedId === 'manifest' ? 'Copied' : 'Copy'}
              </button>
              <pre className="pr-16 leading-relaxed">{MANIFEST_SNIPPET}</pre>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#E8E6F0]">
              02. Generate the Admin Password SHA-256 Hash
            </h2>
            <p className="text-sm leading-relaxed text-[#A0A0B8] max-w-[68ch]">
              Copy <span className="font-mono text-[#E8E6F0]">gradle.properties.template</span> to{' '}
              <span className="font-mono text-[#E8E6F0]">gradle.properties</span> (already git-ignored) and paste your
              SHA-256 hex digest. Never commit plaintext passwords or GitHub tokens.
            </p>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#1C1C2B] border border-[#3F3F55]/55 px-4 py-3 font-mono text-xs text-[#B794F6] overflow-x-auto">
              <code className="whitespace-nowrap">{SHA_LINUX_CMD}</code>
              <button
                type="button"
                onClick={() => copyText('sha', SHA_LINUX_CMD)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#2A2A3D] px-2.5 py-1.5 text-[11px] font-sans font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors"
              >
                {copiedId === 'sha' ? <Check size={12} className="text-[#34D399]" /> : <Copy size={12} />}
                {copiedId === 'sha' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-[#A0A0B8]">
              Interactive web preview demo passphrase:{' '}
              <span className="font-mono text-[#E8E6F0]">tev2025</span> (tap the TK.TEV emblem 5 times within 3 seconds in Preview mode).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#E8E6F0]">
              03. Bundle Assets &amp; TK.TEV Adaptive Icon
            </h2>
            <p className="text-sm leading-relaxed text-[#A0A0B8] max-w-[68ch]">
              Drop the full initial catalog into <span className="font-mono text-[#E8E6F0]">app/src/main/assets/manifest.json</span>,{' '}
              <span className="font-mono text-[#E8E6F0]">songs/*.txt</span>, and{' '}
              <span className="font-mono text-[#E8E6F0]">instrumentals/*.mp3</span>. On first launch, the app copies every
              asset into internal storage once before showing the list. The ZIP export already includes your emblem at{' '}
              <span className="font-mono text-[#E8E6F0]">app/src/main/res/drawable/tk_tev_emblem.png</span>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#E8E6F0]">
              04. Build &amp; Sign the Release APK
            </h2>
            <p className="text-sm leading-relaxed text-[#A0A0B8] max-w-[68ch]">
              Open the extracted ZIP in Android Studio Ladybug (2024.2+) with JDK 17. Generate a signing keystore, then run{' '}
              <span className="font-mono text-[#E8E6F0]">./gradlew assembleRelease</span> or use Build → Generate Signed APK.
            </p>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#1C1C2B] border border-[#3F3F55]/55 px-4 py-3 font-mono text-xs text-[#E8E6F0]/90 overflow-x-auto">
              <code className="whitespace-nowrap">{KEYTOOL_CMD}</code>
              <button
                type="button"
                onClick={() => copyText('keytool', KEYTOOL_CMD)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#2A2A3D] px-2.5 py-1.5 text-[11px] font-sans font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors"
              >
                {copiedId === 'keytool' ? <Check size={12} className="text-[#34D399]" /> : <Copy size={12} />}
                {copiedId === 'keytool' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#E8E6F0]">
              05. Admin Upload Flow (GitHub Contents API)
            </h2>
            <p className="text-sm leading-relaxed text-[#A0A0B8] max-w-[68ch]">
              Create a Fine-grained GitHub Personal Access Token scoped solely to your content repository with{' '}
              <strong className="text-[#E8E6F0] font-medium">Contents: Read and write</strong>. Inside the app, tap the
              TK.TEV emblem 5 times in 3 seconds, authenticate, paste the PAT (stored in EncryptedSharedPreferences), pick{' '}
              <span className="font-mono text-[#E8E6F0]">.txt</span> and{' '}
              <span className="font-mono text-[#E8E6F0]">.mp3</span> files, and tap Publish.
            </p>
          </section>
        </article>

        {/* Right: Interactive Testing Checklist */}
        <aside className="lg:col-span-5 rounded-2xl bg-[#1C1C2B] border border-[#3F3F55]/60 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#3F3F55]/50">
            <div>
              <h2 className="font-display text-lg font-bold text-[#E8E6F0]">
                Release Testing Checklist
              </h2>
              <p className="mt-1 text-xs text-[#A0A0B8] tabular-nums">
                {completedCount} of {TESTING_CHECKLIST.length} verified · saved locally
              </p>
            </div>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="inline-flex items-center gap-1 rounded-xl bg-[#2A2A3D] px-3 py-1.5 text-xs font-medium text-[#A0A0B8] hover:text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors shrink-0"
              >
                <RotateCcw size={13} aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#2A2A3D]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${(completedCount / TESTING_CHECKLIST.length) * 100}%`,
                background: 'linear-gradient(90deg, #B794F6, #F472B6)',
              }}
            />
          </div>

          <ul className="mt-5 divide-y divide-[#3F3F55]/40">
            {TESTING_CHECKLIST.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="w-full flex items-start gap-3 text-left group min-h-[44px]"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'bg-[#34D399] border-[#34D399] text-[#0F0F19]'
                          : 'border-[#3F3F55] bg-[#2A2A3D] group-hover:border-[#B794F6]'
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check size={13} strokeWidth={3} />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium transition-colors ${
                          checked ? 'text-[#A0A0B8] line-through' : 'text-[#E8E6F0]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#A0A0B8]">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
