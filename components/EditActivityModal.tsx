'use client';

import { useEffect, useRef, useState } from 'react';
import { ACTIVITY_CATEGORIES, buildGoogleMapsSearchUrl } from '@/lib/trip-data';
import type { ActivityCategory, ActivityOverride } from '@/lib/types';
import { CloseIcon, MapPinIcon } from './Icons';

export interface EditModalInitialValues {
  activityId: string;
  isCulinarySlot: boolean;
  title: string;
  time: string;
  category: ActivityCategory;
  location: string;
  durationOrRoute: string;
  notes: string;
  mapsUrl: string;
}

interface EditActivityModalProps {
  initial: EditModalInitialValues;
  onClose: () => void;
  onSave: (activityId: string, override: ActivityOverride) => void;
}

export function EditActivityModal({
  initial,
  onClose,
  onSave,
}: EditActivityModalProps) {
  const [title, setTitle] = useState(initial.title);
  const [time, setTime] = useState(initial.time);
  const [category, setCategory] = useState<ActivityCategory>(initial.category);
  const [location, setLocation] = useState(initial.location);
  const [durationOrRoute, setDurationOrRoute] = useState(initial.durationOrRoute);
  const [notes, setNotes] = useState(initial.notes);
  const [mapsUrl, setMapsUrl] = useState(
    initial.mapsUrl || buildGoogleMapsSearchUrl(initial.location)
  );
  const [autoMaps, setAutoMaps] = useState<boolean>(() => {
    if (!initial.mapsUrl) return true;
    return initial.mapsUrl.startsWith('https://www.google.com/maps/search/?api=1&query=');
  });
  const [mapsDirtyFromLocation, setMapsDirtyFromLocation] = useState(false);
  const [error, setError] = useState('');

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    titleInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleLocationChange(nextLoc: string) {
    setLocation(nextLoc);
    if (autoMaps) {
      setMapsUrl(buildGoogleMapsSearchUrl(nextLoc));
      setMapsDirtyFromLocation(true);
    }
  }

  function handleMapsChange(nextUrl: string) {
    setMapsUrl(nextUrl);
    setAutoMaps(false);
    setMapsDirtyFromLocation(false);
  }

  function handleResetAutoMaps() {
    const generated = buildGoogleMapsSearchUrl(location);
    setMapsUrl(generated);
    setAutoMaps(true);
    setMapsDirtyFromLocation(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedTitle = title.trim();
    const cleanedTime = time.trim();
    if (!cleanedTitle) {
      setError('Nama kegiatan tidak boleh kosong.');
      titleInputRef.current?.focus();
      return;
    }

    const finalMapsUrl =
      autoMaps && mapsDirtyFromLocation
        ? buildGoogleMapsSearchUrl(location)
        : mapsUrl.trim();

    if (finalMapsUrl && !/^https?:\/\//i.test(finalMapsUrl)) {
      setError('Link Google Maps harus diawali https:// atau http://.');
      return;
    }

    onSave(initial.activityId, {
      title: cleanedTitle,
      time: cleanedTime || initial.time,
      category,
      location: location.trim(),
      durationOrRoute: durationOrRoute.trim(),
      notes: notes.trim(),
      mapsUrl: finalMapsUrl,
    });
    onClose();
  }

  const isPreviewUrlValid = /^https?:\/\//i.test(mapsUrl.trim());

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
      >
        <div className="modal-header">
          <h2 id="edit-modal-title" className="modal-title">
            Edit Kegiatan
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Tutup popup edit"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-body">
            {initial.isCulinarySlot && (
              <p className="modal-hint">
                Jika nanti Anda mengganti pilihan restoran di dropdown, alamat dan
                link Maps akan menyesuaikan restoran baru, sementara jam dan judul
                yang sudah diedit tetap tersimpan.
              </p>
            )}

            <div className="form-field">
              <label className="field-label-neutral" htmlFor="edit-title">
                Nama kegiatan / tujuan
              </label>
              <input
                ref={titleInputRef}
                id="edit-title"
                type="text"
                className="text-input"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                maxLength={140}
              />
            </div>

            <div className="add-form-grid">
              <div className="form-field">
                <label className="field-label-neutral" htmlFor="edit-time">
                  Jam rencana
                </label>
                <input
                  id="edit-time"
                  type="text"
                  className="text-input"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="Contoh: 17:45-19:30"
                  maxLength={40}
                />
              </div>

              <div className="form-field">
                <label className="field-label-neutral" htmlFor="edit-category">
                  Kategori
                </label>
                <select
                  id="edit-category"
                  className="native-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                >
                  {ACTIVITY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="field-label-neutral" htmlFor="edit-location">
                Lokasi / alamat
              </label>
              <input
                id="edit-location"
                type="text"
                className="text-input"
                value={location}
                onChange={(e) => handleLocationChange(e.target.value)}
                placeholder="Contoh: Candi Prambanan, Sleman"
                maxLength={160}
              />
            </div>

            <div className="form-field">
              <label className="field-label-neutral" htmlFor="edit-duration">
                Durasi / rute (opsional)
              </label>
              <input
                id="edit-duration"
                type="text"
                className="text-input"
                value={durationOrRoute}
                onChange={(e) => setDurationOrRoute(e.target.value)}
                placeholder="Contoh: ± 1,5 jam"
                maxLength={160}
              />
            </div>

            <div className="form-field">
              <div className="maps-label-row">
                <label className="field-label-neutral" htmlFor="edit-maps-url">
                  Link Google Maps {autoMaps ? '(otomatis dari lokasi)' : '(manual)'}
                </label>
                {!autoMaps && location.trim() && (
                  <button
                    type="button"
                    className="inline-text-btn"
                    onClick={handleResetAutoMaps}
                  >
                    Buat otomatis dari lokasi
                  </button>
                )}
              </div>
              <input
                id="edit-maps-url"
                type="url"
                className="text-input"
                value={mapsUrl}
                onChange={(e) => handleMapsChange(e.target.value)}
                placeholder="https://www.google.com/maps/search/..."
                maxLength={400}
              />
              {isPreviewUrlValid && (
                <a
                  className="maps-link"
                  href={mapsUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPinIcon />
                  <span>Cek di Google Maps</span>
                </a>
              )}
            </div>

            <div className="form-field">
              <label className="field-label-neutral" htmlFor="edit-notes">
                Catatan & tips (opsional)
              </label>
              <textarea
                id="edit-notes"
                rows={3}
                className="textarea-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Bawa jaket tipis dan payung"
                maxLength={500}
              />
            </div>

            {error && (
              <p className="activity-detail" style={{ color: 'var(--danger-ink)', fontWeight: 600 }}>
                {error}
              </p>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="primary-btn">
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
