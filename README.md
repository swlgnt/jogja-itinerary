# Peta Harta Karun Jogja (20-25 Desember 2026)

Aplikasi web mobile-first bertema petualangan pencarian harta karun untuk jadwal harian perjalanan dinas dan liburan keluarga di Yogyakarta (20-25 Desember 2026). Seluruh pilihan kuliner, urutan kartu, kegiatan tambahan, peserta (Ayah, Bunda, Gyan, Semua, Teman), checklist beserta waktu aktual, dan estimasi tiket tersimpan otomatis di server dan sinkron antar HP keluarga.

## Menjalankan di Komputer / Wi-Fi Lokal

```bash
npm install
npm run build
npx next start -H 0.0.0.0 -p 3000
```

Buka `http://localhost:3000` di komputer, atau `http://<IP-lokal-komputer>:3000` dari HP di jaringan Wi-Fi yang sama.

## Deploy ke Vercel (Sinkron Antar HP)

1. Push folder proyek ini ke repositori GitHub.
2. Di Vercel Dashboard, hubungkan **Storage -> Upstash Redis (Free) -> Connect to Project**, lalu **Redeploy**.

## Fitur Utama

- **Jadwal**: Geser urutan kartu ke atas/bawah (tombol panah untuk HP maupun drag-and-drop di desktop), tombol **Tambah Kegiatan** di bagian atas setiap hari (kegiatan tambahan dapat dihapus; jadwal asli terlindungi dan tidak bisa dihapus), pilihan **Ke sana dengan siapa?** (`Ayah`, `Bunda`, `Gyan`, `Semua (Ayah, Bunda, Gyan)`, `Teman`), pilihan kuliner, serta checklist **Tandai Sudah** (dengan waktu aktual) dan **Tidak ada kegiatan**.
- **Rekap**: Papan progres dan peringkat penjelajah, ringkasan per hari, jumlah pos terkumpul per peserta, filter status dan peserta, waktu aktual, lokasi, serta tautan Google Maps.
- **Biaya**: Pengaturan jumlah orang, pilihan naik struktur Candi Borobudur, input harga tiket, dan Total Estimasi otomatis.
- **Info**: Detail 3 penginapan dan 11 tips penting.
- **Kuliner**: Direktori 37 tempat kuliner dengan pencarian, filter rute, dan penanda tempat terpilih beserta pesertanya.
