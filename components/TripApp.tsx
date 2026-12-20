'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SlotId, StorageMode, TabId, TripState, TripStatePatch } from '@/lib/types';
import { CulinaryDirectoryView } from './CulinaryDirectoryView';
import {
  CalendarIcon,
  InfoIcon,
  MoonIcon,
  RefreshIcon,
  SunIcon,
  TicketIcon,
  UtensilsIcon,
} from './Icons';
import { InfoTipsView } from './InfoTipsView';
import { ScheduleView } from './ScheduleView';
import { TicketsView } from './TicketsView';

const LOCAL_CACHE_KEY = 'jogja-trip-cache-v1';

interface TripAppProps {
  initialState: TripState;
  initialStorageMode: StorageMode;
}

type SyncStatus = 'idle' | 'loading' | 'saving' | 'saved' | 'error';

const TABS: { id: TabId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'jadwal', label: 'Jadwal', Icon: CalendarIcon },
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
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const lastFetchRef = useRef<number>(Date.now());
  const resetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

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

  useEffect(() => {
    if (!resetOpen) return;
    cancelBtnRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setResetOpen(false);
        resetTriggerRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [resetOpen]);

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

  async function handleConfirmReset() {
    setResetting(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/trip-state/reset', { method: 'POST' });
      if (!response.ok) throw new Error('Reset failed');
      const data = (await response.json()) as {
        state: TripState;
        storageMode: StorageMode;
      };
      setTripState(data.state);
      setStorageMode(data.storageMode);
      setSyncStatus('saved');
      setPendingRetryPatch(null);
      setResetOpen(false);
      resetTriggerRef.current?.focus();
    } catch {
      setErrorMessage('Gagal mengembalikan pilihan ke default. Coba lagi.');
      setSyncStatus('error');
    } finally {
      setResetting(false);
    }
  }

  const updatedTime = formatTimeWib(tripState.updatedAt);
  let syncText = 'Siap dipakai';
  if (syncStatus === 'loading') syncText = 'Memuat data terbaru...';
  else if (syncStatus === 'saving') syncText = 'Menyimpan perubahan...';
  else if (syncStatus === 'saved')
    syncText = updatedTime ? `Tersimpan (${updatedTime})` : 'Tersimpan';
  else if (syncStatus === 'error') syncText = 'Perubahan belum sinkron';
  else if (updatedTime) syncText = `Pembaruan terakhir ${updatedTime}`;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Loncat ke konten utama
      </a>

      <header className="app-header">
        <div className="header-inner">
          <div className="brand-group">
            <h1 className="brand-title">Jogja 20-25 Des 2026</h1>
            <p className="sync-line" data-status={syncStatus} aria-live="polite">
              <span>{syncText}</span>
            </p>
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
            onSelectCulinary={handleSelectCulinary}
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
          <p>Semua pilihan yang Anda ubah otomatis tersimpan di server.</p>
        </div>

        <button
          ref={resetTriggerRef}
          type="button"
          className="reset-trigger-btn"
          onClick={() => setResetOpen(true)}
        >
          Kembalikan ke Default
        </button>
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

      {resetOpen && (
        <div
          className="dialog-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && !resetting) {
              setResetOpen(false);
              resetTriggerRef.current?.focus();
            }
          }}
        >
          <div
            className="dialog-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
          >
            <h2 id="reset-dialog-title" className="dialog-title">
              Kembalikan semua pilihan ke default?
            </h2>
            <p className="dialog-body">
              Seluruh pilihan kuliner, jumlah orang, pilihan naik struktur Borobudur,
              dan harga tiket tambahan akan dikembalikan ke isi awal spreadsheet untuk
              semua perangkat.
            </p>
            <div className="dialog-actions">
              <button
                ref={cancelBtnRef}
                type="button"
                className="secondary-btn"
                disabled={resetting}
                onClick={() => {
                  setResetOpen(false);
                  resetTriggerRef.current?.focus();
                }}
              >
                Batal
              </button>
              <button
                type="button"
                className="danger-btn"
                disabled={resetting}
                onClick={() => void handleConfirmReset()}
              >
                {resetting ? 'Mengembalikan...' : 'Ya, kembalikan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
