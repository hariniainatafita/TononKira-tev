import { Download } from 'lucide-react';
import { useState } from 'react';
import { exportAndroidProjectZip } from './androidProject';
import { CodeExplorer } from './components/CodeExplorer';
import { ReadmeChecklist } from './components/ReadmeChecklist';
import { TonokiraApp } from './components/TonokiraApp';

type TabId = 'preview' | 'code' | 'docs';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('preview');
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportAndroidProjectZip();
    } finally {
      window.setTimeout(() => setIsExporting(false), 500);
    }
  };

  const navItems: { id: TabId; label: string }[] = [
    { id: 'preview', label: 'Preview' },
    { id: 'code', label: 'Android Code' },
    { id: 'docs', label: 'README & Checklist' },
  ];

  return (
    <div className="min-h-screen bg-[#0F0F19] text-[#E8E6F0] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#3F3F55]/50 bg-[#0F0F19]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className="font-display text-lg font-extrabold tracking-tight text-[#E8E6F0] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B794F6] rounded-md"
          >
            TononKira TEV
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#E8E6F0]' : 'text-[#A0A0B8] hover:text-[#E8E6F0]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#B794F6]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B794F6] px-4 py-2 text-xs font-semibold text-[#1E1B4B] hover:bg-[#c8aaf8] disabled:opacity-65 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Download size={14} aria-hidden="true" />
            <span className="hidden sm:inline">
              {isExporting ? 'Exporting...' : 'Download .zip'}
            </span>
            <span className="sm:hidden">{isExporting ? '...' : '.zip'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'preview' && <TonokiraApp />}
        {activeTab === 'code' && <CodeExplorer />}
        {activeTab === 'docs' && <ReadmeChecklist />}
      </main>
    </div>
  );
}
