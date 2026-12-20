'use client';

import { useMemo, useState } from 'react';
import {
  ITINERARY_DAYS,
  computeTreasureProgress,
  resolveActivityDisplay,
} from '@/lib/trip-data';
import type { ActivityCheckRecord, SlotId } from '@/lib/types';
import { CheckIcon, ClockIcon, MapPinIcon, SlashCircleIcon } from './Icons';

interface RecapViewProps {
  activityChecks: Record<string, ActivityCheckRecord>;
  culinaryChoices: Record<SlotId, string>;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  onGoToSchedule: () => void;
  saving: boolean;
}

type RecapFilter = 'visited' | 'skipped' | 'pending';

function getCurrentHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function RecapView({
  activityChecks,
  culinaryChoices,
  onUpdateCheck,
  onGoToSchedule,
  saving,
}: RecapViewProps) {
  const [filter, setFilter] = useState<RecapFilter>('visited');

  const progress = useMemo(
    () => computeTreasureProgress(activityChecks),
    [activityChecks]
  );

  const flatEntries = useMemo(() => {
    const items = [];
    for (const day of ITINERARY_DAYS) {
      for (let idx = 0; idx < day.activities.length; idx += 1) {
        const act = day.activities[idx];
        const record = activityChecks[act.id];
        const status = record?.status ?? 'pending';
        const display = resolveActivityDisplay(act, culinaryChoices);
        items.push({
          dayId: day.id,
          dayShort: day.shortLabel,
          dayFull: day.fullDateLabel,
          posNumber: idx + 1,
          activity: act,
          record,
          status,
          display,
        });
      }
    }
    return items;
  }, [activityChecks, culinaryChoices]);

  const filteredEntries = useMemo(
    () => flatEntries.filter((entry) => entry.status === filter),
    [flatEntries, filter]
  );

  return (
    <section aria-labelledby="recap-heading">
      <h2 id="recap-heading" className="section-heading">
        Rekap Harta Karun
      </h2>
      <p className="section-intro">
        Catatan semua destinasi dan kegiatan yang sudah dikunjungi, lengkap dengan waktu
        aktual dan lokasinya.
      </p>

      <div className="recap-summary-card">
        <div className="recap-summary-top">
          <p className="recap-score">
            {progress.visited} / {progress.activeTotal} Pos
          </p>
          <p className="recap-percent">{progress.percent}% terkumpul</p>
        </div>
        <div
          className="progress-track progress-track--on-teal"
          role="progressbar"
          aria-label="Persentase pos harta karun terkumpul"
          aria-valuemin={0}
          aria-valuemax={progress.activeTotal}
          aria-valuenow={progress.visited}
        >
          <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
        </div>

        <div className="recap-counts">
          <div className="recap-count-box">
            <span className="recap-count-num">{progress.visited}</span>
            <span className="recap-count-label">Terkumpul</span>
          </div>
          <div className="recap-count-box">
            <span className="recap-count-num">{progress.pending}</span>
            <span className="recap-count-label">Belum</span>
          </div>
          <div className="recap-count-box">
            <span className="recap-count-num">{progress.skipped}</span>
            <span className="recap-count-label">Dilewati</span>
          </div>
        </div>
      </div>

      <div className="recap-days-grid" aria-label="Ringkasan progres per hari">
        {ITINERARY_DAYS.map((day) => {
          const dp = progress.byDay[day.id];
          return (
            <div key={day.id} className="recap-day-pill">
              <span className="recap-day-name">{day.shortLabel}</span>
              <span className="recap-day-score">
                {dp ? `${dp.visited}/${dp.activeTotal}` : '0/0'}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className="filter-row"
        role="group"
        aria-label="Filter status checklist"
        style={{ marginBottom: '16px' }}
      >
        <button
          type="button"
          className="filter-btn"
          aria-pressed={filter === 'visited'}
          onClick={() => setFilter('visited')}
        >
          Sudah dikunjungi ({progress.visited})
        </button>
        <button
          type="button"
          className="filter-btn"
          aria-pressed={filter === 'skipped'}
          onClick={() => setFilter('skipped')}
        >
          Tidak ada kegiatan ({progress.skipped})
        </button>
        <button
          type="button"
          className="filter-btn"
          aria-pressed={filter === 'pending'}
          onClick={() => setFilter('pending')}
        >
          Belum ({progress.pending})
        </button>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="empty-state">
          <p>
            {filter === 'visited'
              ? 'Belum ada pos yang ditandai sudah dikunjungi. Mulai petualangan dari tab Jadwal dan tekan Tandai Sudah setiap tiba di lokasi.'
              : filter === 'skipped'
              ? 'Belum ada kegiatan yang ditandai Tidak ada kegiatan.'
              : 'Semua pos aktif sudah berhasil dikumpulkan. Selamat menikmati perjalanan keluarga di Jogja.'}
          </p>
          <button type="button" className="primary-btn" onClick={onGoToSchedule}>
            Buka Jadwal
          </button>
        </div>
      ) : (
        <div className="recap-list">
          {filteredEntries.map((entry) => {
            const cardClass =
              entry.status === 'visited'
                ? 'recap-card recap-card--visited'
                : entry.status === 'skipped'
                ? 'recap-card recap-card--skipped'
                : 'recap-card';

            const timeInputId = `recap-time-${entry.activity.id}`;

            return (
              <article key={entry.activity.id} className={cardClass}>
                <div className="recap-card-top">
                  <span className="recap-day-badge">
                    {entry.dayShort}, Pos {entry.posNumber}
                  </span>
                  {entry.status === 'visited' && (
                    <span className="status-tag status-tag--visited">
                      <CheckIcon />
                      <span>Terkumpul</span>
                    </span>
                  )}
                  {entry.status === 'skipped' && (
                    <span className="status-tag status-tag--skipped">
                      Tidak ada kegiatan
                    </span>
                  )}
                </div>

                <h3 className="activity-title">{entry.display.title}</h3>

                <p className="activity-detail">
                  <strong>Lokasi:</strong> {entry.display.location}
                </p>
                <p className="activity-detail">
                  <strong>Jadwal rencana:</strong> {entry.activity.time}
                </p>

                {entry.status === 'visited' && (
                  <div className="actual-time-box">
                    <label className="actual-time-label" htmlFor={timeInputId}>
                      <ClockIcon />
                      <span>Waktu aktual:</span>
                    </label>
                    <input
                      id={timeInputId}
                      type="time"
                      className="time-input"
                      value={entry.record?.actualTime ?? ''}
                      disabled={saving}
                      onChange={(e) =>
                        onUpdateCheck(entry.activity.id, {
                          status: 'visited',
                          actualTime: e.target.value,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                    />
                  </div>
                )}

                <div className="recap-card-actions">
                  {entry.display.mapsUrl && !entry.display.isSkippedMeal && (
                    <a
                      className="maps-link"
                      href={entry.display.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPinIcon />
                      <span>Buka Maps</span>
                    </a>
                  )}

                  {entry.status === 'visited' && (
                    <button
                      type="button"
                      className="skip-btn"
                      disabled={saving}
                      onClick={() =>
                        onUpdateCheck(entry.activity.id, {
                          status: 'pending',
                          actualTime: '',
                          updatedAt: new Date().toISOString(),
                        })
                      }
                    >
                      Batalkan centang
                    </button>
                  )}

                  {entry.status === 'skipped' && (
                    <button
                      type="button"
                      className="skip-btn"
                      disabled={saving}
                      onClick={() =>
                        onUpdateCheck(entry.activity.id, {
                          status: 'pending',
                          actualTime: '',
                          updatedAt: new Date().toISOString(),
                        })
                      }
                    >
                      <SlashCircleIcon />
                      <span>Aktifkan lagi</span>
                    </button>
                  )}

                  {entry.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="check-btn"
                        disabled={saving}
                        onClick={() =>
                          onUpdateCheck(entry.activity.id, {
                            status: 'visited',
                            actualTime: getCurrentHHMM(),
                            updatedAt: new Date().toISOString(),
                          })
                        }
                      >
                        <CheckIcon />
                        <span>Tandai Sudah</span>
                      </button>
                      <button
                        type="button"
                        className="skip-btn"
                        disabled={saving}
                        onClick={() =>
                          onUpdateCheck(entry.activity.id, {
                            status: 'skipped',
                            actualTime: '',
                            updatedAt: new Date().toISOString(),
                          })
                        }
                      >
                        <SlashCircleIcon />
                        <span>Tidak ada kegiatan</span>
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
