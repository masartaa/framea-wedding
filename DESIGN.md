# DESIGN.md: Framea Wedding Invitation

## Identity & Surfaces

Framea memiliki dua karakter visual yang terpisah secara jelas sesuai fungsinya:

1. **Halaman Undangan Publik (`/[slug]` & `/contoh`)**
   - **Peran:** Undangan pernikahan digital personal untuk tamu mempelai di perangkat mobile (375 px) hingga desktop.
   - **Gaya visual:** Editorial stationery yang hangat, intim, dan bisa dikustomisasi per pasangan lewat CSS variables (`--color-primary`, `--color-secondary`, `--color-background`, `--color-text`, `--color-accent`, `--font-heading`, `--font-body`).
   - **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 2` (sampul bukaan terarah, transisi masuk hero satu kali, scroll-reveal halus, tanpa loop animasi dekoratif terus-menerus, seluruhnya berhenti di `prefers-reduced-motion: reduce`).
   - **Motif identitas:** Tipografi serif kontras pada nama mempelai, garis pembatas tipis, bingkai foto kubah/lingkaran, dan komposisi section yang bervariasi sesuai isi.

2. **Halaman Platform, Beranda & Masuk (`/`, `/login`, `/admin/login`, `/panduan`, halaman legal, `/[slug]/not-found`)**
   - **Peran:** Etalase bergaya **Light Warm Editorial / Craft SaaS (Ivory Paper & Warm Bronze)** agar terasa ramah untuk calon pengantin dan selaras dengan kualitas kartu cetak digital.
   - **Gaya visual:** Kanvas Kertas Gading Hangat (`#FAF8F5`), permukaan sekunder Hangat Lembut (`#F3EFE8`), permukaan kartu Putih Bersih (`#FFFFFF`), teks Arang Batu Hangat (`#1C1917`), warna utama Perunggu Antik Hangat (`#8C6223`, teks di atasnya `#FFFFFF`), dan aksen Perunggu Gelap (`#6F4B16`), dipadukan `Playfair Display` dan `Inter` serta garis batas hangat tipis (`#E6E0D5`).
   - **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 2` (komposisi asimetris dan berhierarki kuat pada desktop, merapat rapi di HP 375 px tanpa glow murahan atau animasi loop).

3. **Dashboard Admin (`/admin`, `/admin/[slug]`)**
   - **Peran:** Ruang kerja terstruktur bergaya **Light Warm Editorial / Craft SaaS (Ivory Paper & Warm Bronze)** untuk mengelola konten, desain, tamu, dan RSVP, sementara pratinjau undangan tetap menampilkan palet tema milik masing-masing pasangan secara terisolasi.
   - **Gaya visual:** Permukaan terang-hangat tenang (`#FAF8F5` / `#F3EFE8` / `#FFFFFF`) dengan navigasi editor dikelompokkan dalam 4 grup kerja (*Konten*, *Tampilan*, *Tamu & Interaksi*, *Bantuan*), tombol aksi utama Perunggu Antik (`#8C6223`) dengan teks `#FFFFFF`.
   - **Dial:** `ENERGY 1 / RHYTHM 2 / MOTION 1` (fokus kejelasan alur kerja, nyaman untuk pengisian form panjang, tanpa animasi dekoratif).

## Palette & Contrast Rules

- Seluruh pasangan warna pada palet platform **Ivory Paper & Warm Bronze** memenuhi WCAG AA di atas 4.5:1:
  - Teks `#1C1917` di atas `#FAF8F5`: **16.50:1**
  - Teks `#1C1917` di atas `#FFFFFF`: **17.40:1**
  - Teks tombol `#FFFFFF` di atas Perunggu Antik `#8C6223`: **5.40:1**
  - Aksen `#6F4B16` di atas `#FAF8F5`: **7.80:1** dan di atas `#FFFFFF`: **8.20:1**
- Seluruh 9 preset tema undangan publik juga terverifikasi WCAG AA minimal **5.27:1** sampai **16.33:1**.
- Teks sekunder maksimal memakai `opacity-75` agar kontras tetap aman di atas 4.5:1.
- `.admin-monochrome` mengaktifkan `color-scheme: light` agar kontrol form bawaan browser (`select`, `date`, scrollbar) tampil serasi.

## Typography

- **Undangan publik:** Judul memakai font serif pilihan mempelai (default `Playfair Display`) dan teks isi memakai sans-serif ringan (default `Inter`).
- **Platform & dashboard:** `Playfair Display` untuk judul utama berkarakter atelier, dipadukan `Inter` untuk formulir, label, dan navigasi yang ringkas.
- Hindari uppercase berjarak ekstrem (`0.18em+`) dan label bahasa Inggris yang hanya mengulang judul bahasa Indonesia di bawahnya.

## Border Radius & Elevation

- **Kartu dan panel utama:** `rounded-2xl` dengan garis tepi tipis (tanpa bayangan berat berlebih).
- **Tombol aksi utama/sekunder, tab, dan input:** `rounded-xl` agar hierarki aksi berbeda jelas dari lencana dan kartu.
- **Lencana status/slug:** `rounded-md` yang ringkas.
- **Bentuk bulat penuh (`rounded-full`):** Khusus avatar foto, tombol ikon melingkar (musik, tutup modal), dan CTA utama pembuka sampul undangan.

## Decision Log (R-31)

- **Palet terang-hangat Ivory Paper & Warm Bronze untuk platform & admin:** Mengadopsi gaya Light Warm Editorial / Craft SaaS (terinspirasi Paperless Post, Luma, Notion, dan Tally) agar etalase lebih ramah calon pengantin dan ruang kerja editor nyaman untuk pengisian data panjang, sementara kartu pratinjau undangan terisolasi tetap menonjol di atas kanvas kertas hangat.
- **Katalog template berhierarki (2 unggulan + 6 ringkas):** Memecah keseragaman grid 4x2 dan memberi pembedaan visual antar kategori template.
- **Navigasi 4 grup di editor admin:** Mengganti 13 tab datar agar pemilik undangan cepat menemukan tugasnya (isi konten, atur tema, atau sebar ke tamu).
- **Tanpa loop animasi dekoratif:** Seluruh animasi undangan hanya berjalan sebagai respons transisi atau scroll-reveal satu kali (kecuali indikator putar musik yang memiliki tombol jeda langsung).
- **Variasi ritme section undangan:** Membedakan komposisi Mempelai, Kisah, Acara, dan Tanda Kasih agar halaman undangan tidak terasa seperti deretan kartu seragam.
