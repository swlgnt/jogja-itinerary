'use client';

import { useEffect, useState } from 'react';
import {
  ITINERARY_DAYS,
  SLOT_META,
  SLOT_OPTIONS,
  resolveSlotDetails,
} from '@/lib/trip-data';
import type { ActivityItem, DaySchedule, SlotId } from '@/lib/types';
import { MapPinIcon } from './Icons';

const CUSTOM_SENTINEL = '__custom__';

interface ScheduleViewProps {
  culinaryChoices: Record<SlotId, string>;
  onSelectCulinary: (slotId: SlotId, placeName: string) => void;
  saving: boolean;
}

interface CulinarySlotCardProps {
  activity: ActivityItem;
  slotId: SlotId;
  chosenName: string;
  onSelectCulinary: (slotId: SlotId, placeName: string) => void;
  saving: boolean;
}

function CulinarySlotCard({
  activity,
  slotId,
  chosenName,
  onSelectCulinary,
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

  const resolved = resolveSlotDetails(slotId, chosenName);
  const selectId = `culinary-select-${slotId}`;
  const customInputId = `culinary-custom-${slotId}`;
  const slotMeta = SLOT_META[slotId];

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
    <li className="activity-card activity-card--culinary">
      <div className="activity-meta-row">
        <span className="activity-time">{activity.time}</span>
        <span className="category-tag category-tag--culinary">
          {activity.category}
        </span>
      </div>
      <h3 className="activity-title">{activity.title}</h3>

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
  onSelectCulinary,
  saving,
}: ScheduleViewProps) {
  const [selectedDay, setSelectedDay] = useState<string>(ITINERARY_DAYS[0].id);
  const [viewMode, setViewMode] = useState<'detail' | 'ringkas'>('detail');

  useEffect(() => {
    setSelectedDay(getInitialSelectedDay());
  }, []);

  const visibleDays: DaySchedule[] =
    selectedDay === 'all'
      ? ITINERARY_DAYS
      : ITINERARY_DAYS.filter((day) => day.id === selectedDay);

  return (
    <section aria-labelledby="schedule-heading">
      <h2 id="schedule-heading" className="sr-only">
        Jadwal Harian Perjalanan
      </h2>

      <div className="schedule-controls">
        <div className="day-picker" role="group" aria-label="Pilih hari perjalanan">
          {ITINERARY_DAYS.map((day) => (
            <button
              key={day.id}
              type="button"
              className="day-btn"
              aria-pressed={selectedDay === day.id}
              onClick={() => setSelectedDay(day.id)}
            >
              {day.shortLabel}
            </button>
          ))}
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
              ? 'Tampilan lengkap dengan menu, catatan, dan pilihan kuliner.'
              : 'Ringkasan cepat lengkap dengan perkiraan jarak dari titik sebelumnya.'}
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

      {visibleDays.map((day) => (
        <article key={day.id} className="day-section">
          <header className="day-header">
            <div className="day-header-top">
              <h3 className="day-title">{day.fullDateLabel}</h3>
            </div>
            <p className="day-theme">{day.theme}</p>
            <p className="day-stay">{day.stayLabel}</p>
          </header>

          <div className="motif-divider" aria-hidden="true">
            <span className="motif-diamond" />
          </div>

          {viewMode === 'detail' ? (
            <ul className="activity-list">
              {day.activities.map((activity) => {
                if (activity.slotId) {
                  return (
                    <CulinarySlotCard
                      key={activity.id}
                      activity={activity}
                      slotId={activity.slotId}
                      chosenName={culinaryChoices[activity.slotId]}
                      onSelectCulinary={onSelectCulinary}
                      saving={saving}
                    />
                  );
                }

                return (
                  <li key={activity.id} className="activity-card">
                    <div className="activity-meta-row">
                      <span className="activity-time">{activity.time}</span>
                      <span className="category-tag">{activity.category}</span>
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
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="ringkas-list">
              {day.activities.map((activity) => {
                if (activity.slotId) {
                  const chosen = culinaryChoices[activity.slotId];
                  const resolved = resolveSlotDetails(activity.slotId, chosen);
                  return (
                    <li
                      key={activity.id}
                      className="ringkas-item ringkas-item--culinary"
                    >
                      <div className="ringkas-main">
                        <span className="activity-time">{activity.time}</span>
                        <span className="activity-title">
                          {activity.title}: {resolved.placeName}
                        </span>
                        <span className="ringkas-distance">
                          Jarak: {resolved.routeNote}
                        </span>
                      </div>
                      {!resolved.isSkipped && resolved.mapsUrl && (
                        <div className="ringkas-meta">
                          <a
                            className="maps-link"
                            href={resolved.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MapPinIcon />
                            <span>Maps</span>
                          </a>
                        </div>
                      )}
                    </li>
                  );
                }

                return (
                  <li key={activity.id} className="ringkas-item">
                    <div className="ringkas-main">
                      <span className="activity-time">{activity.time}</span>
                      <span className="activity-title">
                        {activity.title}
                        {activity.location ? ` (${activity.location})` : ''}
                      </span>
                      {activity.distanceFromPrevious &&
                        activity.distanceFromPrevious !== '-' && (
                          <span className="ringkas-distance">
                            Jarak: {activity.distanceFromPrevious}
                          </span>
                        )}
                    </div>
                    {activity.mapsUrl && (
                      <div className="ringkas-meta">
                        <a
                          className="maps-link"
                          href={activity.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MapPinIcon />
                          <span>Maps</span>
                        </a>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      ))}
    </section>
  );
}
