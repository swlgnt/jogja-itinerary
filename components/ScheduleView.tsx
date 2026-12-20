'use client';

import { useEffect, useState } from 'react';
import {
  ITINERARY_DAYS,
  SLOT_META,
  SLOT_OPTIONS,
  computeTreasureProgress,
  resolveSlotDetails,
} from '@/lib/trip-data';
import type { ActivityCheckRecord, ActivityItem, DaySchedule, SlotId } from '@/lib/types';
import {
  CheckIcon,
  ClockIcon,
  CompassIcon,
  MapPinIcon,
  SlashCircleIcon,
} from './Icons';

const CUSTOM_SENTINEL = '__custom__';

interface ScheduleViewProps {
  culinaryChoices: Record<SlotId, string>;
  activityChecks: Record<string, ActivityCheckRecord>;
  onSelectCulinary: (slotId: SlotId, placeName: string) => void;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  onOpenRecap: () => void;
  saving: boolean;
}

function getCurrentHHMM(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

interface CheckControlsProps {
  activityId: string;
  record?: ActivityCheckRecord;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  saving: boolean;
}

function CheckControls({
  activityId,
  record,
  onUpdateCheck,
  saving,
}: CheckControlsProps) {
  const status = record?.status ?? 'pending';
  const actualTime = record?.actualTime ?? '';
  const timeInputId = `actual-time-${activityId}`;

  function handleToggleVisited() {
    if (status === 'visited') {
      onUpdateCheck(activityId, { status: 'pending', actualTime: '', updatedAt: new Date().toISOString() });
    } else {
      onUpdateCheck(activityId, {
        status: 'visited',
        actualTime: actualTime || getCurrentHHMM(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  function handleToggleSkipped() {
    if (status === 'skipped') {
      onUpdateCheck(activityId, { status: 'pending', actualTime: '', updatedAt: new Date().toISOString() });
    } else {
      onUpdateCheck(activityId, {
        status: 'skipped',
        actualTime: '',
        updatedAt: new Date().toISOString(),
      });
    }
  }

  function handleTimeChange(nextTime: string) {
    onUpdateCheck(activityId, {
      status: 'visited',
      actualTime: nextTime,
      updatedAt: new Date().toISOString(),
    });
  }

  return (
    <div className="check-bar">
      <div className="check-actions">
        <button
          type="button"
          className="check-btn"
          aria-pressed={status === 'visited'}
          disabled={saving}
          onClick={handleToggleVisited}
        >
          <CheckIcon />
          <span>{status === 'visited' ? 'Terkumpul' : 'Tandai Sudah'}</span>
        </button>

        <button
          type="button"
          className="skip-btn"
          aria-pressed={status === 'skipped'}
          disabled={saving}
          onClick={handleToggleSkipped}
        >
          <SlashCircleIcon />
          <span>{status === 'skipped' ? 'Aktifkan lagi' : 'Tidak ada kegiatan'}</span>
        </button>
      </div>

      {status === 'visited' && (
        <div className="actual-time-box">
          <label className="actual-time-label" htmlFor={timeInputId}>
            <ClockIcon />
            <span>Waktu aktual:</span>
          </label>
          <input
            id={timeInputId}
            type="time"
            className="time-input"
            value={actualTime}
            disabled={saving}
            onChange={(e) => handleTimeChange(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

interface CulinarySlotCardProps {
  posNumber: number;
  activity: ActivityItem;
  slotId: SlotId;
  chosenName: string;
  checkRecord?: ActivityCheckRecord;
  onSelectCulinary: (slotId: SlotId, placeName: string) => void;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  saving: boolean;
}

function CulinarySlotCard({
  posNumber,
  activity,
  slotId,
  chosenName,
  checkRecord,
  onSelectCulinary,
  onUpdateCheck,
  saving,
}: CulinarySlotCardProps) {
  const options = SLOT_OPTIONS[slotId];
  const isKnownOption = options.some((opt) => opt.placeName === chosenName);
  const [customMode, setCustomMode] = useState(!isKnownOption);
  const [customText, setCustomText] = useState(isKnownOption ? '' : chosenName);
  const [customError, setCustomError] = useState('');

  useEffect(() => {
    const matchesPreset = options.some((opt) => opt.placeName === chosenName);
    if (matchesPreset) {
      setCustomMode(false);
      setCustomText('');
      setCustomError('');
    } else {
      setCustomMode(true);
      setCustomText(chosenName);
    }
  }, [chosenName, options]);

  const status = checkRecord?.status ?? 'pending';
  const resolved = resolveSlotDetails(slotId, chosenName);
  const selectId = `culinary-select-${slotId}`;
  const customInputId = `culinary-custom-${slotId}`;
  const slotMeta = SLOT_META[slotId];

  const cardClass =
    status === 'visited'
      ? 'activity-card activity-card--visited'
      : status === 'skipped'
      ? 'activity-card activity-card--skipped'
      : 'activity-card activity-card--culinary';

  const nodeClass =
    status === 'visited'
      ? 'pos-node pos-node--visited'
      : status === 'skipped'
      ? 'pos-node pos-node--skipped'
      : 'pos-node';

  function handleSelectChange(nextValue: string) {
    if (nextValue === CUSTOM_SENTINEL) {
      setCustomMode(true);
      setCustomText(isKnownOption ? '' : chosenName);
      setCustomError('');
      return;
    }
    setCustomMode(false);
    setCustomError('');
    onSelectCulinary(slotId, nextValue);
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customText.trim();
    if (!cleaned) {
      setCustomError('Isi nama tempat terlebih dahulu.');
      return;
    }
    setCustomError('');
    onSelectCulinary(slotId, cleaned);
  }

  return (
    <li className="trail-item">
      <span className={nodeClass} aria-hidden="true">
        {status === 'visited' ? <CheckIcon /> : status === 'skipped' ? '-' : posNumber}
      </span>
      <div className={cardClass}>
        <div className="activity-meta-row">
          <span className="activity-time">{activity.time}</span>
          <span className="category-tag category-tag--culinary">
            Pos {posNumber}: {activity.category}
          </span>
          {status === 'visited' && (
            <span className="status-tag status-tag--visited">
              <CheckIcon />
              <span>
                Terkumpul{checkRecord?.actualTime ? ` ${checkRecord.actualTime}` : ''}
              </span>
            </span>
          )}
          {status === 'skipped' && (
            <span className="status-tag status-tag--skipped">Tidak ada kegiatan</span>
          )}
        </div>
        <h4 className="activity-title">{activity.title}</h4>

        <div className="culinary-picker">
          <label className="field-label" htmlFor={selectId}>
            Pilihan kuliner ({options.length} opsi rute + tulis sendiri)
          </label>
          <select
            id={selectId}
            className="native-select"
            value={customMode ? CUSTOM_SENTINEL : chosenName}
            onChange={(e) => handleSelectChange(e.target.value)}
            disabled={saving}
          >
            {options.map((opt) => (
              <option key={opt.placeName} value={opt.placeName}>
                {opt.placeName} ({opt.routeNote})
              </option>
            ))}
            <option value={CUSTOM_SENTINEL}>Tempat lain (tulis sendiri)...</option>
          </select>

          {customMode && (
            <form className="custom-place-form" onSubmit={handleCustomSubmit}>
              <label className="field-label-neutral" htmlFor={customInputId}>
                Nama tempat kuliner lain ({slotMeta.dayShort})
              </label>
              <div className="custom-place-row">
                <input
                  id={customInputId}
                  type="text"
                  className="text-input"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Contoh: Soto Kadipiro"
                  maxLength={120}
                />
                <button type="submit" className="primary-btn" disabled={saving}>
                  Simpan
                </button>
              </div>
              {customError && (
                <p className="activity-detail" style={{ color: 'var(--danger-ink)' }}>
                  {customError}
                </p>
              )}
            </form>
          )}
        </div>

        {resolved.isSkipped ? (
          <p className="activity-detail">
            <strong>Keterangan:</strong> {resolved.routeNote}
          </p>
        ) : (
          <>
            <p className="activity-detail">
              <strong>Alamat:</strong> {resolved.location}
            </p>
            <p className="activity-detail">
              <strong>Rute / Jarak:</strong> {resolved.routeNote}
            </p>
            {resolved.menu && (
              <p className="activity-detail">
                <strong>Menu andalan:</strong> {resolved.menu}
              </p>
            )}
            <p className="activity-detail">
              <strong>Jam buka:</strong> {resolved.hours}
            </p>
            {resolved.notes && <p className="activity-note">{resolved.notes}</p>}
            {resolved.mapsUrl && (
              <a
                className="maps-link"
                href={resolved.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPinIcon />
                <span>Buka Maps</span>
              </a>
            )}
          </>
        )}

        <CheckControls
          activityId={activity.id}
          record={checkRecord}
          onUpdateCheck={onUpdateCheck}
          saving={saving}
        />
      </div>
    </li>
  );
}

function getInitialSelectedDay(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayIso = `${year}-${month}-${day}`;
  const match = ITINERARY_DAYS.find((d) => d.dateIso === todayIso);
  return match ? match.id : ITINERARY_DAYS[0].id;
}

export function ScheduleView({
  culinaryChoices,
  activityChecks,
  onSelectCulinary,
  onUpdateCheck,
  onOpenRecap,
  saving,
}: ScheduleViewProps) {
  const [selectedDay, setSelectedDay] = useState<string>(ITINERARY_DAYS[0].id);
  const [viewMode, setViewMode] = useState<'detail' | 'ringkas'>('detail');

  useEffect(() => {
    setSelectedDay(getInitialSelectedDay());
  }, []);

  const progress = computeTreasureProgress(activityChecks);
  const visibleDays: DaySchedule[] =
    selectedDay === 'all'
      ? ITINERARY_DAYS
      : ITINERARY_DAYS.filter((day) => day.id === selectedDay);

  return (
    <section aria-labelledby="schedule-heading">
      <h2 id="schedule-heading" className="sr-only">
        Jadwal dan Checklist Pencarian Harta Karun
      </h2>

      <div className="treasure-strip">
        <div className="treasure-strip-info">
          <p className="treasure-strip-title">
            Harta Karun Terkumpul: {progress.visited} / {progress.activeTotal} pos ({progress.percent}%)
          </p>
          <p className="treasure-strip-sub">
            {progress.skipped > 0
              ? `${progress.skipped} ditandai tidak ada kegiatan.`
              : 'Centang setiap pos yang sudah dikunjungi bersama keluarga.'}
          </p>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Progres pengumpulan pos harta karun"
            aria-valuemin={0}
            aria-valuemax={progress.activeTotal}
            aria-valuenow={progress.visited}
          >
            <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
        <button type="button" className="strip-recap-btn" onClick={onOpenRecap}>
          Lihat Rekap
        </button>
      </div>

      <div className="schedule-controls">
        <div className="day-picker" role="group" aria-label="Pilih hari perjalanan">
          {ITINERARY_DAYS.map((day) => {
            const dp = progress.byDay[day.id];
            return (
              <button
                key={day.id}
                type="button"
                className="day-btn"
                aria-pressed={selectedDay === day.id}
                onClick={() => setSelectedDay(day.id)}
              >
                <span>{day.shortLabel}</span>
                {dp && dp.visited > 0 && (
                  <span className="tabular">({dp.visited}/{dp.activeTotal})</span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            className="day-btn"
            aria-pressed={selectedDay === 'all'}
            onClick={() => setSelectedDay('all')}
          >
            Semua
          </button>
        </div>

        <div className="view-toggle-row">
          <p className="view-caption">
            {viewMode === 'detail'
              ? 'Jalur lengkap setiap pos, menu, catatan, dan checklist kunjungan.'
              : 'Ringkasan cepat lengkap dengan jarak dan tombol tandai pos.'}
          </p>
          <div className="segmented" role="group" aria-label="Mode tampilan jadwal">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={viewMode === 'detail'}
              onClick={() => setViewMode('detail')}
            >
              Detail
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={viewMode === 'ringkas'}
              onClick={() => setViewMode('ringkas')}
            >
              Ringkas
            </button>
          </div>
        </div>
      </div>

      {visibleDays.map((day) => {
        const dp = progress.byDay[day.id];
        return (
          <article key={day.id} className="day-section">
            <header className="day-header">
              <div className="day-header-top">
                <div className="day-title-row">
                  <CompassIcon />
                  <h3 className="day-title">{day.fullDateLabel}</h3>
                </div>
                {dp && (
                  <span className="day-progress-pill">
                    Pos: {dp.visited}/{dp.activeTotal}
                  </span>
                )}
              </div>
              <p className="day-theme">{day.theme}</p>
              <p className="day-stay">{day.stayLabel}</p>
            </header>

            <div className="motif-divider" aria-hidden="true">
              <span className="motif-diamond" />
            </div>

            {viewMode === 'detail' ? (
              <ul className="activity-list">
                {day.activities.map((activity, idx) => {
                  const posNumber = idx + 1;
                  const checkRecord = activityChecks[activity.id];
                  const status = checkRecord?.status ?? 'pending';

                  if (activity.slotId) {
                    return (
                      <CulinarySlotCard
                        key={activity.id}
                        posNumber={posNumber}
                        activity={activity}
                        slotId={activity.slotId}
                        chosenName={culinaryChoices[activity.slotId]}
                        checkRecord={checkRecord}
                        onSelectCulinary={onSelectCulinary}
                        onUpdateCheck={onUpdateCheck}
                        saving={saving}
                      />
                    );
                  }

                  const cardClass =
                    status === 'visited'
                      ? 'activity-card activity-card--visited'
                      : status === 'skipped'
                      ? 'activity-card activity-card--skipped'
                      : 'activity-card';

                  const nodeClass =
                    status === 'visited'
                      ? 'pos-node pos-node--visited'
                      : status === 'skipped'
                      ? 'pos-node pos-node--skipped'
                      : 'pos-node';

                  return (
                    <li key={activity.id} className="trail-item">
                      <span className={nodeClass} aria-hidden="true">
                        {status === 'visited' ? (
                          <CheckIcon />
                        ) : status === 'skipped' ? (
                          '-'
                        ) : (
                          posNumber
                        )}
                      </span>
                      <div className={cardClass}>
                        <div className="activity-meta-row">
                          <span className="activity-time">{activity.time}</span>
                          <span className="category-tag">
                            Pos {posNumber}: {activity.category}
                          </span>
                          {status === 'visited' && (
                            <span className="status-tag status-tag--visited">
                              <CheckIcon />
                              <span>
                                Terkumpul
                                {checkRecord?.actualTime ? ` ${checkRecord.actualTime}` : ''}
                              </span>
                            </span>
                          )}
                          {status === 'skipped' && (
                            <span className="status-tag status-tag--skipped">
                              Tidak ada kegiatan
                            </span>
                          )}
                        </div>
                        <h4 className="activity-title">{activity.title}</h4>
                        {activity.location && (
                          <p className="activity-detail">
                            <strong>Lokasi:</strong> {activity.location}
                          </p>
                        )}
                        {activity.durationOrRoute && (
                          <p className="activity-detail">
                            <strong>Durasi / Rute:</strong> {activity.durationOrRoute}
                          </p>
                        )}
                        {activity.notes && (
                          <p className="activity-note">{activity.notes}</p>
                        )}
                        {activity.mapsUrl && (
                          <a
                            className="maps-link"
                            href={activity.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MapPinIcon />
                            <span>Buka Maps</span>
                          </a>
                        )}

                        <CheckControls
                          activityId={activity.id}
                          record={checkRecord}
                          onUpdateCheck={onUpdateCheck}
                          saving={saving}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="ringkas-list">
                {day.activities.map((activity, idx) => {
                  const posNumber = idx + 1;
                  const checkRecord = activityChecks[activity.id];
                  const status = checkRecord?.status ?? 'pending';
                  const stateClass =
                    status === 'visited'
                      ? ' ringkas-item--visited'
                      : status === 'skipped'
                      ? ' ringkas-item--skipped'
                      : activity.slotId
                      ? ' ringkas-item--culinary'
                      : '';

                  const titleText = activity.slotId
                    ? `${activity.title}: ${
                        resolveSlotDetails(activity.slotId, culinaryChoices[activity.slotId])
                          .placeName
                      }`
                    : `${activity.title}${activity.location ? ` (${activity.location})` : ''}`;

                  const distanceText = activity.slotId
                    ? resolveSlotDetails(activity.slotId, culinaryChoices[activity.slotId])
                        .routeNote
                    : activity.distanceFromPrevious && activity.distanceFromPrevious !== '-'
                    ? activity.distanceFromPrevious
                    : '';

                  const mapsUrl = activity.slotId
                    ? resolveSlotDetails(activity.slotId, culinaryChoices[activity.slotId])
                        .mapsUrl
                    : activity.mapsUrl ?? '';

                  return (
                    <li key={activity.id} className={`ringkas-item${stateClass}`}>
                      <div className="ringkas-main">
                        <div className="activity-meta-row">
                          <span className="activity-time">{activity.time}</span>
                          <span className="category-tag">Pos {posNumber}</span>
                          {status === 'visited' && (
                            <span className="status-tag status-tag--visited">
                              <CheckIcon />
                              <span>
                                {checkRecord?.actualTime
                                  ? `Aktual ${checkRecord.actualTime}`
                                  : 'Terkumpul'}
                              </span>
                            </span>
                          )}
                          {status === 'skipped' && (
                            <span className="status-tag status-tag--skipped">
                              Tidak ada kegiatan
                            </span>
                          )}
                        </div>
                        <span className="activity-title">{titleText}</span>
                        {distanceText && (
                          <span className="ringkas-distance">Jarak: {distanceText}</span>
                        )}
                      </div>

                      <div className="ringkas-meta">
                        <button
                          type="button"
                          className="check-btn"
                          aria-pressed={status === 'visited'}
                          disabled={saving}
                          onClick={() => {
                            if (status === 'visited') {
                              onUpdateCheck(activity.id, {
                                status: 'pending',
                                actualTime: '',
                                updatedAt: new Date().toISOString(),
                              });
                            } else {
                              onUpdateCheck(activity.id, {
                                status: 'visited',
                                actualTime: getCurrentHHMM(),
                                updatedAt: new Date().toISOString(),
                              });
                            }
                          }}
                        >
                          <CheckIcon />
                          <span>{status === 'visited' ? 'Terkumpul' : 'Sudah'}</span>
                        </button>
                        {mapsUrl && (
                          <a
                            className="maps-link"
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MapPinIcon />
                            <span>Maps</span>
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </article>
        );
      })}
    </section>
  );
}
