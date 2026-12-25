# Skenario Pengujian Expo Go

Menggunakan minimal dua akun dummy untuk membuktikan perbandingan pekerja.

| No | Langkah uji                                          | Hasil yang diharapkan                                         | Status |
| ---| ---                                                  | ---                                                           |        |
| 1  | Buka aplikasi pertama kali                           | Layar Masuk tampil, layar kerja terlindungi                   |        |  
| 2  | Daftar akun valid                                    | Akun dibuat, verifikasi email dikirim, kembali ke Login       |        |
| 3  | Logout lalu login kembali                            | Login berhasil dan user yang benar tampil                     |        |
| 4  | Tutup paksa Expo Go lalu buka proyek                 | Sesi autentikasi tetap dipulihkan                             |        |
| 5  | Isi produk, tekan START                              | Timer berjalan dan sesi aktif tersimpan                       |        |
| 6  | Tutup paksa Expo Go saat timer aktif lalu buka lagi  | Sesi aktif dan waktu mulai tetap dipulihkan                   |        |
| 7  | Tekan STOP, masukkan jumlah valid                    | Sesi masuk SQLite; jika online juga masuk Firestore           |        |
| 8  | Matikan internet lalu selesaikan sesi                | Data tetap tersimpan lokal dengan status Pending              |        |
| 9  | Nyalakan internet, buka Riwayat, tekan Sinkronkan    | Status menjadi Cloud OK                                       |        |
| 10 | Cari produk di Riwayat                               | FlatList hanya menampilkan data yang cocok                    |        |
| 11 | Buka Detail Sesi, koreksi jumlah                     | SQLite dan Firestore diperbarui, produktivitas dihitung ulang |        |
| 12 | Hapus sesi                                           | Sesi hilang dari cloud dan SQLite                             |        |
| 13 | Buat data pada akun pekerja kedua diperiode yang sama| Layar Bandingkan menampilkan kedua pekerja                    |        |
| 14 | Filter produk di Bandingkan                          | Perbandingan hanya memakai produk yang cocok                  |        |
| 15 | Buka Master                                          | Produk dikelompokkan dan rata-rata waktu/output tampil        |        |
| 16 | Masukkan jumlah STOP 0 / huruf                       | Validasi menolak input                                        |        |
| 17 | Login password salah                                 | Pesan error jelas tanpa membocorkan detail akun               |        |
| 18 | Jalankan `npx tsc --noEmit`                          | Tidak ada error TypeScript                                    |        |
| 19 | Jalankan `npx expo-doctor`                           | Tidak ada masalah dependency/config kritis                    |        |
| 20 | EAS build profile preview                            | APK berhasil dibangun dan dapat dipasang                      |        |

## Log debugging yang perlu direkam di laporan

Ambil satu kasus nyata, misalnya sinkronisasi Firestore gagal ketika Wi-Fi dimatikan. Tunjukkan log `[session:cloud-save]`, jelaskan bahwa data lebih dulu disimpan di SQLite, kemudian status `pending` disinkronkan ulang setelah koneksi kembali. Ini memperlihatkan penanganan error tanpa kehilangan data.


