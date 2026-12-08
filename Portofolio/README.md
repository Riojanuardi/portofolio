# Portofolio Rio Januardi Putra

Portofolio statis dwibahasa untuk profil, pengalaman, sertifikasi, dokumentasi kerja, dan direktori mitra. Konten publik dibaca dari Google Sheets melalui Google Apps Script; Cloudflare Pages Function menjadi proxy same-origin. Perubahan data dilakukan langsung di Google Sheets. Berkas media tetap berada di `img/` atau pada URL media yang tercatat di spreadsheet.

## Setup dan migrasi

Ikuti [`PANDUAN-ADMIN.md`](./PANDUAN-ADMIN.md) untuk membuat spreadsheet, mengimpor data publik dari Supabase, menerbitkan Apps Script read-only, dan menghubungkan API di Cloudflare Pages. Import membutuhkan URL project dan anon/public key Supabase lama; jangan gunakan `service_role` key. Konten yang bisa dibaca publik saja yang dimigrasikan oleh script ini. README mempertahankan ketentuan lisensi template asal; gunakan repository GitHub private kecuali Anda memiliki izin untuk memublikasikan source.

## Cloudflare Pages

- Hubungkan private repository ini ke Cloudflare Pages.
- Framework preset: **None**; build command `npm run build`; build output directory `dist`.
- Tambahkan environment variable `APPS_SCRIPT_URL` berisi URL deployment Apps Script.
- Uji `/api/content`, `/`, `/resume.html`, dan `/admin.html` setelah deployment.

## Kelola konten

Edit Google Sheet setelah menjalankan import satu kali. Jangan ubah header; sel `translations`, `content`, dan `content_en` berisi JSON valid. Nilai `is_active` dan `is_published` mengatur mitra serta dokumentasi yang tampil ke publik. Jangan menyimpan data rahasia di spreadsheet yang digunakan oleh API publik.

File gambar, video, dan PDF tidak disalin ke spreadsheet. Pertahankan URL media lama sampai file yang dirujuk berhasil dipindahkan ke folder situs atau hosting media lain. Tabel pengajuan partnership lama bersifat privat dan tidak termasuk dalam import publik; alur partnership saat ini tetap menghubungi melalui WhatsApp.

## Fitur situs

Pengunjung dapat mencari pengalaman, memfilter dokumentasi kerja, membuka media layar penuh, mengganti bahasa, mencetak halaman resume, melihat layanan dan panduan singkat, serta menyusun draf pesan konsultasi. Alat **Signal → Scope** membantu pengunjung merangkum topik jaringan yang ingin dibahas; alat ini tidak memindai jaringan, mendiagnosis penyebab, atau menyimpan pilihan. Ringkasan hanya masuk ke brief setelah pengunjung memilihnya, lalu pengunjung meninjau draf sebelum membuka WhatsApp atau email. Formulir tidak mengumpulkan kredensial atau data rahasia. Analisis keahlian mencocokkan kata kunci dengan pengalaman dan sertifikasi; jumlah kecocokan bukan skor kompetensi.

Saat menggunakan domain Cloudflare khusus, perbarui URL canonical/Open Graph yang masih menunjuk ke `riojanuardi.github.io` di `index.html`.

## Menjalankan secara lokal

Gunakan `npm run build` untuk membangun berkas statis terpilih ke `dist/`, lalu jalankan `npx wrangler pages dev dist` agar route `/api/content` berfungsi. Tanpa `APPS_SCRIPT_URL`, API lokal merespons `503` dan situs menampilkan konten fallback. Server statis biasa dapat dipakai untuk mengecek layout, tetapi tidak menjalankan Pages Function. Draf konsultasi tetap dapat disusun di browser dan tidak dikirim otomatis.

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