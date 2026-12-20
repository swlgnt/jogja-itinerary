'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { computeTreasureProgress } from '@/lib/trip-data';
import type {
  ActivityCheckRecord,
  SlotId,
  StorageMode,
  TabId,
  TripState,
  TripStatePatch,
} from '@/lib/types';
import { CulinaryDirectoryView } from './CulinaryDirectoryView';
import {
  CalendarIcon,
  CompassIcon,
  FlagIcon,
  InfoIcon,
  MoonIcon,
  RefreshIcon,
  SunIcon,
  TicketIcon,
  UtensilsIcon,
} from './Icons';
import { InfoTipsView } from './InfoTipsView';
import { RecapView } from './RecapView';
import { ScheduleView } from './ScheduleView';
import { TicketsView } from './TicketsView';

const LOCAL_CACHE_KEY = 'jogja-trip-cache-v2';

interface TripAppProps {
  initialState: TripState;
  initialStorageMode: StorageMode;
}

type SyncStatus = 'idle' | 'loading' | 'saving' | 'saved' | 'error';

const TABS: { id: TabId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'jadwal', label: 'Jadwal', Icon: CalendarIcon },
  { id: 'rekap', label: 'Rekap', Icon: FlagIcon },
  { id: 'biaya', label: 'Biaya', Icon: TicketIcon },
  { id: 'info', label: 'Info', Icon: InfoIcon },
  { id: 'kuliner', label: 'Kuliner', Icon: UtensilsIcon },
];

function formatTimeWib(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function TripApp({ initialState, initialStorageMode }: TripAppProps) {
  const [tripState, setTripState] = useState<TripState>(initialState);
  const [storageMode, setStorageMode] = useState<StorageMode>(initialStorageMode);
  const [activeTab, setActiveTab] = useState<TabId>('jadwal');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [pendingRetryPatch, setPendingRetryPatch] = useState<TripStatePatch | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const lastFetchRef = useRef<number>(Date.now());

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current === 'dark' || current === 'light') {
      setTheme(current);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(tripState));
    } catch {
      // Abaikan bila localStorage penuh atau dibatasi browser
    }
  }, [tripState]);

  const refreshFromServer = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastFetchRef.current < 4000) return;
    lastFetchRef.current = now;

    setSyncStatus((prev) => (prev === 'saving' ? prev : 'loading'));
    try {
      const response = await fetch('/api/trip-state', { cache: 'no-store' });
      if (!response.ok) throw new Error('Server mengembalikan status gagal');
      const data = (await response.json()) as {
        state: TripState;
        storageMode: StorageMode;
      };
      setTripState(data.state);
      setStorageMode(data.storageMode);
      setErrorMessage('');
      setSyncStatus('idle');
    } catch {
      setErrorMessage(
        'Tidak bisa menyegarkan data dari server. Menampilkan perubahan terakhir yang tersedia.'
      );
      setSyncStatus('error');
    }
  }, []);

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        void refreshFromServer(false);
      }
    }
    function handleFocus() {
      void refreshFromServer(false);
    }
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshFromServer]);

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('jogja-theme', nextTheme);
    } catch {
      // Abaikan bila localStorage dibatasi
    }
  }

  async function applyPatch(patch: TripStatePatch) {
    setTripState((prev) => {
      const nextChoices = patch.culinaryChoices
        ? { ...prev.culinaryChoices, ...patch.culinaryChoices }
        : prev.culinaryChoices;

      const nextCustomPrices = { ...prev.ticketConfig.customPrices };
      if (patch.ticketConfig?.customPrices) {
        for (const [id, entry] of Object.entries(patch.ticketConfig.customPrices)) {
          const existing = nextCustomPrices[id] ?? { adult: null, child: null };
          nextCustomPrices[id] = {
            adult: entry.adult !== undefined ? entry.adult : existing.adult,
            child: entry.child !== undefined ? entry.child : existing.child,
          };
        }
      }

      const nextChecks = { ...prev.activityChecks };
      if (patch.activityChecks) {
        for (const [actId, record] of Object.entries(patch.activityChecks)) {
          if (!record || record.status === 'pending') {
            delete nextChecks[actId];
          } else {
            nextChecks[actId] = record;
          }
        }
      }

      return {
        ...prev,
        culinaryChoices: nextChoices,
        ticketConfig: {
          adults: patch.ticketConfig?.adults ?? prev.ticketConfig.adults,
          children: patch.ticketConfig?.children ?? prev.ticketConfig.children,
          climbBorobudur:
            patch.ticketConfig?.climbBorobudur ?? prev.ticketConfig.climbBorobudur,
          customPrices: nextCustomPrices,
        },
        activityChecks: nextChecks,
      };
    });

    setSyncStatus('saving');
    setErrorMessage('');
    setPendingRetryPatch(null);

    try {
      const response = await fetch('/api/trip-state', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!response.ok) throw new Error('PATCH failed');
      const data = (await response.json()) as {
        state: TripState;
        storageMode: StorageMode;
      };
      setTripState(data.state);
      setStorageMode(data.storageMode);
      setSyncStatus('saved');
    } catch {
      setPendingRetryPatch(patch);
      setErrorMessage(
        'Perubahan belum tersimpan ke server. Pastikan koneksi internet aktif lalu tekan Coba simpan lagi.'
      );
      setSyncStatus('error');
    }
  }

  function handleSelectCulinary(slotId: SlotId, placeName: string) {
    void applyPatch({ culinaryChoices: { [slotId]: placeName } });
  }

  function handleUpdateTicketConfig(ticketPatch: {
    adults?: number;
    children?: number;
    climbBorobudur?: boolean;
    customPrices?: Record<string, { adult?: number | null; child?: number | null }>;
  }) {
    void applyPatch({ ticketConfig: ticketPatch });
  }

  function handleUpdateCheck(activityId: string, record: ActivityCheckRecord) {
    void applyPatch({
      activityChecks: {
        [activityId]: record.status === 'pending' ? null : record,
      },
    });
  }

  const progress = computeTreasureProgress(tripState.activityChecks);
  const updatedTime = formatTimeWib(tripState.updatedAt);
  let syncText = `${progress.visited}/${progress.activeTotal} pos terkumpul`;
  if (syncStatus === 'loading') syncText = 'Memuat data terbaru...';
  else if (syncStatus === 'saving') syncText = 'Menyimpan perubahan...';
  else if (syncStatus === 'saved')
    syncText = updatedTime ? `Tersimpan (${updatedTime})` : 'Tersimpan';
  else if (syncStatus === 'error') syncText = 'Perubahan belum sinkron';
  else if (updatedTime)
    syncText = `${progress.visited}/${progress.activeTotal} pos · Diubah ${updatedTime}`;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Loncat ke konten utama
      </a>

      <header className="app-header">
        <div className="header-inner">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              <CompassIcon />
            </span>
            <div className="brand-text-wrap">
              <h1 className="brand-title">Peta Harta Karun Jogja</h1>
              <p className="sync-line" data-status={syncStatus} aria-live="polite">
                <span>{syncText}</span>
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => void refreshFromServer(true)}
              disabled={syncStatus === 'loading' || syncStatus === 'saving'}
              aria-label="Segarkan data dari server"
            >
              <RefreshIcon />
              <span className="btn-label">Segarkan</span>
            </button>

            <button
              type="button"
              className="icon-action-btn"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              <span className="btn-label">
                {theme === 'dark' ? 'Terang' : 'Gelap'}
              </span>
            </button>
          </div>
        </div>

        <nav className="top-nav" aria-label="Navigasi utama">
          <div className="top-nav-inner" role="tablist">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-top-${id}`}
                aria-selected={activeTab === id}
                aria-controls="main-content"
                className="top-tab-btn"
                onClick={() => setActiveTab(id)}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main id="main-content" className="app-main" tabIndex={-1}>
        {syncStatus === 'error' && errorMessage && (
          <div className="status-banner" role="alert">
            <p>{errorMessage}</p>
            <button
              type="button"
              className="banner-retry-btn"
              onClick={() => {
                if (pendingRetryPatch) {
                  void applyPatch(pendingRetryPatch);
                } else {
                  void refreshFromServer(true);
                }
              }}
            >
              {pendingRetryPatch ? 'Coba simpan lagi' : 'Coba lagi'}
            </button>
          </div>
        )}

        {activeTab === 'jadwal' && (
          <ScheduleView
            culinaryChoices={tripState.culinaryChoices}
            activityChecks={tripState.activityChecks}
            onSelectCulinary={handleSelectCulinary}
            onUpdateCheck={handleUpdateCheck}
            onOpenRecap={() => {
              setActiveTab('rekap');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            saving={syncStatus === 'saving'}
          />
        )}
        {activeTab === 'rekap' && (
          <RecapView
            activityChecks={tripState.activityChecks}
            culinaryChoices={tripState.culinaryChoices}
            onUpdateCheck={handleUpdateCheck}
            onGoToSchedule={() => {
              setActiveTab('jadwal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            saving={syncStatus === 'saving'}
          />
        )}
        {activeTab === 'biaya' && (
          <TicketsView
            ticketConfig={tripState.ticketConfig}
            onUpdateTicketConfig={handleUpdateTicketConfig}
            saving={syncStatus === 'saving'}
          />
        )}
        {activeTab === 'info' && <InfoTipsView />}
        {activeTab === 'kuliner' && (
          <CulinaryDirectoryView culinaryChoices={tripState.culinaryChoices} />
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-info">
          <p>
            Penyimpanan aktif:{' '}
            <strong>
              {storageMode === 'upstash'
                ? 'Upstash Redis (sinkron online)'
                : 'File server lokal (data/trip-state.json)'}
            </strong>
          </p>
          <p>
            Semua pilihan kuliner, estimasi biaya, dan checklist pos harta karun tersimpan
            otomatis di server.
          </p>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Navigasi bawah">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            id={`tab-bottom-${id}`}
            aria-selected={activeTab === id}
            role="tab"
            aria-controls="main-content"
            className="bottom-tab-btn"
            onClick={() => {
              setActiveTab(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
