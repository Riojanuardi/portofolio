# Panduan Admin dan Migrasi Spreadsheet

Portofolio memakai Google Sheets sebagai database konten. Google Apps Script menyediakan API baca publik; Cloudflare Pages Function meneruskannya melalui `/api/content`. Pengelolaan dilakukan langsung di spreadsheet, bukan lewat form admin situs.

## 1. Buat spreadsheet dan Apps Script

1. Buat Google Spreadsheet baru dan biarkan akses berbagi tetap **Restricted**.
2. Dari spreadsheet, pilih **Extensions → Apps Script**.
3. Ganti isi `Code.gs` dengan [`apps-script/Code.gs`](./apps-script/Code.gs), lalu simpan.
4. Di Apps Script, jalankan `setupPortfolioSpreadsheet` dan setujui izin yang diminta. Fungsi ini membuat tab dan header yang diperlukan; URL spreadsheet akan tercatat di log.
5. Buka **Project Settings → Script Properties**, tambahkan:

   | Property | Value |
   | --- | --- |
   | `SUPABASE_URL` | URL project lama, dapat dilihat di `supabase-config.js` |
   | `SUPABASE_ANON_KEY` | anon/public key lama dari `supabase-config.js` |

   Jangan gunakan atau menyalin `service_role` key. Key publik hanya dipakai server Apps Script untuk menyalin data yang memang bisa dibaca pengunjung.

6. Jalankan `migratePublicSupabaseData` satu kali. Fungsi ini menimpa isi tab target dengan snapshot dari Supabase; periksa jumlah baris di **Execution log** sebelum melanjutkan. Import beberapa tabel tidak bersifat transaksional, jadi jika proses gagal di tengah, perbaiki penyebabnya lalu jalankan ulang. Jika gagal, data Supabase tidak dihapus—periksa URL, key publik, izin baca, dan apakah tabel migrasi lama masih aktif.

Import hanya mencakup data yang dapat dibaca secara publik: pengalaman/sertifikasi, penyedia, pengaturan situs, mitra aktif, serta dokumentasi terpublikasi. Riwayat pengajuan partnership lama, mitra nonaktif, dan dokumentasi draft tidak dibaca oleh key publik dan tidak ikut diimpor. Simpan/export data privat secara terpisah jika memang perlu dipertahankan.

## 2. Periksa dan kelola spreadsheet

Tab yang dibuat:

- `portfolio_items`: pengalaman, keahlian, dan sertifikasi.
- `portfolio_providers`: brand/penyedia sertifikasi.
- `portfolio_site_settings`: pengaturan profil dan teks situs.
- `portfolio_partners`: direktori mitra; hanya `is_active = TRUE` yang tampil.
- `portfolio_work_media`: galeri kerja; hanya `is_published = TRUE` yang tampil.

Edit sel setelah baris header. Jangan mengganti nama tab atau header. Pertahankan `id` yang sudah ada saat mengedit baris. Urutan tampil memakai `sort_order` (angka lebih kecil lebih dahulu). Kolom `translations` berisi JSON untuk teks English; `content` dan `content_en` berisi objek JSON seluruh pengaturan situs. Gunakan editor teks JSON dan pastikan tanda kurung serta tanda kutipnya valid.

Spreadsheet tetap private di akun Google Anda. API publik hanya mengembalikan tab/kolom portofolio yang ditentukan di Apps Script. Jangan menambah data rahasia ke data publik tersebut. Edit yang disimpan dapat memerlukan sekitar satu menit untuk terlihat karena cache Cloudflare.

## 3. Deploy Apps Script read-only

1. Di Apps Script pilih **Deploy → New deployment → Web app**.
2. Jalankan sebagai akun Anda (**Execute as: Me**).
3. Atur akses ke **Anyone** agar situs publik bisa membaca konten. Kode hanya menyediakan `doGet`; jangan menambahkan handler tulis atau membagikan spreadsheet.
4. Deploy dan salin URL Web App yang berakhiran `/exec`.

Apps Script membagikan data portofolio publik; ini tidak menjadikan spreadsheet dapat dibuka publik. Jangan tambahkan tab pribadi ke daftar yang dibaca di `doGet`.

## 4. Sambungkan ke Cloudflare Pages

1. Hubungkan **private** repository GitHub ke Cloudflare Pages (atau unggah repository melalui GitHub setelah meninjau isi folder). README mempertahankan ketentuan lisensi template asal yang melarang distribusi template untuk diunduh di situs lain; jangan menjadikan repository ini publik tanpa memastikan izin yang sesuai.
2. Pilih preset **None**, isi build command `npm run build`, dan isi build output directory `dist`.
3. Di **Settings → Variables and Secrets**, tambahkan `APPS_SCRIPT_URL` dengan URL `/exec` tadi. Terapkan untuk Production dan Preview; redeploy setelah mengubah variable.
4. Pastikan route `https://DOMAIN/api/content` mengembalikan JSON dengan properti `items`, `providers`, `settings`, `partners`, dan `workMedia`.
5. Uji beranda, `resume.html`, dan `admin.html`. Sesudah domain final diketahui, ubah canonical/Open Graph URL di `index.html` dari domain GitHub lama ke domain baru.

Cloudflare Pages Function di [`functions/api/content.js`](./functions/api/content.js) adalah proxy same-origin untuk menghindari masalah CORS pada endpoint Apps Script. Jangan menghapusnya jika situs tetap menggunakan Google Sheets.

## Catatan file media dan penonaktifan Supabase

Spreadsheet hanya menyimpan metadata dan URL, bukan byte gambar/video/PDF. Importer tidak menyalin berkas. Beberapa URL yang sekarang tersimpan mungkin menunjuk ke Supabase Storage; jangan menghapus atau menonaktifkan project Supabase sebelum semua URL media tersebut dipindahkan ke file situs/hosting lain, diperbarui di spreadsheet, dan diuji di Cloudflare Pages.

Data lokal di `img/` tetap menjadi bagian dari situs. File gambar/video/PDF baru sebaiknya ditempatkan di folder situs dan diberi URL relatif seperti `img/nama-file.jpg`, atau di layanan media publik lain yang Anda kendalikan.

## GitHub dan file lokal

Folder kerja ini disiapkan sebagai repository Git lokal, tanpa commit atau remote GitHub. File `.gitignore` menghindari file rahasia dan cache lokal. README menyertakan lisensi template asal yang membatasi distribusi untuk diunduh; pilih **private repository** kecuali Anda memiliki izin untuk memublikasikan source. Setelah meninjau perubahan, buat repository GitHub **private** yang kosong, lalu dari terminal di folder ini jalankan:

```powershell
git add .
git status
git commit -m "Prepare portfolio for Sheets and Cloudflare Pages"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

Ganti URL contoh dengan repository milik Anda. Jangan commit token, password, file environment, atau data spreadsheet privat.

## Menjalankan dan menguji secara lokal

Build command menyalin hanya berkas situs dan `img/` ke `dist/`; file konfigurasi migrasi, Apps Script, dan dokumentasi admin tidak diterbitkan sebagai aset website. Untuk menguji route API lokal, jalankan `npm run build`, salin `.dev.vars.example` menjadi `.dev.vars`, isi URL Web App `/exec`, lalu jalankan `npx wrangler pages dev dist`. File `.dev.vars` dan `dist/` diabaikan Git. Tanpa variable tersebut, route `/api/content` merespons `503`; situs akan menampilkan konten statis awal dan status bahwa API belum terhubung.

File `SUPABASE_*.sql` dipertahankan sebagai arsip skema lama; jangan jalankan untuk setup baru.

Area keahlian dihitung dari kata kunci pada pengalaman dan sertifikasi; jumlah bukti bukan skor kompetensi. Partnership dan formulir konsultasi tidak menyimpan pengajuan ke database. Alat Signal → Scope hanya menyusun ringkasan berdasarkan pilihan pengunjung di browser; alat ini tidak memindai jaringan atau mendiagnosis penyebab. Ringkasan hanya disalin ke brief atas tindakan pengunjung. Form konsultasi menyusun draf secara lokal; pengunjung meninjau draf lalu memilih sendiri untuk membuka WhatsApp atau email.
