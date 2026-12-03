# Panduan Admin Portofolio

Portofolio memakai Supabase untuk menyimpan perubahan secara online. Pengunjung dapat membaca konten publik dan direktori mitra; untuk partnership baru, tombol di situs membuka WhatsApp secara langsung, bukan formulir web. Hanya akun admin yang dapat mengubah konten atau membaca riwayat formulir lama. Perubahan data dan unggahan gambar dibatasi oleh Row Level Security.

## Menyiapkan Supabase

1. Buat project Supabase milik sendiri.
2. Buka **SQL Editor**, jalankan seluruh isi `SUPABASE_SETUP.sql`. Skrip membuat tabel, kebijakan akses, bucket berkas publik-baca/admin-unggah, dan data awal pengalaman serta sertifikasi. Skill dianalisis otomatis dari kedua jenis data tersebut. Data awal tidak diduplikasi jika tabel sudah berisi item.
3. Jalankan `SUPABASE_PARTNERSHIP_MIGRATION.sql` untuk membuat direktori mitra dan riwayat formulir lama dengan Row Level Security. Pengunjung dapat membaca mitra aktif, tetapi tidak dapat menulis pengajuan ke database; kontak partnership baru dilakukan melalui WhatsApp. Jika migrasi formulir sebelumnya sudah pernah dijalankan, jalankan kembali berkas migrasi yang telah diperbarui ini agar izin kirim publik dicabut. Riwayat yang sudah ada tetap dapat dibaca/dikelola admin.
4. Jalankan `SUPABASE_MEDIA_MIGRATION.sql` untuk menambahkan galeri dokumentasi kerja dan bucket video. Item draft tidak muncul di galeri publik, dan hanya admin yang dapat mengubah data atau mengunggah file. Bucket media bersifat publik agar gambar/video yang dipublikasikan dapat dibuka; jangan unggah materi rahasia karena URL file bukan mekanisme privasi.
5. Jalankan `SUPABASE_BILINGUAL_MIGRATION.sql` untuk menambahkan penyimpanan teks English pada profil situs, pengalaman/sertifikasi, direktori mitra, dan dokumentasi.
6. Buka **Project Settings → API** dan salin Project URL dan anon/public key ke `supabase-config.js`:

   ```js
   export const SUPABASE_URL = "https://PROJECT_REF.supabase.co";
   export const SUPABASE_ANON_KEY = "ANON_PUBLIC_KEY";
   ```

   Anon key memang dipakai di browser. Jangan pernah menaruh `service_role` key di file situs.
7. Di **Authentication → Users**, buat akun admin dengan email dan kata sandi yang kuat. Jangan aktifkan pendaftaran publik untuk situs ini.
8. Salin User UID akun tersebut, lalu jalankan di SQL Editor:

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('9185beb1-860c-4f21-b4a0-52b31815b9f9');
   ```

9. Di konfigurasi URL Auth Supabase, masukkan alamat situs publik dan alamat halaman admin, misalnya `https://nama-situs.example/admin.html`, ke daftar URL yang diizinkan.
10. Terbitkan berkas situs ke hosting. Buka `/admin.html` dan masuk dengan akun admin tadi. Tab **Pengalaman & sertifikasi** mengelola item dan bukti sertifikat; **Dokumentasi kerja** mengelola foto/video hasil kegiatan yang ditautkan ke pengalaman, status draft/publikasi, teks alternatif, caption, dan urutan; **Brand penyedia** mengelola brand sertifikasi; **Partnership** mengelola mitra serta riwayat pengajuan dari formulir versi lama; **Profil & tampilan** mengubah teks, tautan, foto profil, video perkenalan, animasi logo, dan CV. Tautan sosial di beranda dan resume memakai ikon dari nama/URL (WhatsApp, LinkedIn, Instagram, Telegram, Website, dan Email jika alamat email ditambahkan). Media profil akan langsung tampil setelah disimpan; dokumentasi kerja hanya tampil di galeri jika opsi publikasi diaktifkan. Media tersimpan di bucket publik, jadi status draft hanya menyembunyikan item dari galeri, bukan mengamankan URL file. Jangan unggah materi rahasia. Di tab Partnership, admin dapat mengatur nama, logo, kategori, deskripsi, link website, urutan, dan status publikasi mitra. Isi deskripsi dengan fakta yang boleh dibagikan: peran masing-masing pihak, bentuk kolaborasi, dan nilai yang memang disepakati; jangan menuliskan klaim hasil yang belum terverifikasi. Masukkan URL situs publik resmi mitra, bukan tautan dashboard atau panel admin. Mitra aktif yang disetujui akan tampil di direktori publik; tombol **Kunjungi situs mitra** membuka situs resmi tersebut pada tab baru. Pengajuan baru menghubungi Rio langsung melalui WhatsApp dan tidak masuk ke inbox admin. Field English tersedia untuk teks profil, pengalaman/sertifikasi, mitra, serta dokumentasi; periksa dan koreksi saran English sebelum menyimpan. Nama diri, nama resmi perusahaan/brand, dan URL dibagikan di kedua bahasa. Terjemahan dinamis tidak dibuat otomatis untuk teks baru, jadi isi padanan English agar konten tersebut tampil konsisten saat pengunjung memilih English. Gambar/PDF dibatasi hingga 10 MB; video MP4/WebM hingga 50 MB. Gunakan media yang sudah dikompres dan pastikan tidak memuat kredensial, data pelanggan, atau informasi internal.

Data lama dengan URL situs tidak valid tetap dapat menampilkan profil mitra, tetapi tautan dan pesan placeholder-nya disembunyikan dari pengunjung. Perbaiki URL resmi melalui panel admin sebelum menerbitkan atau mengaktifkan kembali profil tersebut.

### Project yang sudah memakai setup versi sebelumnya

Jalankan `SUPABASE_PREVIEW_MIGRATION.sql` sekali di SQL Editor untuk dukungan sertifikat dan pengaturan situs. Jalankan `SUPABASE_PARTNERSHIP_MIGRATION.sql` untuk membuat tabel direktori mitra dan riwayat formulir lama serta mencabut izin pengiriman formulir publik dari versi sebelumnya. Jalankan `SUPABASE_MEDIA_MIGRATION.sql` untuk galeri kegiatan dan unggahan video. Terakhir, jalankan `SUPABASE_BILINGUAL_MIGRATION.sql` untuk menambahkan penyimpanan konten English. Migrasi aman dijalankan kembali; tidak perlu menghapus tabel atau mengulang seed.

SQL memberi akses baca publik hanya untuk mitra aktif. Akses tulis direktori dan pengelolaan riwayat pengajuan dibatasi ke user ID yang ada di `portfolio_admins`; role `anon` tidak mendapat izin insert. Jangan menambahkan kebijakan tulis untuk `anon` atau menaruh service-role key di frontend.

## Checklist sebelum publikasi

- Periksa nama, jabatan, ringkasan profil, nomor WhatsApp, email, serta tautan LinkedIn dan media sosial pada beranda dan resume.
- Uji tombol bahasa Indonesia/English di beranda dan resume. Periksa dan lengkapi field English untuk semua teks dinamis yang telah diubah di panel admin.
- Lengkapi deskripsi tiap pengalaman dengan periode, peran, ruang lingkup, teknologi, dan hasil yang benar-benar dapat dibagikan. Tahun mulai dan berakhir wajib diisi; bulan mulai dan berakhir bersifat opsional. Jika bulan dipilih, periode ditampilkan dalam format bulan dan tahun. Pengalaman diurutkan berdasarkan periode terbaru; angka urutan yang lebih kecil mengatur prioritas jika periodenya sama.
- Pastikan tanggal serta masa berlaku sertifikasi sesuai bukti. Jangan menyebut sertifikat masih berlaku jika tanggal kedaluwarsanya belum diverifikasi.
- Periksa caption, teks alternatif, dan izin penggunaan seluruh foto/video. Jangan unggah kredensial, data pelanggan, atau materi internal; status draft tidak membuat file privat.
- Untuk kemitraan, gunakan hanya nama, logo, deskripsi, dan URL situs resmi yang sudah disetujui untuk publikasi. Jangan tampilkan tautan dashboard atau mengklaim hasil yang belum diverifikasi.
- Buka beranda, resume, dan halaman kontak di desktop serta ponsel; uji setiap tautan dan tombol, pratinjau media, serta tombol cetak resume sebelum membagikan situs.

Untuk menampilkan email sebagai tautan kontak, tambahkan tautan sosial dengan nama `Email` dan URL `mailto:alamat@domain.com`. URL email hanya diterima untuk entri bernama Email; tautan sosial lainnya harus menggunakan URL situs yang valid.

## Analisis keahlian

Area keahlian menghubungkan kata kunci pada pengalaman dan sertifikasi. Jumlah kecocokan hanya konteks untuk menelusuri bukti; angka tersebut bukan nilai, skor kompetensi, hasil tes, atau level resmi vendor. Menambahkan atau mengubah pengalaman dan sertifikasi akan memperbarui analisis.

Alamat rinci dan nomor telepon tidak ditampilkan sebagai teks di portofolio. Tombol WhatsApp tetap membuka percakapan untuk kebutuhan kontak.
