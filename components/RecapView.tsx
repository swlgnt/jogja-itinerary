'use client';

import { useMemo, useState } from 'react';
import {
  COMPANION_OPTIONS,
  ITINERARY_DAYS,
  computeTreasureProgress,
  getOrderedDayActivities,
  resolveActivityDisplay,
} from '@/lib/trip-data';
import type {
  ActivityCheckRecord,
  ActivityOverride,
  CompanionOption,
  CustomActivityItem,
  SlotId,
} from '@/lib/types';
import {
  AdventureLandscapeSvg,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  SlashCircleIcon,
  UsersIcon,
} from './Icons';

interface RecapViewProps {
  activityChecks: Record<string, ActivityCheckRecord>;
  culinaryChoices: Record<SlotId, string>;
  customActivities: CustomActivityItem[];
  dayOrders: Record<string, string[]>;
  activityCompanions: Record<string, CompanionOption[]>;
  activityOverrides: Record<string, ActivityOverride>;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  onToggleCompanion: (activityId: string, option: CompanionOption) => void;
  onGoToSchedule: () => void;
  saving: boolean;
}

type RecapFilter = 'visited' | 'skipped' | 'pending';
type CompanionFilter = 'all' | CompanionOption;

function getCurrentHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function RecapView({
  activityChecks,
  culinaryChoices,
  customActivities,
  dayOrders,
  activityCompanions,
  activityOverrides,
  onUpdateCheck,
  onToggleCompanion,
  onGoToSchedule,
  saving,
}: RecapViewProps) {
  const [statusFilter, setStatusFilter] = useState<RecapFilter>('visited');
  const [companionFilter, setCompanionFilter] = useState<CompanionFilter>('all');

  const progress = useMemo(
    () =>
      computeTreasureProgress(activityChecks, customActivities, activityCompanions),
    [activityChecks, customActivities, activityCompanions]
  );

  const flatEntries = useMemo(() => {
    const items = [];
    for (const day of ITINERARY_DAYS) {
      const ordered = getOrderedDayActivities(
        day.id,
        customActivities,
        dayOrders,
        activityOverrides
      );
      for (let idx = 0; idx < ordered.length; idx += 1) {
        const act = ordered[idx];
        const record = activityChecks[act.id];
        const status = record?.status ?? 'pending';
        const display = resolveActivityDisplay(
          act,
          culinaryChoices,
          activityOverrides[act.id]
        );
        const companions = activityCompanions[act.id] ?? [];
        items.push({
          dayId: day.id,
          dayShort: day.shortLabel,
          dayFull: day.fullDateLabel,
          posNumber: idx + 1,
          activity: act,
          record,
          status,
          display,
          companions,
        });
      }
    }
    return items;
  }, [
    activityChecks,
    culinaryChoices,
    customActivities,
    dayOrders,
    activityCompanions,
    activityOverrides,
  ]);

  const filteredEntries = useMemo(
    () =>
      flatEntries.filter((entry) => {
        if (entry.status !== statusFilter) return false;
        if (companionFilter !== 'all' && !entry.companions.includes(companionFilter)) {
          return false;
        }
        return true;
      }),
    [flatEntries, statusFilter, companionFilter]
  );

  return (
    <section aria-labelledby="recap-heading">
      <h2 id="recap-heading" className="section-heading">
        Rekap Harta Karun
      </h2>
      <p className="section-intro">
        Rekap lengkap seluruh destinasi (termasuk kegiatan tambahan) mengikuti urutan
        terbaru, waktu aktual, lokasi, dan peserta yang ikut.
      </p>

      <div className="recap-summary-card">
        <AdventureLandscapeSvg className="quest-hero-art" />
        <div className="recap-summary-content">
          <span className="quest-rank-pill">Peringkat: {progress.questRank}</span>
          <div className="recap-summary-top">
            <p className="recap-score">
              {progress.visited} / {progress.activeTotal} Pos
            </p>
            <p className="recap-percent">{progress.percent}% terkumpul</p>
          </div>
          <div
            className="progress-track"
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
      </div>

      <h3 className="recap-subhead">Progres per Hari</h3>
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

      <h3 className="recap-subhead">Pos Terkumpul per Peserta</h3>
      <div className="companion-stats-grid" aria-label="Ringkasan kunjungan per peserta">
        {COMPANION_OPTIONS.map((option) => (
          <div key={option} className="companion-stat-card">
            <span className="companion-stat-name">{option}</span>
            <span className="companion-stat-count">
              {progress.visitedByCompanion[option]}
            </span>
          </div>
        ))}
      </div>

      <div className="filter-row" role="group" aria-label="Filter status checklist">
        <button
          type="button"
          className="filter-btn"
          aria-pressed={statusFilter === 'visited'}
          onClick={() => setStatusFilter('visited')}
        >
          Sudah dikunjungi ({progress.visited})
        </button>
        <button
          type="button"
          className="filter-btn"
          aria-pressed={statusFilter === 'skipped'}
          onClick={() => setStatusFilter('skipped')}
        >
          Tidak ada kegiatan ({progress.skipped})
        </button>
        <button
          type="button"
          className="filter-btn"
          aria-pressed={statusFilter === 'pending'}
          onClick={() => setStatusFilter('pending')}
        >
          Belum ({progress.pending})
        </button>
      </div>

      <div className="filter-row" role="group" aria-label="Filter peserta">
        <button
          type="button"
          className="filter-btn filter-btn--companion"
          aria-pressed={companionFilter === 'all'}
          onClick={() => setCompanionFilter('all')}
        >
          Semua Peserta
        </button>
        {COMPANION_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            className="filter-btn filter-btn--companion"
            aria-pressed={companionFilter === option}
            onClick={() => setCompanionFilter(option)}
          >
            {option}
          </button>
        ))}
      </div>

      {filteredEntries.length === 0 ? (
        <div className="empty-state">
          <p>
            {companionFilter !== 'all'
              ? `Belum ada kegiatan pada filter ini untuk peserta "${companionFilter}".`
              : statusFilter === 'visited'
              ? 'Belum ada pos yang ditandai sudah dikunjungi. Mulai dari tab Jadwal dan tekan Tandai Sudah setiap tiba di lokasi.'
              : statusFilter === 'skipped'
              ? 'Belum ada kegiatan yang ditandai Tidak ada kegiatan.'
              : 'Semua pos aktif sudah berhasil dikumpulkan. Selamat menikmati perjalanan di Jogja.'}
          </p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              if (companionFilter !== 'all') {
                setCompanionFilter('all');
              } else {
                onGoToSchedule();
              }
            }}
          >
            {companionFilter !== 'all' ? 'Tampilkan Semua Peserta' : 'Buka Jadwal'}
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
                  {entry.activity.isCustom && (
                    <span className="category-tag category-tag--custom">Tambahan</span>
                  )}
                  {entry.companions.length > 0 && (
                    <span className="companion-badge">
                      <UsersIcon />
                      <span>{entry.companions.join(', ')}</span>
                    </span>
                  )}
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

                <div className="companion-section">
                  <span className="companion-label">
                    <UsersIcon />
                    <span>Ke sana dengan siapa? (bisa pilih banyak)</span>
                  </span>
                  <div className="companion-pills" role="group" aria-label="Ubah peserta kegiatan, bisa lebih dari satu">
                    {COMPANION_OPTIONS.map((option) => {
                      const isActive = entry.companions.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          className="companion-pill"
                          aria-pressed={isActive}
                          onClick={() => onToggleCompanion(entry.activity.id, option)}
                        >
                          <span className="pill-checkbox" aria-hidden="true">
                            {isActive && <CheckIcon />}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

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
