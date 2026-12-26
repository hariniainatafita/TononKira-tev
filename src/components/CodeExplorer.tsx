import { Check, Copy, Download, FileCode2, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_ANDROID_FILES } from '../androidProject';
import type { AndroidFileCategory } from '../androidProject/types';

const CATEGORY_ORDER: AndroidFileCategory[] = [
  'Gradle & Config',
  'Manifest & Resources',
  'App & Data',
  'Sync & Playback',
  'Admin',
  'UI Theme & Components',
  'UI Screens & ViewModels',
  'Assets & Docs',
];

export function CodeExplorer() {
  const [selectedPath, setSelectedPath] = useState(
    'app/src/main/java/com/tonokira/voromahery/ui/screens/MainScreen.kt'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_ANDROID_FILES;
    return ALL_ANDROID_FILES.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const groupedFiles = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      files: filteredFiles.filter((f) => f.category === cat),
    })).filter((g) => g.files.length > 0);
  }, [filteredFiles]);

  const activeFile =
    ALL_ANDROID_FILES.find((f) => f.path === selectedPath) ?? filteredFiles[0] ?? ALL_ANDROID_FILES[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard blocked in some sandboxes
    }
  };

  const handleDownloadSingle = () => {
    if (!activeFile) return;
    const fileName = activeFile.path.split('/').pop() ?? 'file.txt';
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile]);

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-6">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#E8E6F0]">
            Android Studio Source Project
          </h1>
          <p className="mt-1 text-sm text-[#A0A0B8]">
            com.tonokira.voromahery · {ALL_ANDROID_FILES.length} files · Kotlin 2.0 + Jetpack Compose + Material 3
          </p>
        </div>
        <p className="text-xs text-[#A0A0B8]">
          Zero placeholders · Bundled with <span className="font-mono text-[#E8E6F0]">tk_tev_emblem.png</span> in the ZIP export
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* File Tree Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col rounded-2xl bg-[#1C1C2B] border border-[#3F3F55]/60 overflow-hidden max-h-[760px]">
          <div className="p-3 border-b border-[#3F3F55]/50">
            <div className="relative flex items-center">
              <Search
                size={15}
                className="absolute left-3 text-[#A0A0B8] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter project files..."
                className="w-full rounded-xl bg-[#2A2A3D] py-2 pl-9 pr-3 text-sm text-[#E8E6F0] placeholder-[#A0A0B8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B794F6]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-4">
            {groupedFiles.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-[#A0A0B8]">
                No files match "{searchQuery}"
              </p>
            ) : (
              groupedFiles.map((group) => (
                <div key={group.category}>
                  <h2 className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide text-[#A0A0B8]">
                    {group.category}
                  </h2>
                  <ul className="space-y-0.5">
                    {group.files.map((file) => {
                      const fileName = file.path.split('/').pop() ?? file.path;
                      const isActive = activeFile.path === file.path;
                      return (
                        <li key={file.path}>
                          <button
                            type="button"
                            onClick={() => setSelectedPath(file.path)}
                            className={`w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors min-h-[38px] ${
                              isActive
                                ? 'bg-[#4C1D95]/65 text-[#E9D5FF] font-semibold'
                                : 'text-[#E8E6F0]/85 hover:bg-[#2A2A3D]'
                            }`}
                          >
                            <FileCode2
                              size={14}
                              className={isActive ? 'text-[#B794F6] shrink-0' : 'text-[#A0A0B8] shrink-0'}
                              aria-hidden="true"
                            />
                            <span className="truncate font-mono">{fileName}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Code Viewer */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col rounded-2xl bg-[#1C1C2B] border border-[#3F3F55]/60 overflow-hidden max-h-[760px]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#3F3F55]/50 bg-[#171724]">
            <div className="min-w-0">
              <p className="font-mono text-xs sm:text-sm font-medium text-[#E8E6F0] truncate">
                {activeFile.path}
              </p>
              <p className="text-xs text-[#A0A0B8] mt-0.5 truncate">
                {activeFile.summary} · {lines.length} lines
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2A2A3D] px-3 py-2 text-xs font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                {copiedPath === activeFile.path ? (
                  <>
                    <Check size={14} className="text-[#34D399]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2A2A3D] px-3 py-2 text-xs font-medium text-[#E8E6F0] hover:bg-[#3F3F55] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <Download size={14} aria-hidden="true" />
                Save File
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-[#0B0B13] py-4 font-mono text-[12.5px] leading-[1.65] tabular-nums">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-[#1C1C2B]/70">
                    <td className="w-12 select-none pl-4 pr-3 text-right text-[#A0A0B8]/45 align-top">
                      {i + 1}
                    </td>
                    <td className="pr-6 text-[#E8E6F0]/90 whitespace-pre">
                      {line || ' '}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
