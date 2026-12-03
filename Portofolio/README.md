# Portofolio Rio Januardi Putra

Portofolio dwibahasa (Indonesia dan Inggris) untuk menampilkan profil profesional, kapabilitas, pengalaman, sertifikasi, dokumentasi hasil/kegiatan kerja berupa foto dan video, serta direktori mitra. Pengunjung dapat memilih bahasa melalui tombol EN/ID. Admin dapat mengelola media profil, video perkenalan, animasi logo, CV PDF, dan bukti kegiatan tanpa mengubah kode. Ajakan partnership membuka percakapan WhatsApp langsung dengan pesan awal yang dapat disesuaikan; tidak ada formulir pengajuan publik. Informasi alamat rinci dan nomor telepon tidak ditampilkan sebagai teks.

Pengunjung dapat mencari pengalaman berdasarkan kata kunci, memfilter dokumentasi kerja menurut teks, jenis media, atau bidang, lalu membuka foto/video dalam penampil layar penuh dengan navigasi.

## Kelola konten

Halaman admin di `admin.html` memungkinkan akun admin mengelola pengalaman, sertifikasi, dokumentasi kerja, brand penyedia, direktori mitra, riwayat formulir lama, teks/tautan situs, serta media profil. Media kerja dapat ditautkan ke pengalaman, disimpan sebagai draft, diurutkan, dan dipublikasikan sebagai foto atau video. Unggahan video MP4/WebM dibatasi 50 MB; gambar dan PDF 10 MB. Publikasikan hanya media yang aman dan diizinkan untuk dibagikan. Mitra dapat ditampilkan atau disembunyikan, dengan logo, kategori, deskripsi, urutan, dan tautan website. Kontak kemitraan baru dilakukan langsung melalui WhatsApp, bukan lewat formulir web; pengiriman publik ke tabel pengajuan dinonaktifkan. Brand yang masih dipakai sertifikasi tidak dapat dihapus. Sertifikasi memiliki unggahan terpisah untuk logo penyedia dan dokumen bukti; publik mempreview dokumen bukti. Area keahlian menghubungkan kata kunci pada pengalaman dan sertifikasi yang tercantum. Jumlah kecocokan ditampilkan sebagai konteks, bukan skor kompetensi.

Untuk konfigurasi Supabase, pembuatan akun admin, kebijakan akses, dan pengisian data awal, ikuti [`PANDUAN-ADMIN.md`](./PANDUAN-ADMIN.md) dan jalankan [`SUPABASE_SETUP.sql`](./SUPABASE_SETUP.sql), [`SUPABASE_PARTNERSHIP_MIGRATION.sql`](./SUPABASE_PARTNERSHIP_MIGRATION.sql), [`SUPABASE_MEDIA_MIGRATION.sql`](./SUPABASE_MEDIA_MIGRATION.sql), serta [`SUPABASE_BILINGUAL_MIGRATION.sql`](./SUPABASE_BILINGUAL_MIGRATION.sql). Jika project sudah memakai skema sebelumnya, jalankan juga [`SUPABASE_PREVIEW_MIGRATION.sql`](./SUPABASE_PREVIEW_MIGRATION.sql). Field teks English di panel admin disimpan terpisah dari konten Indonesia; isi dan periksa terjemahan teks dinamis sebelum mengandalkan tampilan English. URL project dan anon/public key diisi pada `supabase-config.js`; jangan pernah menaruh service-role key di frontend.

Pemetaan keahlian menggunakan pencocokan kata kunci lokal pada pengalaman dan sertifikasi. Kecocokan tidak mengukur tingkat kompetensi; calon perekrut sebaiknya meninjau lingkup pekerjaan dan bukti sertifikat yang ditautkan.

Halaman `resume.html` menyajikan profil ringkas yang siap dicetak; gunakan tombol **Cetak / Simpan PDF**, lalu pilih **Simpan sebagai PDF** pada dialog cetak browser (tata letak dioptimalkan untuk A4). Tautan CV yang diunggah melalui admin tetap tersedia terpisah di beranda.

Teks bawaan dan konten publik yang sudah dipetakan memiliki terjemahan Indonesia/Inggris. Teks baru yang dimasukkan melalui panel admin perlu ditambahkan ke pasangan terjemahan di `language.js` agar ikut berubah saat pengunjung mengganti bahasa.

## Menjalankan secara lokal

Karena halaman memakai JavaScript modules, jalankan melalui web server lokal (misalnya ekstensi VS Code Live Server) atau hosting web; membuka `index.html` sebagai `file://` tidak mendukung modul di semua browser.

## Atribusi template asal

Informasi dan ketentuan template asal oleh Shihab tetap tercantum di bawah ini.

---

# Animated portfolio website template
This repository is an extended version of another [portfolio template](https://shihabiiuc.github.io/portfolio/index.html) that is also created by me. In this portfolio template, I only added JavaScript animation (AOS). You can check the finished product [here](https://shihabiiuc.github.io/animated-portfolio/index.html).

This an one page portfolio template that you can download and use on your own project or to create a website. You are allowed to edit and make your portfolio website exactly the way you want.

_However, you're **not allowed to make it available for download on any other websites** or you can't exchange this template with any commercial intent._

This portfolio template is a part of my blog post and the [detail instruction can be found on the actual post.](https://shihabiiuc.com/animated-portfolio-website)

## Which niche best suits this template
I created this template for everyone who wants to create an online portfolio. Though it represents a **freelance graphic designer**. Yet, it's very easy to make changes to fit other industries. Such as **web designer, freelance writer, SEO expert, you name it.** This would be a great start if you're just getting started and thinking to build your portfolio. _I already did the heavy lifting for you._

## Mobile responsiveness
> This template is fully responsive for all kinds of devices. Also, it **does not need any CSS framework.**

## How does it work for you?
After you download the repository, you will find all the necessary files and folders. However, the **CSS file lives in the "sass" folder.** But you **don't have to use SASS.** The only file you need in this folder is _"style.css"_ and ignore all other partials (_file.scss).
I included these files (partials) because some of you may like to use SASS. But if you don't like SASS, just ignore the other files in the "sass" folder and only look/work on "style.css."

## Where to get support or if you have any questions?
Most of you may not need extra support or don't have questions because of the simplicity. But if it's you who need help or has a question, then find my contact detail here:
[Shihabiiuc.com/contact](https://shihabiiuc.com/contact)