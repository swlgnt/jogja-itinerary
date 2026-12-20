# Peta Harta Karun Jogja (20-25 Desember 2026)

Aplikasi web mobile-first bertema pencarian harta karun untuk jadwal harian perjalanan dinas dan liburan keluarga di Yogyakarta (20-25 Desember 2026). Seluruh pilihan kuliner, checklist destinasi beserta waktu aktual, status tidak ada kegiatan, jumlah orang, pilihan naik struktur Candi Borobudur, dan harga tiket yang diubah di web langsung tersimpan di server dan sinkron antar HP keluarga.

## Menjalankan di Komputer / Wi-Fi Lokal

```bash
npm install
npm run build
npx next start -H 0.0.0.0 -p 3000
```

Buka `http://localhost:3000` di komputer, atau buka `http://<IP-lokal-komputer>:3000` dari HP yang terhubung ke jaringan Wi-Fi yang sama.

Dalam mode lokal, semua perubahan otomatis tersimpan ke file `data/trip-state.json` (ditulis secara atomik).

## Deploy ke Vercel (Sinkron Antar HP dari Mana Saja)

1. Push folder proyek ini ke repositori GitHub.
2. Import di Vercel, lalu buka tab **Storage -> Create Database -> Upstash Redis (Free) -> Connect to Project**.
3. Lakukan **Redeploy**. Aplikasi otomatis mendeteksi variabel lingkungan `UPSTASH_REDIS_REST_*` maupun `KV_REST_API_*`.

## 5 Tab Utama

- **Jadwal**: Jalur pos harian 20-25 Desember 2026, mode Detail/Ringkas, 10 pilihan kuliner (bisa diganti atau tulis sendiri), serta checklist **Tandai Sudah** (otomatis mencatat waktu aktual dan bisa diedit) dan **Tidak ada kegiatan**.
- **Rekap**: Papan progres pencarian harta karun keseluruhan dan per hari, daftar lengkap pos yang sudah dikunjungi, dilewati, atau belum, dilengkapi waktu aktual, lokasi, dan tautan Google Maps.
- **Biaya**: Pengaturan jumlah dewasa, jumlah anak, pilihan naik struktur Candi Borobudur, input harga tiket, dan Total Estimasi otomatis.
- **Info**: Detail 3 penginapan dengan tautan Google Maps dan 11 tips penting.
- **Kuliner**: Direktori 37 tempat kuliner dengan pencarian, filter status rute, dan penanda tempat yang sedang dipilih di jadwal.
