'use client';

import { useEffect, useState } from 'react';
import { calculateTicketTotals, formatRupiah } from '@/lib/trip-data';
import type { TicketConfig } from '@/lib/types';

interface TicketsViewProps {
  ticketConfig: TicketConfig;
  onUpdateTicketConfig: (patch: {
    adults?: number;
    children?: number;
    climbBorobudur?: boolean;
    customPrices?: Record<string, { adult?: number | null; child?: number | null }>;
  }) => void;
  saving: boolean;
}

interface PriceInputProps {
  id: string;
  label: string;
  value: number | null;
  onCommit: (next: number | null) => void;
  disabled: boolean;
}

function PriceInput({ id, label, value, onCommit, disabled }: PriceInputProps) {
  const [draft, setDraft] = useState(value === null ? '' : String(value));

  useEffect(() => {
    setDraft(value === null ? '' : String(value));
  }, [value]);

  function commitValue() {
    const cleaned = draft.trim();
    if (cleaned === '') {
      if (value !== null) onCommit(null);
      return;
    }
    const parsed = Number.parseInt(cleaned.replace(/[^\d]/g, ''), 10);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setDraft(value === null ? '' : String(value));
      return;
    }
    if (parsed !== value) {
      onCommit(parsed);
    }
  }

  return (
    <div className="price-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        className="price-input"
        placeholder="Belum diisi"
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitValue}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            (e.target as HTMLInputElement).blur();
          }
        }}
      />
    </div>
  );
}

export function TicketsView({
  ticketConfig,
  onUpdateTicketConfig,
  saving,
}: TicketsViewProps) {
  const { rows, totalPeople, grandTotal } = calculateTicketTotals(ticketConfig);

  function updatePeople(field: 'adults' | 'children', raw: number) {
    const clamped = Math.max(0, Math.min(50, Math.round(raw)));
    if (clamped !== ticketConfig[field]) {
      onUpdateTicketConfig({ [field]: clamped });
    }
  }

  return (
    <section aria-labelledby="tickets-heading">
      <h2 id="tickets-heading" className="section-heading">
        Estimasi Tiket & Biaya
      </h2>
      <p className="section-intro">
        Ubah jumlah orang, pilihan naik struktur Candi Borobudur, atau isi harga tiket
        yang masih kosong. Total dihitung otomatis dan tersimpan untuk semua perangkat.
      </p>

      <div className="ticket-total-card" aria-live="polite">
        <p className="ticket-total-label">Total Estimasi Tiket</p>
        <p className="ticket-total-amount">{formatRupiah(grandTotal)}</p>
        <p className="ticket-total-meta">
          Untuk {totalPeople} orang ({ticketConfig.adults} dewasa, {ticketConfig.children}{' '}
          anak). Mode Borobudur:{' '}
          {ticketConfig.climbBorobudur ? 'Naik struktur candi' : 'Pelataran saja'}.
        </p>
      </div>

      <div className="config-card">
        <div className="stepper-field">
          <label className="field-label-neutral" htmlFor="adults-input">
            Jumlah dewasa (&gt; 10 th)
          </label>
          <div className="stepper-controls">
            <button
              type="button"
              className="stepper-btn"
              aria-label="Kurangi jumlah dewasa"
              disabled={ticketConfig.adults <= 0}
              onClick={() => updatePeople('adults', ticketConfig.adults - 1)}
            >
              -
            </button>
            <input
              id="adults-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={50}
              className="stepper-input"
              value={ticketConfig.adults}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                if (Number.isFinite(parsed)) updatePeople('adults', parsed);
              }}
            />
            <button
              type="button"
              className="stepper-btn"
              aria-label="Tambah jumlah dewasa"
              disabled={ticketConfig.adults >= 50}
              onClick={() => updatePeople('adults', ticketConfig.adults + 1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="stepper-field">
          <label className="field-label-neutral" htmlFor="children-input">
            Jumlah anak (3-10 th)
          </label>
          <div className="stepper-controls">
            <button
              type="button"
              className="stepper-btn"
              aria-label="Kurangi jumlah anak"
              disabled={ticketConfig.children <= 0}
              onClick={() => updatePeople('children', ticketConfig.children - 1)}
            >
              -
            </button>
            <input
              id="children-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={50}
              className="stepper-input"
              value={ticketConfig.children}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                if (Number.isFinite(parsed)) updatePeople('children', parsed);
              }}
            />
            <button
              type="button"
              className="stepper-btn"
              aria-label="Tambah jumlah anak"
              disabled={ticketConfig.children >= 50}
              onClick={() => updatePeople('children', ticketConfig.children + 1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="stepper-field config-card-full">
          <span className="field-label-neutral">Naik struktur Candi Borobudur?</span>
          <div
            className="borobudur-toggle"
            role="group"
            aria-label="Pilihan tiket Candi Borobudur"
          >
            <button
              type="button"
              className="borobudur-btn"
              aria-pressed={ticketConfig.climbBorobudur}
              onClick={() => {
                if (!ticketConfig.climbBorobudur) {
                  onUpdateTicketConfig({ climbBorobudur: true });
                }
              }}
            >
              Ya, naik struktur candi
            </button>
            <button
              type="button"
              className="borobudur-btn"
              aria-pressed={!ticketConfig.climbBorobudur}
              onClick={() => {
                if (ticketConfig.climbBorobudur) {
                  onUpdateTicketConfig({ climbBorobudur: false });
                }
              }}
            >
              Tidak, pelataran saja
            </button>
          </div>
        </div>
      </div>

      <div className="ticket-list">
        {rows.map((row) => (
          <article
            key={row.item.id}
            className={`ticket-row-card${
              row.isExcludedByBorobudurChoice ? ' ticket-row-card--excluded' : ''
            }`}
          >
            <div className="ticket-row-top">
              <div className="ticket-info-col">
                <h3 className="ticket-name">{row.item.name}</h3>
                {row.isExcludedByBorobudurChoice && (
                  <p className="ticket-excluded-label">
                    Tidak dihitung (mengikuti pilihan tiket Borobudur di atas)
                  </p>
                )}
              </div>
              <p className="ticket-subtotal">
                {row.isExcludedByBorobudurChoice || row.subtotal === 0
                  ? '-'
                  : formatRupiah(row.subtotal)}
              </p>
            </div>

            <div className="ticket-price-inputs">
              <PriceInput
                id={`price-adult-${row.item.id}`}
                label="Dewasa (Rp)"
                value={row.adultPrice}
                disabled={saving}
                onCommit={(next) =>
                  onUpdateTicketConfig({
                    customPrices: { [row.item.id]: { adult: next } },
                  })
                }
              />
              <PriceInput
                id={`price-child-${row.item.id}`}
                label="Anak (Rp)"
                value={row.childPrice}
                disabled={saving}
                onCommit={(next) =>
                  onUpdateTicketConfig({
                    customPrices: { [row.item.id]: { child: next } },
                  })
                }
              />
            </div>

            <p className="ticket-notes">{row.item.notes}</p>
          </article>
        ))}
      </div>

      <p className="ticket-disclaimer">
        Tiket Borobudur dihitung salah satu saja (naik candi atau pelataran) sesuai
        pilihan di atas. Belum termasuk bensin, tol, parkir, makan, dan penginapan.
      </p>
    </section>
  );
}
