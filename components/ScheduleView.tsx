'use client';

import { useEffect, useState } from 'react';
import {
  ACTIVITY_CATEGORIES,
  COMPANION_OPTIONS,
  ITINERARY_DAYS,
  SLOT_META,
  SLOT_OPTIONS,
  computeTreasureProgress,
  getOrderedDayActivities,
  resolveSlotDetails,
} from '@/lib/trip-data';
import type {
  ActivityCategory,
  ActivityCheckRecord,
  ActivityItem,
  ActivityOverride,
  CompanionOption,
  CustomActivityItem,
  DaySchedule,
  SlotId,
} from '@/lib/types';
import {
  EditActivityModal,
  type EditModalInitialValues,
} from './EditActivityModal';
import {
  AdventureLandscapeSvg,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ClockIcon,
  CompassIcon,
  GripIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  SlashCircleIcon,
  TrashIcon,
  UsersIcon,
} from './Icons';

const CUSTOM_SENTINEL = '__custom__';

interface NewActivityPayload {
  dayId: string;
  title: string;
  time: string;
  location: string;
  category: ActivityCategory;
  notes: string;
  companions: CompanionOption[];
}

interface ScheduleViewProps {
  culinaryChoices: Record<SlotId, string>;
  activityChecks: Record<string, ActivityCheckRecord>;
  customActivities: CustomActivityItem[];
  dayOrders: Record<string, string[]>;
  activityCompanions: Record<string, CompanionOption[]>;
  activityOverrides: Record<string, ActivityOverride>;
  onSelectCulinary: (slotId: SlotId, placeName: string) => void;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  onToggleCompanion: (activityId: string, option: CompanionOption) => void;
  onSaveOverride: (activityId: string, override: ActivityOverride) => void;
  onReorderDay: (dayId: string, nextOrder: string[]) => void;
  onAddCustomActivity: (payload: NewActivityPayload) => void;
  onDeleteCustomActivity: (activityId: string) => void;
  onOpenRecap: () => void;
  saving: boolean;
}

function getCurrentHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function toggleCompanionList(
  current: CompanionOption[],
  option: CompanionOption
): CompanionOption[] {
  const nextSet = new Set<CompanionOption>(current);
  if (nextSet.has(option)) {
    nextSet.delete(option);
  } else {
    nextSet.add(option);
  }
  return COMPANION_OPTIONS.filter((opt) => nextSet.has(opt));
}

interface CompanionSelectorProps {
  activityId: string;
  value?: CompanionOption[];
  onToggle: (activityId: string, option: CompanionOption) => void;
}

function CompanionSelector({
  activityId,
  value = [],
  onToggle,
}: CompanionSelectorProps) {
  return (
    <div className="companion-section">
      <span className="companion-label">
        <UsersIcon />
        <span>Ke sana dengan siapa? (bisa pilih banyak)</span>
      </span>
      <div className="companion-pills" role="group" aria-label="Pilih peserta kegiatan, bisa lebih dari satu">
        {COMPANION_OPTIONS.map((option) => {
          const isActive = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              className="companion-pill"
              aria-pressed={isActive}
              onClick={() => onToggle(activityId, option)}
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
  );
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

  return (
    <div className="check-bar">
      <div className="check-actions">
        <button
          type="button"
          className="check-btn"
          aria-pressed={status === 'visited'}
          disabled={saving}
          onClick={() => {
            if (status === 'visited') {
              onUpdateCheck(activityId, {
                status: 'pending',
                actualTime: '',
                updatedAt: new Date().toISOString(),
              });
            } else {
              onUpdateCheck(activityId, {
                status: 'visited',
                actualTime: actualTime || getCurrentHHMM(),
                updatedAt: new Date().toISOString(),
              });
            }
          }}
        >
          <CheckIcon />
          <span>{status === 'visited' ? 'Terkumpul' : 'Tandai Sudah'}</span>
        </button>

        <button
          type="button"
          className="skip-btn"
          aria-pressed={status === 'skipped'}
          disabled={saving}
          onClick={() => {
            if (status === 'skipped') {
              onUpdateCheck(activityId, {
                status: 'pending',
                actualTime: '',
                updatedAt: new Date().toISOString(),
              });
            } else {
              onUpdateCheck(activityId, {
                status: 'skipped',
                actualTime: '',
                updatedAt: new Date().toISOString(),
              });
            }
          }}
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
            onChange={(e) =>
              onUpdateCheck(activityId, {
                status: 'visited',
                actualTime: e.target.value,
                updatedAt: new Date().toISOString(),
              })
            }
          />
        </div>
      )}
    </div>
  );
}

interface CardMoveToolbarProps {
  activityTitle: string;
  isFirst: boolean;
  isLast: boolean;
  isCustom?: boolean;
  onEdit: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRequestDelete?: () => void;
  disabled: boolean;
}

function CardMoveToolbar({
  activityTitle,
  isFirst,
  isLast,
  isCustom,
  onEdit,
  onMoveUp,
  onMoveDown,
  onRequestDelete,
  disabled,
}: CardMoveToolbarProps) {
  return (
    <div className="card-move-controls">
      <span className="drag-hint" title="Geser kartu untuk mengatur urutan" aria-hidden="true">
        <GripIcon />
      </span>
      <button
        type="button"
        className="edit-btn"
        aria-label={`Edit kegiatan ${activityTitle}`}
        onClick={onEdit}
      >
        <PencilIcon />
        <span>Edit</span>
      </button>
      <button
        type="button"
        className="move-btn"
        disabled={disabled || isFirst}
        aria-label={`Geser ${activityTitle} ke atas`}
        onClick={onMoveUp}
      >
        <ArrowUpIcon />
      </button>
      <button
        type="button"
        className="move-btn"
        disabled={disabled || isLast}
        aria-label={`Geser ${activityTitle} ke bawah`}
        onClick={onMoveDown}
      >
        <ArrowDownIcon />
      </button>
      {isCustom && onRequestDelete && (
        <button
          type="button"
          className="delete-btn"
          disabled={disabled}
          aria-label={`Hapus kegiatan ${activityTitle}`}
          onClick={onRequestDelete}
        >
          <TrashIcon />
          <span>Hapus</span>
        </button>
      )}
    </div>
  );
}

interface AddDayActivityProps {
  dayId: string;
  dayLabel: string;
  onAdd: (payload: NewActivityPayload) => void;
  saving: boolean;
}

function AddDayActivity({ dayId, dayLabel, onAdd, saving }: AddDayActivityProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Wisata');
  const [notes, setNotes] = useState('');
  const [companions, setCompanions] = useState<CompanionOption[]>([]);
  const [error, setError] = useState('');

  function resetForm() {
    setTitle('');
    setTime('');
    setLocation('');
    setCategory('Wisata');
    setNotes('');
    setCompanions([]);
    setError('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) {
      setError('Nama kegiatan wajib diisi.');
      return;
    }
    onAdd({
      dayId,
      title: cleanedTitle,
      time: time.trim() || 'Fleksibel',
      location: location.trim(),
      category,
      notes: notes.trim(),
      companions,
    });
    resetForm();
    setOpen(false);
  }

  if (!open) {
    return (
      <div className="add-card-zone">
        <button
          type="button"
          className="add-card-trigger"
          onClick={() => setOpen(true)}
        >
          <PlusIcon />
          <span>Tambah Kegiatan di {dayLabel}</span>
        </button>
      </div>
    );
  }

  const titleId = `add-title-${dayId}`;
  const timeId = `add-time-${dayId}`;
  const locId = `add-loc-${dayId}`;
  const catId = `add-cat-${dayId}`;
  const noteId = `add-note-${dayId}`;

  return (
    <div className="add-card-zone">
      <form className="add-card-form" onSubmit={handleSubmit}>
        <h4 className="add-form-title">Tambah Kegiatan Baru ({dayLabel})</h4>

        <div className="add-form-grid">
          <div className="form-field add-form-full">
            <label className="field-label-neutral" htmlFor={titleId}>
              Nama kegiatan / destinasi
            </label>
            <input
              id={titleId}
              type="text"
              className="text-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Contoh: Foto di Tugu Jogja"
              maxLength={140}
            />
            {error && (
              <p className="activity-detail" style={{ color: 'var(--danger-ink)' }}>
                {error}
              </p>
            )}
          </div>

          <div className="form-field">
            <label className="field-label-neutral" htmlFor={timeId}>
              Jam rencana (opsional)
            </label>
            <input
              id={timeId}
              type="text"
              className="text-input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Contoh: 16:00-17:00"
              maxLength={40}
            />
          </div>

          <div className="form-field">
            <label className="field-label-neutral" htmlFor={catId}>
              Kategori
            </label>
            <select
              id={catId}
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

          <div className="form-field add-form-full">
            <label className="field-label-neutral" htmlFor={locId}>
              Lokasi (opsional, untuk link Google Maps)
            </label>
            <input
              id={locId}
              type="text"
              className="text-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Tugu Yogyakarta"
              maxLength={160}
            />
          </div>

          <div className="form-field add-form-full">
            <span className="field-label-neutral">Ke sana dengan siapa? (bisa pilih banyak)</span>
            <div className="companion-pills" role="group" aria-label="Pilih peserta kegiatan baru">
              {COMPANION_OPTIONS.map((option) => {
                const isActive = companions.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    className="companion-pill"
                    aria-pressed={isActive}
                    onClick={() =>
                      setCompanions((prev) => toggleCompanionList(prev, option))
                    }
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

          <div className="form-field add-form-full">
            <label className="field-label-neutral" htmlFor={noteId}>
              Catatan (opsional)
            </label>
            <input
              id={noteId}
              type="text"
              className="text-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Bawa kamera & jaket"
              maxLength={320}
            />
          </div>
        </div>

        <div className="add-form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              resetForm();
              setOpen(false);
            }}
          >
            Batal
          </button>
          <button type="submit" className="primary-btn" disabled={saving}>
            <PlusIcon />
            <span>Simpan Kegiatan</span>
          </button>
        </div>
      </form>
    </div>
  );
}

interface CulinarySlotCardProps {
  posNumber: number;
  isFirst: boolean;
  isLast: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  activity: ActivityItem;
  slotId: SlotId;
  chosenName: string;
  checkRecord?: ActivityCheckRecord;
  override?: ActivityOverride;
  companions?: CompanionOption[];
  onSelectCulinary: (slotId: SlotId, placeName: string) => void;
  onUpdateCheck: (activityId: string, record: ActivityCheckRecord) => void;
  onToggleCompanion: (activityId: string, option: CompanionOption) => void;
  onEdit: (initial: EditModalInitialValues) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
  onDragEnd: () => void;
  saving: boolean;
}

function CulinarySlotCard({
  posNumber,
  isFirst,
  isLast,
  isDragging,
  isDragOver,
  activity,
  slotId,
  chosenName,
  checkRecord,
  override,
  companions = [],
  onSelectCulinary,
  onUpdateCheck,
  onToggleCompanion,
  onEdit,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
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
  const displayLocation =
    override?.location !== undefined && override.location !== ''
      ? override.location
      : resolved.location;
  const displayRoute =
    override?.durationOrRoute !== undefined && override.durationOrRoute !== ''
      ? override.durationOrRoute
      : resolved.routeNote;
  const displayNotes =
    override?.notes !== undefined && override.notes !== ''
      ? override.notes
      : resolved.notes;
  const displayMapsUrl =
    override?.mapsUrl !== undefined ? override.mapsUrl : resolved.mapsUrl;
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

  const itemClass = `trail-item${isDragging ? ' trail-item--dragging' : ''}${
    isDragOver ? ' trail-item--drag-over' : ''
  }`;

  return (
    <li
      className={itemClass}
      draggable={!saving}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
    >
      <span className={nodeClass} aria-hidden="true">
        {status === 'visited' ? <CheckIcon /> : status === 'skipped' ? '-' : posNumber}
      </span>
      <div className={cardClass}>
        <div className="card-toolbar">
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

          <CardMoveToolbar
            activityTitle={activity.title}
            isFirst={isFirst}
            isLast={isLast}
            onEdit={() =>
              onEdit({
                activityId: activity.id,
                isCulinarySlot: true,
                title: activity.title,
                time: activity.time,
                category: activity.category,
                location:
                  override?.location !== undefined
                    ? override.location
                    : resolved.isSkipped
                    ? ''
                    : resolved.location,
                durationOrRoute:
                  override?.durationOrRoute !== undefined
                    ? override.durationOrRoute
                    : resolved.routeNote,
                notes: override?.notes !== undefined ? override.notes : resolved.notes,
                mapsUrl:
                  override?.mapsUrl !== undefined ? override.mapsUrl : resolved.mapsUrl,
              })
            }
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            disabled={saving}
          />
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
            onChange={(e) => {
              const val = e.target.value;
              if (val === CUSTOM_SENTINEL) {
                setCustomMode(true);
                setCustomText(isKnownOption ? '' : chosenName);
                setCustomError('');
              } else {
                setCustomMode(false);
                setCustomError('');
                onSelectCulinary(slotId, val);
              }
            }}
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
            <form
              className="custom-place-form"
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = customText.trim();
                if (!cleaned) {
                  setCustomError('Isi nama tempat terlebih dahulu.');
                  return;
                }
                setCustomError('');
                onSelectCulinary(slotId, cleaned);
              }}
            >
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

        {resolved.isSkipped && !override?.location ? (
          <p className="activity-detail">
            <strong>Keterangan:</strong> {resolved.routeNote}
          </p>
        ) : (
          <>
            <p className="activity-detail">
              <strong>Alamat:</strong> {displayLocation}
            </p>
            <p className="activity-detail">
              <strong>Rute / Jarak:</strong> {displayRoute}
            </p>
            {resolved.menu && !resolved.isSkipped && (
              <p className="activity-detail">
                <strong>Menu andalan:</strong> {resolved.menu}
              </p>
            )}
            {!resolved.isSkipped && (
              <p className="activity-detail">
                <strong>Jam buka:</strong> {resolved.hours}
              </p>
            )}
            {displayNotes && <p className="activity-note">{displayNotes}</p>}
            {displayMapsUrl && (
              <a
                className="maps-link"
                href={displayMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPinIcon />
                <span>Buka Maps</span>
              </a>
            )}
          </>
        )}

        <CompanionSelector
          activityId={activity.id}
          value={companions}
          onToggle={onToggleCompanion}
        />

        <CheckControls
          activityId={activity.id}
          record={checkRecord}
          onUpdateCheck={onUpdateCheck}
          saving={false}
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

function swapIds(ids: string[], fromIdx: number, toIdx: number): string[] {
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= ids.length || toIdx >= ids.length) {
    return ids;
  }
  const copy = [...ids];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy;
}

export function ScheduleView({
  culinaryChoices,
  activityChecks,
  customActivities,
  dayOrders,
  activityCompanions,
  activityOverrides,
  onSelectCulinary,
  onUpdateCheck,
  onToggleCompanion,
  onSaveOverride,
  onReorderDay,
  onAddCustomActivity,
  onDeleteCustomActivity,
  onOpenRecap,
  saving,
}: ScheduleViewProps) {
  const [selectedDay, setSelectedDay] = useState<string>(ITINERARY_DAYS[0].id);
  const [viewMode, setViewMode] = useState<'detail' | 'ringkas'>('detail');
  const [dragState, setDragState] = useState<{ dayId: string; fromId: string } | null>(
    null
  );
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] =
    useState<EditModalInitialValues | null>(null);

  useEffect(() => {
    setSelectedDay(getInitialSelectedDay());
  }, []);

  const progress = computeTreasureProgress(
    activityChecks,
    customActivities,
    activityCompanions
  );

  const visibleDays: DaySchedule[] =
    selectedDay === 'all'
      ? ITINERARY_DAYS
      : ITINERARY_DAYS.filter((day) => day.id === selectedDay);

  return (
    <section aria-labelledby="schedule-heading">
      <h2 id="schedule-heading" className="sr-only">
        Jadwal dan Checklist Pencarian Harta Karun
      </h2>

      <div className="quest-hero">
        <AdventureLandscapeSvg className="quest-hero-art" />
        <div className="quest-hero-body">
          <span className="quest-rank-pill">Peringkat: {progress.questRank}</span>
          <p className="quest-hero-title">
            {progress.visited} / {progress.activeTotal} Pos Terkumpul ({progress.percent}%)
          </p>
          <p className="quest-hero-sub">
            {progress.skipped > 0
              ? `${progress.skipped} kegiatan ditandai tidak ada. Geser kartu untuk atur urutan.`
              : 'Geser urutan kartu, tambah kegiatan baru di atas tiap hari, dan catat peserta.'}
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
        <button type="button" className="quest-hero-cta" onClick={onOpenRecap}>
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
              ? 'Jalur lengkap setiap pos, tombol geser atas/bawah, peserta, dan checklist.'
              : 'Ringkasan cepat lengkap dengan jarak, peserta, dan tanda selesai.'}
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
        const orderedActivities = getOrderedDayActivities(
          day.id,
          customActivities,
          dayOrders,
          activityOverrides
        );
        const orderedIds = orderedActivities.map((a) => a.id);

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

            <AddDayActivity
              dayId={day.id}
              dayLabel={day.shortLabel}
              onAdd={onAddCustomActivity}
              saving={saving}
            />

            <div className="motif-divider" aria-hidden="true">
              <span className="motif-diamond" />
            </div>

            {viewMode === 'detail' ? (
              <ul className="activity-list">
                {orderedActivities.map((activity, idx) => {
                  const posNumber = idx + 1;
                  const isFirst = idx === 0;
                  const isLast = idx === orderedActivities.length - 1;
                  const checkRecord = activityChecks[activity.id];
                  const companions = activityCompanions[activity.id] ?? [];
                  const isDragging =
                    dragState?.dayId === day.id && dragState.fromId === activity.id;
                  const isDragOver =
                    dragState?.dayId === day.id &&
                    dragState.fromId !== activity.id &&
                    dragOverId === activity.id;

                  const moveUp = () =>
                    onReorderDay(day.id, swapIds(orderedIds, idx, idx - 1));
                  const moveDown = () =>
                    onReorderDay(day.id, swapIds(orderedIds, idx, idx + 1));

                  const handleDragStart = () =>
                    setDragState({ dayId: day.id, fromId: activity.id });
                  const handleDragOver = (e: React.DragEvent) => {
                    if (dragState?.dayId === day.id && dragState.fromId !== activity.id) {
                      e.preventDefault();
                      setDragOverId(activity.id);
                    }
                  };
                  const handleDrop = () => {
                    if (dragState?.dayId === day.id && dragState.fromId !== activity.id) {
                      const fromIdx = orderedIds.indexOf(dragState.fromId);
                      onReorderDay(day.id, swapIds(orderedIds, fromIdx, idx));
                    }
                    setDragState(null);
                    setDragOverId(null);
                  };
                  const handleDragEnd = () => {
                    setDragState(null);
                    setDragOverId(null);
                  };

                  if (activity.slotId) {
                    return (
                      <CulinarySlotCard
                        key={activity.id}
                        posNumber={posNumber}
                        isFirst={isFirst}
                        isLast={isLast}
                        isDragging={isDragging}
                        isDragOver={isDragOver}
                        activity={activity}
                        slotId={activity.slotId}
                        chosenName={culinaryChoices[activity.slotId]}
                        checkRecord={checkRecord}
                        override={activityOverrides[activity.id]}
                        companions={companions}
                        onSelectCulinary={onSelectCulinary}
                        onUpdateCheck={onUpdateCheck}
                        onToggleCompanion={onToggleCompanion}
                        onEdit={setEditingActivity}
                        onMoveUp={moveUp}
                        onMoveDown={moveDown}
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onDragEnd={handleDragEnd}
                        saving={saving}
                      />
                    );
                  }

                  const status = checkRecord?.status ?? 'pending';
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

                  const itemClass = `trail-item${isDragging ? ' trail-item--dragging' : ''}${
                    isDragOver ? ' trail-item--drag-over' : ''
                  }`;

                  return (
                    <li
                      key={activity.id}
                      className={itemClass}
                      draggable={!saving}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onDragEnd={handleDragEnd}
                    >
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
                        <div className="card-toolbar">
                          <div className="activity-meta-row">
                            <span className="activity-time">{activity.time}</span>
                            <span className="category-tag">
                              Pos {posNumber}: {activity.category}
                            </span>
                            {activity.isCustom && (
                              <span className="category-tag category-tag--custom">
                                Tambahan
                              </span>
                            )}
                            {status === 'visited' && (
                              <span className="status-tag status-tag--visited">
                                <CheckIcon />
                                <span>
                                  Terkumpul
                                  {checkRecord?.actualTime
                                    ? ` ${checkRecord.actualTime}`
                                    : ''}
                                </span>
                              </span>
                            )}
                            {status === 'skipped' && (
                              <span className="status-tag status-tag--skipped">
                                Tidak ada kegiatan
                              </span>
                            )}
                          </div>

                          <CardMoveToolbar
                            activityTitle={activity.title}
                            isFirst={isFirst}
                            isLast={isLast}
                            isCustom={activity.isCustom}
                            onEdit={() =>
                              setEditingActivity({
                                activityId: activity.id,
                                isCulinarySlot: false,
                                title: activity.title,
                                time: activity.time,
                                category: activity.category,
                                location: activity.location ?? '',
                                durationOrRoute: activity.durationOrRoute ?? '',
                                notes: activity.notes ?? '',
                                mapsUrl: activity.mapsUrl ?? '',
                              })
                            }
                            onMoveUp={moveUp}
                            onMoveDown={moveDown}
                            onRequestDelete={
                              activity.isCustom
                                ? () => setPendingDeleteId(activity.id)
                                : undefined
                            }
                            disabled={saving}
                          />
                        </div>

                        {activity.isCustom && pendingDeleteId === activity.id && (
                          <div className="delete-confirm-inline">
                            <span>Hapus kegiatan tambahan ini?</span>
                            <button
                              type="button"
                              className="danger-solid-btn"
                              disabled={saving}
                              onClick={() => {
                                onDeleteCustomActivity(activity.id);
                                setPendingDeleteId(null);
                              }}
                            >
                              Ya, hapus
                            </button>
                            <button
                              type="button"
                              className="cancel-inline-btn"
                              onClick={() => setPendingDeleteId(null)}
                            >
                              Batal
                            </button>
                          </div>
                        )}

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

                        <CompanionSelector
                          activityId={activity.id}
                          value={companions}
                          onToggle={onToggleCompanion}
                        />

                        <CheckControls
                          activityId={activity.id}
                          record={checkRecord}
                          onUpdateCheck={onUpdateCheck}
                          saving={false}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="ringkas-list">
                {orderedActivities.map((activity, idx) => {
                  const posNumber = idx + 1;
                  const isFirst = idx === 0;
                  const isLast = idx === orderedActivities.length - 1;
                  const checkRecord = activityChecks[activity.id];
                  const companions = activityCompanions[activity.id] ?? [];
                  const status = checkRecord?.status ?? 'pending';
                  const stateClass =
                    status === 'visited'
                      ? ' ringkas-item--visited'
                      : status === 'skipped'
                      ? ' ringkas-item--skipped'
                      : activity.slotId
                      ? ' ringkas-item--culinary'
                      : '';

                  const hasDistinctLocation =
                    Boolean(activity.location) &&
                    !activity.title
                      .toLowerCase()
                      .includes(activity.location!.trim().toLowerCase());

                  const titleText = activity.slotId
                    ? `${activity.title}: ${
                        resolveSlotDetails(
                          activity.slotId,
                          culinaryChoices[activity.slotId]
                        ).placeName
                      }`
                    : `${activity.title}${hasDistinctLocation ? ` (${activity.location})` : ''}`;

                  const distanceText = activity.slotId
                    ? resolveSlotDetails(
                        activity.slotId,
                        culinaryChoices[activity.slotId]
                      ).routeNote
                    : activity.distanceFromPrevious && activity.distanceFromPrevious !== '-'
                    ? activity.distanceFromPrevious
                    : '';

                  const mapsUrl = activity.slotId
                    ? resolveSlotDetails(
                        activity.slotId,
                        culinaryChoices[activity.slotId]
                      ).mapsUrl
                    : activity.mapsUrl ?? '';

                  return (
                    <li key={activity.id} className={`ringkas-item${stateClass}`}>
                      <div className="ringkas-main">
                        <div className="activity-meta-row">
                          <span className="activity-time">{activity.time}</span>
                          <span className="category-tag">Pos {posNumber}</span>
                          {activity.isCustom && (
                            <span className="category-tag category-tag--custom">
                              Tambahan
                            </span>
                          )}
                          {companions.length > 0 && (
                            <span className="companion-badge">
                              {companions.join(', ')}
                            </span>
                          )}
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
                          className="edit-btn"
                          aria-label={`Edit kegiatan ${activity.title}`}
                          onClick={() => {
                            const ov = activityOverrides[activity.id];
                            if (activity.slotId) {
                              const resolved = resolveSlotDetails(
                                activity.slotId,
                                culinaryChoices[activity.slotId]
                              );
                              setEditingActivity({
                                activityId: activity.id,
                                isCulinarySlot: true,
                                title: activity.title,
                                time: activity.time,
                                category: activity.category,
                                location:
                                  ov?.location !== undefined
                                    ? ov.location
                                    : resolved.isSkipped
                                    ? ''
                                    : resolved.location,
                                durationOrRoute:
                                  ov?.durationOrRoute !== undefined
                                    ? ov.durationOrRoute
                                    : resolved.routeNote,
                                notes: ov?.notes !== undefined ? ov.notes : resolved.notes,
                                mapsUrl:
                                  ov?.mapsUrl !== undefined ? ov.mapsUrl : resolved.mapsUrl,
                              });
                            } else {
                              setEditingActivity({
                                activityId: activity.id,
                                isCulinarySlot: false,
                                title: activity.title,
                                time: activity.time,
                                category: activity.category,
                                location: activity.location ?? '',
                                durationOrRoute: activity.durationOrRoute ?? '',
                                notes: activity.notes ?? '',
                                mapsUrl: activity.mapsUrl ?? '',
                              });
                            }
                          }}
                        >
                          <PencilIcon />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="move-btn"
                          disabled={saving || isFirst}
                          aria-label={`Geser ${activity.title} ke atas`}
                          onClick={() =>
                            onReorderDay(day.id, swapIds(orderedIds, idx, idx - 1))
                          }
                        >
                          <ArrowUpIcon />
                        </button>
                        <button
                          type="button"
                          className="move-btn"
                          disabled={saving || isLast}
                          aria-label={`Geser ${activity.title} ke bawah`}
                          onClick={() =>
                            onReorderDay(day.id, swapIds(orderedIds, idx, idx + 1))
                          }
                        >
                          <ArrowDownIcon />
                        </button>
                        <button
                          type="button"
                          className="check-btn"
                          aria-pressed={status === 'visited'}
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

      {editingActivity && (
        <EditActivityModal
          initial={editingActivity}
          onClose={() => setEditingActivity(null)}
          onSave={onSaveOverride}
        />
      )}
    </section>
  );
}
