# Workshop Worklog

Aplikasi proyek akhir Praktikum Mobile Computing untuk mencatat durasi kerja dan jumlah produk yang diproses oleh pekerja workshop. Data sesi dikumpulkan pada rentang waktu yang sama untuk membandingkan produktivitas pekerja dan membentuk master estimasi produksi produk serupa.

## Fitur inti

1. Firebase Authentication: daftar, login, logout, lupa password, dan sesi persisten.
2. START / STOP pekerjaan dengan pemulihan sesi aktif jika aplikasi ditutup.
3. Riwayat lokal SQLite, pencarian, koreksi jumlah hasil, hapus, dan sinkronisasi ulang.
4. Perbandingan pekerja pada periode yang sama berdasarkan unit/jam.
5. Master waktu produksi per produk berdasarkan riwayat cloud.

## Teknologi

- React Native + Expo SDK 58 + Expo Router + TypeScript
- Redux Toolkit + React Redux
- AsyncStorage untuk preferensi pekerja dan sesi aktif
- Expo SQLite untuk riwayat lokal/offline
- Firebase Authentication
- Cloud Firestore untuk sinkronisasi dan analitik lintas pekerja

## Menjalankan di VS Code + Expo Go

Persyaratan: Node.js 22.13+ dan Expo Go yang kompatibel dengan SDK 58.

```bash
npm install

```

Sebelum menjalankan Expo, buat `.env.local` dari `.env.example` (`Copy-Item .env.example .env.local` di PowerShell). Isi konfigurasi Firebase dari Firebase Console > Project settings > Your apps > Web app.

Jalankan `npx expo start -c`, lalu buka QR code menggunakan Expo Go. Firebase JS SDK, AsyncStorage, dan Expo SQLite dipilih agar alur pengujian tetap kompatibel dengan Expo Go.

## Firebase

1. Buat project Firebase.
2. Tambahkan Web App.
3. Authentication > Sign-in method > aktifkan Email/Password.
4. Firestore Database > Create database.
5. Salin `.env.example` menjadi `.env.local`, lalu isi semua `EXPO_PUBLIC_FIREBASE_*`.
6. Terapkan aturan dari `firestore.rules`.

Jangan commit `.env.local` ke repositori. Nilai `EXPO_PUBLIC_*` adalah konfigurasi klien, bukan secret server; perlindungan data tetap dilakukan dengan Firebase Authentication dan Firestore Security Rules.

## Pengujian wajib sebelum pengumpulan

```bash
npx tsc --noEmit
npx expo-doctor
npx expo start -c
```

Lanjutkan skenario manual di `TESTING.md` pada perangkat menggunakan Expo Go.

## Catatan data

Gunakan data dummy. Nama pekerja, produk, dan hasil produksi pada demo tidak boleh memuat data pribadi rekan kerja atau data rahasia perusahaan.

## Struktur utama

```text
src/app/                 Expo Router
src/store/               Redux Toolkit
src/storage/             AsyncStorage + SQLite
src/services/            Firebase Auth + Firestore
src/components/          komponen UI reusable
src/utils/               format dan agregasi
firestore.rules          contoh Security Rules
TESTING.md               skenario pengujian
PROJECT_MAPPING.md       pemetaan terhadap panduan proyek akhir
```
