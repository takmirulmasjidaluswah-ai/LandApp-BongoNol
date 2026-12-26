# SID Desa: Aplikasi Android (APK) lewat GitHub

> Ringkasan lengkap kondisi terbaru proyek (identitas, fitur, catatan penting) ada di `HANDOFF.md`.

Cukup **upload file, atur satu berkas, lalu build**. Tidak perlu Android Studio.

## Langkah (sekitar 10 menit)
1. Buat repository baru di GitHub dan pilih **Public** (wajib agar info update dan unduhan APK berfungsi).
2. **Upload seluruh isi folder ini** (termasuk folder `.github`).
   Jika `.github` tidak ikut terunggah: *Add file > Create new file*, ketik nama `.github/workflows/build-apk.yml`, lalu tempel isi file tersebut.
3. Buka `app-config/config.json` dan isi:
   - `exec_url`: link Web App Anda (berakhiran `/exec`). **Wajib.**
   - `app_name`, `package_id` (contoh `id.desa.mutiara`), `theme_color`, `icon_background`.
   - Logo: ganti `app-config/logo.png` (PNG persegi, latar transparan, minimal 512x512).
4. Buka tab **Actions**. Build berjalan otomatis setelah upload (atau pilih *Build APK > Run workflow*). Tunggu sekitar 5-8 menit sampai ada centang hijau.
5. Buka **Releases**, unduh `SID-Bongo-Nol.apk`, lalu pasang di HP (izinkan "Pasang dari sumber tidak dikenal").

## Memperbarui aplikasi
Ubah config/logo atau tekan *Run workflow*. Rilis baru terbit otomatis. Di aplikasi muncul info update di bagian bawah, dan mengetuk teks Versi langsung mengunduh APK terbaru.
**Jangan hapus folder `keystore/`**: itu kunci penanda tangan. Tanpa kunci yang sama, APK baru tidak bisa dipasang menimpa yang lama.

## Setelah APK jadi
Tempel `apps-script/Code.gs` dan `apps-script/Index.html` (v1.14.0) ke proyek Apps Script, lalu *Deploy > Manage deployments > Edit > New version*. Ini diperlukan untuk notifikasi dan info update. Akses Web App harus **Anyone**.

## Yang dilakukan aplikasi
- **Tanpa spanduk Google**: /exec dimuat di dalam bingkai (iframe), seperti saat disematkan di Google Sites. Semua tautan /exec lain di dalam aplikasi dibuka dengan cara yang sama.
- **Notifikasi**: HP memeriksa pesan baru tiap sekitar 15 menit (batas Android) dan menampilkannya melayang. Jenis pesan diatur admin di panel Admin; setiap pengguna bisa mematikannya di menu roda gigi > Notifikasi.
- **Ikon**: ukuran logo dihitung otomatis (maksimal 55% kanvas) agar seluruh logo muat di dalam ikon bulat dan tidak terpotong.
- **Layar pembuka** beranimasi dengan warna mengikuti tema (`android/app/src/main/assets/splash.html`), **kamera selfie** dalam aplikasi untuk unggah foto (`SelfieActivity`), dan **navigasi bawah** hanya di perangkat seluler.
- **Teks berjalan dan banner** dikelola di Panel admin (tambah, ubah, urutkan, hapus). **Pesan update** muncul di teks berjalan dan notifikasi bila ada versi APK lebih baru.
- `Index.html` di `apps-script/` adalah hasil build dari `dev/Index.src.html` (lihat `dev/README.md`).

## Alamat tanpa spanduk untuk peramban (GitHub Pages)
Build juga membuat halaman pembungkus yang membuka /exec di dalam bingkai, sehingga **di peramban pun spanduk Google tidak tampil**.
1. Sekali saja: di GitHub buka **Settings > Pages > Source: GitHub Actions**.
2. Jalankan *Build APK > Run workflow* (atau upload ulang). Alamatnya: `https://NAMAANDA.github.io/NAMAREPO/` (tertera juga di ringkasan build).
3. Di aplikasi: **Admin > Pengaturan aplikasi**, isi *Alamat halaman tanpa spanduk*. Sejak itu tautan /exec lain di dalam aplikasi dibuka lewat halaman ini, dan muncul tautan "Buka tanpa spanduk Google" di bagian bawah.
4. Bagikan alamat Pages itu kepada warga, bukan alamat /exec mentah. Di HP, pilih menu peramban *Tambahkan ke layar utama* agar tampil seperti aplikasi.

Jika Pages belum diaktifkan, langkah ini gagal sendiri tanpa memengaruhi pembuatan APK.

## Jika build gagal
Buka Actions > build yang gagal > klik langkah bertanda merah, lalu salin pesannya. Kesalahan konfigurasi (mis. `exec_url` belum diisi) ditampilkan dengan jelas di langkah *Siapkan konfigurasi*.
