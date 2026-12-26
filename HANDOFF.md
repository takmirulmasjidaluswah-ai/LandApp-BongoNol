# SERAH TERIMA PROYEK: SID Mustika (untuk dilanjutkan di chat baru)

Dokumen ini merangkum semua yang sudah dibuat dan diputuskan, supaya chat baru bisa langsung melanjutkan tanpa mengulang.
Isi lengkap proyek ada di zip yang sama (struktur folder di bagian 4).

## 0. PERUBAHAN 26 Des 2026 (v1.14.0) - berlaku di atas isi lama di bawah
- Nama: **SID Bongo Nol**, ID `id.bongonol.sid`, APK `SID-Bongo-Nol.apk`, zip `SID-Bongo-Nol-LENGKAP.zip`.
- Workflow: setiap push ke main/master membuild APK (tanpa pengecualian berkas).
- `github_repo` bawaan di Code.gs dikosongkan (APK memakai repo tempatnya dibuild).
- `exec_url` Bongo Nol (sudah dipasang di config.json): https://script.google.com/macros/s/AKfycbwxOmll2E5ywVn89FEYsdZp57MjLpmakPaH3PXm-Kt_0IAlN_Te8bgu0k_CSet1w-0L/exec
- Repo: takmirulmasjidaluswah-ai/LandApp-BongoNol.
- APK: link non-/exec dibuka di peramban/aplikasi terkait; link /exec dibuka dalam bingkai tanpa spanduk; link /exec desa ini bisa dibuka dari luar aplikasi (intent-filter). Belum diuji di HP.
- v1.15.0: menu & navigasi bawaan khusus superadmin; Config `admin_akses` diatur lewat daftar centang (saveAksesAdmin).

## 1. Ringkasan
Aplikasi **Sistem Informasi Desa (SID) Desa Mustika** (Paguyaman, Boalemo):
- **Backend:** Google Apps Script + Google Spreadsheet sebagai database (`apps-script/Code.gs`).
- **Tampilan:** satu halaman web (`apps-script/Index.html`), mobile-first.
- **Aplikasi Android (APK):** pembungkus WebView, dibuild otomatis oleh GitHub Actions (tanpa Android Studio).
- Bahasa pengguna: **Indonesia**. Pengguna non-teknis; sering meminta file dikirim ulang. Selalu sertakan langkah pasang yang jelas.

## 2. Identitas dan nilai penting
| Hal | Nilai |
|---|---|
| Nama aplikasi | SID Mustika |
| ID aplikasi (package) | `id.mustika.sid` (JANGAN diubah lagi: ID lama `id.desa.sid` bentrok dengan aplikasi desa lain di HP) |
| Nama file APK | `SID-Mustika.apk` |
| Repo GitHub (Public) | `takmirulmasjidaluswah-ai/LandApp-Mustika` |
| Link /exec | `https://script.google.com/macros/s/AKfycbxC9L8zaZKB-gU4nh_nKmUGCsIN7RoldIpjPyJ7yJ-voAZEvirHEhaRb-wu4IcIQox8/exec` |
| Versi Code.gs | `APP_VERSION 1.13.0`, `APP_BUILD 20261223.1` (harus sama dengan `APP_VERSION`/`APP_BUILD` dan `B=` di `dev/Index.src.html` bila diubah) |
| Versi APK | `1.0.<nomor run GitHub>`, tag rilis `v<versi>` |
| Logo ikon | lambang Kabupaten Boalemo (`app-config/logo.png`), latar ikon putih |
| Kata sandi admin awal | `admin123` (di sheet Config) → **sebaiknya diganti** |

## 3. Arsitektur
- Halaman dimuat di APK dalam WebView (mode "wrapper": iframe ke link /exec). Jembatan JavaScript `window.AndroidApp` menyediakan:
  `info()`, `setNotif(bool)`, `requestPermission()`, `test()`, `pollNow()`, `batteryHelp()`, `themeColor(hex)`, `ready()`, `openUrl(url)`.
- Endpoint notifikasi di server: `<exec>?api=notif` (mengembalikan JSON: `aktif`, `melayang`, `versi`, `repo`, `logo`, `nama`, `v`, `items`).
- Notifikasi: `NotifJobService` (JobScheduler ±15 menit) + pemeriksaan saat aplikasi dibuka/dilanjutkan; pesan baru dibandingkan dengan daftar "sudah dilihat" (SharedPreferences).
- Build: `tools/prepare.py` membaca `app-config/config.json` lalu membuat ikon, warna, versi, kode konfigurasi; workflow `.github/workflows/build-apk.yml` membangun APK dan menerbitkan Release.
- Kunci penandatangan dibuat otomatis pada build pertama dan disimpan di `keystore/sid.jks` (jangan dihapus; repo harus Public).

## 4. Peta berkas (di zip)
```
HANDOFF.md                      dokumen ini
PROMPT-CHAT-BARU.txt            teks pembuka yang bisa ditempel di chat baru
.github/workflows/build-apk.yml workflow build
app-config/config.json          app_name, package_id, exec_url, theme_color, icon_background, version_prefix, notif_interval_minutes
app-config/logo.png             logo (PNG transparan 512x512)
tools/prepare.py                pembuat ikon/konfigurasi/versi
apps-script/Code.gs             backend (tempel ke Apps Script)
apps-script/Index.html          tampilan SIAP TEMPEL (hasil build, tanpa backtick, dipadatkan)
dev/Index.src.html              SUMBER Index.html yang bisa dibaca/diedit
dev/build.js, dev/package.json  pembangun: node build.js  -> menulis apps-script/Index.html
dev/test-backend.js             uji fungsi Code.gs dengan Spreadsheet tiruan (node dev/test-backend.js)
android/...                     proyek Android (MainActivity, SelfieActivity, Notif, NotifJobService,
                                assets/splash.html, manifest, styles, gradle)
web/index.html                  halaman GitHub Pages (dibuat otomatis oleh prepare.py)
```
**PENTING:** `apps-script/Index.html` adalah hasil build. Untuk mengubah tampilan, edit `dev/Index.src.html`, lalu jalankan
`cd dev && npm install && node build.js`. Alasan: Apps Script/WebView pernah gagal membaca template literal (backtick), sehingga semuanya diubah ke string biasa.

## 5. Yang sudah dikerjakan (kronologis ringkas)
1. **Error "Skrip utama tidak termuat":** penyebab awal backtick di Index.html; solusi: semua backtick diubah (Babel). Pemantau awal kini menunggu halaman selesai dimuat (jaringan HP pengguna lambat, ±5 KB/d), kotak galat hilang sendiri bila ternyata berhasil, dan menampilkan baris `Diagnosa: N skrip, X KB` (3 skrip = lengkap).
2. **Build GitHub:** workflow lama memakai secret keystore → diganti keystore otomatis; `setup-java@v5`, `setup-android@v4`, paket SDK dipasang di awal, build Gradle diulang sampai 3 kali; APK diberi nama `SID-Mustika.apk`.
3. **Bentrok instalasi:** package diganti ke `id.mustika.sid`, nama "SID Mustika".
4. **Ikon aplikasi:** memakai `app-config/logo.png` (Boalemo). Ukuran logo dihitung otomatis supaya seluruh logo muat di topeng ikon bulat (±51,5%, maks. 55%). Opsi `"logo_dari_server": true` di config.json memakai logo yang diatur admin di server (cadangan: logo.png).
5. **Pengaturan update dari Config:** di Pengaturan admin ada **Repo GitHub APK** dan **Nama file APK** (`github_repo`, `apk_nama`) yang mengalahkan repo bawaan APK. `Code.gs` punya fungsi `tambahKonfigurasi()` untuk menambah dua baris itu di sheet Config yang sudah ada.
6. **Notifikasi:** perbaikan pemeriksaan izin (pesan tidak ditandai "sudah dilihat" bila izin belum aktif), status di layar Notifikasi (terakhir diperiksa, galat), tombol bantuan baterai, pemeriksaan saat aplikasi dibuka kembali. Notifikasi **Versi Aplikasi Terbaru** (Server + APK, flag `notif_versi`). Bila APK terpasang lebih lama dari rilis terbaru: notifikasi "Update Aplikasi" dengan isi
   `Segera Update Aplikasinya, versi terinstall saat ini [v], versi terbaru [v]` (diulang sekali sehari), dan kalimat yang sama muncul paling depan di **teks berjalan**. Tanpa update, teks berjalan menambahkan `Versi Terbaru: Server vX · APK vY`.
7. **Kamera:** `SelfieActivity` (kamera depan bawaan, tombol balik kamera, layar tinjau Ulangi/Gunakan foto, hasil JPEG ≤1600 px). Halaman dengan atribut `capture` → langsung kamera depan; input foto biasa → dialog Kamera / Galeri. Izin kamera diminta saat dipakai. Izin kamera/lokasi web diberikan untuk semua origin `https`.
8. **Launcher (layar pembuka):** latar tema berpendar, cahaya berputar, logo di lingkaran putih dengan cahaya emas, dua orbit titik, dua busur berputar, kilau, partikel emas, nama berkilau emas, "Memuat aplikasi…", bilah progres; memudar sambil membesar saat data siap. Satu sumber CSS dipakai di web (`Index.html`, kelas `#spl`) dan APK (`assets/splash.html` dalam WebView). Warna **mengikuti tema** yang sedang dipakai (halaman memanggil `AndroidApp.themeColor(hex)`; web menyimpan `sid_p` di localStorage). Pembukaan pertama memakai `theme_color` dari config.json.
9. **Navigasi bawah** hanya untuk perangkat seluler (deteksi user agent → kelas `mob`; APK selalu tampil). Tema/Admin/Notifikasi tetap ada di menu ikon gigi.
10. Ukuran Index.html ±84 KB (dipadatkan) karena jaringan lambat pengguna.
11. **Teks berjalan dan banner bisa dikelola (v1.13.0):**
    - Sheet baru `TeksBerjalan` (ID, Teks, Aktif, Urutan). Di Panel admin bagian "Teks berjalan": tambah, ubah, aktif/nonaktif, urutkan (▲▼), hapus; maks. 30 teks, maks. 300 huruf per teks. Semua teks aktif digabung dengan pemisah `•` di baris berjalan dan di notifikasi Info. Teks lama di `Config > info` dipindahkan otomatis menjadi baris pertama saat admin pertama kali login (sebelum itu server memakai `info` sebagai cadangan). Kolom "Teks berjalan" lama di Pengaturan aplikasi dihapus.
    - Hak akses (PERM): `ticker_add`, `ticker_edit` untuk admin dan superadmin; `ticker_delete` hanya superadmin (sama seperti menu/notifikasi/banner).
    - Banner: sudah ada upload, tambah dari link, urutan, hapus; ditambah **Ganti gambar** (tombol ✏️ pada tiap banner: pilih gambar atau tempel link, urutan tetap). Fungsi server: `replaceBannerUpload`, `replaceBannerUrl`.
    - Fungsi server baru: `saveTicker`, `deleteTicker`, `orderTicker`, `tickerSheet_`, `ticker_`; `getData()` kini membawa `ticker` (daftar teks aktif).
    - Pengujian backend: `dev/test-backend.js` (Spreadsheet tiruan, 20 pemeriksaan) — jalankan `node dev/test-backend.js`.

## 6. Cara memasang setelah perubahan
- **Apps Script:** tempel `Code.gs` / `Index.html` ke file yang sama, lalu *Deploy > Manage deployments > Edit > New version > Deploy* (tempel dari komputer, bukan HP). Link /exec tetap sama bila memakai "New version" pada deployment yang sama.
- **GitHub:** ganti file yang berubah (folder `.github` tersembunyi: buat lewat *Add file > Create new file* bila perlu), lalu *Actions > Build APK > Run workflow*. APK ada di Releases (`SID-Mustika.apk`).
- **HP:** hapus aplikasi SID lama (terutama yang ber-ID lama) sebelum memasang APK baru.
- `app-config/config.json` di repo pengguna berisi link /exec asli: **jangan ditimpa** tanpa memeriksa `exec_url`.

## 6b. Memakai kode yang sama untuk desa lain
Kode ini bisa dipakai untuk desa lain (repo dan Apps Script terpisah). Yang perlu diganti per desa: `app-config/config.json` (`app_name`, `package_id` unik, `exec_url`, `theme_color`), `app-config/logo.png`, nama file APK di `.github/workflows/build-apk.yml` (kini `SID-Mustika.apk`, ada di langkah "Beri nama APK", artefak, dan rilis), nilai `github_repo` dan `apk_nama` di sheet Config, serta nilai bawaan Mustika di `Code.gs` (`tambahKonfigurasi()` dan baris awal Config di `setup()`). Folder `keystore/` hanya berisi `.gitkeep`; kunci `sid.jks` dibuat otomatis oleh build pertama di repo masing-masing dan tidak boleh ikut tertimpa.

## 7. Batasan lingkungan dan hal yang belum teruji
- Lingkungan Claude **tidak bisa mengompilasi Android** (tidak ada akses Google Maven). Kode Java hanya diperiksa dengan `javac` + `android.jar` API 23: error pada simbol API >23 (NotificationChannel, POST_NOTIFICATIONS, areNotificationsEnabled, dll.) itu normal; build GitHub adalah ujian sebenarnya.
- **Belum diuji di perangkat nyata:** kamera selfie, pilihan kamera/galeri, notifikasi (termasuk di HP Xiaomi: perlu "Mulai otomatis" + baterai "Tanpa batasan"), tampilan visual launcher, deteksi navigasi seluler. Tidak ada browser di sini untuk tangkapan layar; yang diuji hanya logika (jsdom) dan sintaks.
- Halaman Absensi yang memakai kamera langsung (`getUserMedia`) di dalam iframe Apps Script bisa dibatasi oleh Google; jalur `<input type=file capture>` sudah ditangani.
- Video dari kamera belum didukung (hanya foto); video dipilih lewat galeri.

## 8. Ide/lanjutan yang mungkin diminta
- Memverifikasi hasil di HP lalu menyetel kecepatan/warna launcher, ukuran logo, teks pesan.
- Mengganti kata sandi admin default; peningkatan keamanan Apps Script.
- Dukungan video kamera, kompresi foto lebih kecil, mengingat pilihan kamera depan/belakang.
- Bila data/Config berubah struktur, perbarui `Code.gs` dan `tambahKonfigurasi()`.

## 9. Cara melanjutkan di chat baru
1. Unggah zip ini ke chat baru.
2. Tempel isi `PROMPT-CHAT-BARU.txt` sebagai pesan pertama, lalu tulis permintaan berikutnya.
   Untuk membuild APK dari hasil kerja chat baru, unggah isi `SID-APK-GitHub.zip` (susunan repo) ke GitHub; `SID-Mustika-LENGKAP.zip` hanya untuk dibawa ke chat baru.
3. Untuk mengubah tampilan, minta pengubahan pada `dev/Index.src.html` dan build ulang; untuk mengubah Android, ubah file di `android/...`.
