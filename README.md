# Itinerary Jogja 20-25 Desember 2026

Aplikasi web mobile-first untuk menampilkan jadwal harian perjalanan dinas dan liburan keluarga di Yogyakarta (20-25 Desember 2026). Seluruh pilihan kuliner, jumlah orang, pilihan naik struktur Candi Borobudur, dan harga tiket yang diubah di web langsung tersimpan di server sehingga tidak kembali ke default saat halaman dimuat ulang dan sinkron antar HP keluarga.

## Menjalankan di Komputer / Wi-Fi Lokal

```bash
npm install
npm run build
npx next start -H 0.0.0.0 -p 3000
```

Buka `http://localhost:3000` di komputer, atau buka `http://<IP-lokal-komputer>:3000` dari HP yang terhubung ke jaringan Wi-Fi yang sama.

Dalam mode lokal, semua perubahan otomatis tersimpan ke file `data/trip-state.json` (ditulis secara atomik).

Untuk pengembangan:

```bash
npm run dev
```

## Deploy ke Vercel (Sinkron Antar HP dari Mana Saja)

1. Push folder proyek ini ke repositori Git atau jalankan `vercel` dari dalam folder proyek.
2. Tambahkan integrasi **Upstash Redis** lewat Vercel Marketplace (`vercel install upstash`) agar variabel lingkungan berikut otomatis terpasang:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. Deploy ulang proyek (`vercel --prod`). Begitu kedua variabel lingkungan tersedia, `lib/storage.ts` otomatis beralih dari file lokal ke Upstash Redis tanpa mengubah kode.

## Fitur Utama

- **Jadwal**: 6 hari (20-25 Desember 2026), mode tampilan Detail dan Ringkas (dilengkapi perkiraan jarak dari lokasi sebelumnya), serta 10 dropdown pilihan kuliner yang bisa diganti atau diisi manual (termasuk opsi lewati).
- **Biaya**: Pengaturan jumlah dewasa, jumlah anak, pilihan naik struktur Candi Borobudur, input harga tiket yang belum terisi, subtotal otomatis, dan Total Estimasi.
- **Info**: Detail 3 penginapan dengan tautan Google Maps dan 11 tips penting.
- **Kuliner**: Direktori lengkap 37 tempat kuliner dengan pencarian, filter status rute, dan penanda tempat yang sedang terpilih di jadwal.
- **Tema**: Mendukung Mode Terang (siang hari) dan Mode Gelap (malam hari).
