'use client';

import { useMemo, useState } from 'react';
import { CULINARY_DB, ITINERARY_DAYS, SLOT_IDS, SLOT_META } from '@/lib/trip-data';
import type { CompanionOption, SlotId } from '@/lib/types';
import { CheckIcon, MapPinIcon, SearchIcon } from './Icons';

interface CulinaryDirectoryViewProps {
  culinaryChoices: Record<SlotId, string>;
  activityCompanions: Record<string, CompanionOption[]>;
}

type RouteFilter = 'all' | 'in-route' | 'off-route';

export function CulinaryDirectoryView({
  culinaryChoices,
  activityCompanions,
}: CulinaryDirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<RouteFilter>('all');

  const realPlaces = useMemo(
    () => CULINARY_DB.filter((place) => !place.isSkipOption),
    []
  );

  const slotToActivityId = useMemo(() => {
    const map = new Map<SlotId, string>();
    for (const day of ITINERARY_DAYS) {
      for (const act of day.activities) {
        if (act.slotId) map.set(act.slotId, act.id);
      }
    }
    return map;
  }, []);

  const selectedSlotsByPlace = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const slotId of SLOT_IDS) {
      const chosen = culinaryChoices[slotId];
      const actId = slotToActivityId.get(slotId);
      const comps = actId ? activityCompanions[actId] ?? [] : [];
      const list = map.get(chosen) ?? [];
      list.push(
        `${SLOT_META[slotId].dayShort}, ${SLOT_META[slotId].mealLabel}${
          comps.length > 0 ? ` (${comps.join(', ')})` : ''
        }`
      );
      map.set(chosen, list);
    }
    return map;
  }, [culinaryChoices, activityCompanions, slotToActivityId]);

  const inRouteCount = useMemo(
    () => realPlaces.filter((place) => place.inRoute).length,
    [realPlaces]
  );
  const offRouteCount = realPlaces.length - inRouteCount;

  const filteredPlaces = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return realPlaces.filter((place) => {
      if (filter === 'in-route' && !place.inRoute) return false;
      if (filter === 'off-route' && place.inRoute) return false;
      if (!normalized) return true;
      const haystack = `${place.name} ${place.menu} ${place.area} ${place.notes}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [realPlaces, query, filter]);

  return (
    <section aria-labelledby="directory-heading">
      <h2 id="directory-heading" className="section-heading">
        Daftar Kuliner ({realPlaces.length} tempat)
      </h2>
      <p className="section-intro">
        Semua referensi tempat makan dari database spreadsheet. Tempat yang sedang dipilih
        di jadwal beserta pesertanya ditandai otomatis.
      </p>

      <div className="directory-controls">
        <div className="search-box">
          <label className="field-label-neutral" htmlFor="culinary-search">
            Cari nama tempat, menu, atau area
          </label>
          <div className="search-input-wrap">
            <span className="search-icon">
              <SearchIcon />
            </span>
            <input
              id="culinary-search"
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: gudeg, bakmi, Prambanan"
            />
            {query && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setQuery('')}
              >
                Hapus
              </button>
            )}
          </div>
        </div>

        <div className="filter-row" role="group" aria-label="Filter status rute kuliner">
          <button
            type="button"
            className="filter-btn"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            Semua ({realPlaces.length})
          </button>
          <button
            type="button"
            className="filter-btn"
            aria-pressed={filter === 'in-route'}
            onClick={() => setFilter('in-route')}
          >
            Masuk Rute ({inRouteCount})
          </button>
          <button
            type="button"
            className="filter-btn"
            aria-pressed={filter === 'off-route'}
            onClick={() => setFilter('off-route')}
          >
            Belum Masuk Rute ({offRouteCount})
          </button>
        </div>
      </div>

      {filteredPlaces.length === 0 ? (
        <div className="empty-state">
          <p>
            Tidak ada tempat kuliner yang cocok dengan pencarian &quot;{query}&quot;.
            Coba kata kunci lain atau tampilkan semua daftar.
          </p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
          >
            Tampilkan semua tempat
          </button>
        </div>
      ) : (
        <div className="directory-grid">
          {filteredPlaces.map((place) => {
            const activeSlots = selectedSlotsByPlace.get(place.name) ?? [];
            const isSelected = activeSlots.length > 0;
            const cardClass = isSelected
              ? 'place-card place-card--selected'
              : place.inRoute
              ? 'place-card'
              : 'place-card place-card--offroute';

            return (
              <article key={place.name} className={cardClass}>
                <div className="place-header">
                  <h3 className="place-name">{place.name}</h3>
                  <div className="place-tags">
                    {isSelected && (
                      <span className="selected-tag">
                        <CheckIcon />
                        <span>Dipilih: {activeSlots.join('; ')}</span>
                      </span>
                    )}
                    <span className="category-tag">
                      {place.inRoute ? 'Masuk rute' : 'Belum masuk rute'}
                    </span>
                  </div>
                </div>

                <p className="activity-detail">
                  <strong>Menu:</strong> {place.menu}
                </p>
                <p className="activity-detail">
                  <strong>Area:</strong> {place.area}
                </p>
                <p className="activity-detail">
                  <strong>Jam buka:</strong> {place.hours}
                </p>
                <p className="activity-detail">
                  <strong>Slot:</strong> {place.slotsLabel}
                </p>
                {place.notes && <p className="activity-note">{place.notes}</p>}
                <p className="ticket-notes">Sumber: {place.source}</p>
                {place.mapsUrl && (
                  <a
                    className="maps-link"
                    href={place.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPinIcon />
                    <span>Buka Maps</span>
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
