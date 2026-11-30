# DESIGN.md: Framea Wedding Invitation

## Identity & Surfaces

Framea memiliki dua karakter visual yang terpisah secara jelas sesuai fungsinya:

1. **Halaman Undangan Publik (`/[slug]` & `/contoh`)**
   - **Peran:** Undangan pernikahan digital personal untuk tamu mempelai di perangkat mobile (375 px) hingga desktop.
   - **Gaya visual:** Editorial stationery yang hangat, intim, dan bisa dikustomisasi per pasangan lewat CSS variables (`--color-primary`, `--color-secondary`, `--color-background`, `--color-text`, `--color-accent`, `--font-heading`, `--font-body`).
   - **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 2` (sampul bukaan terarah, transisi masuk hero satu kali, scroll-reveal halus, tanpa loop animasi dekoratif terus-menerus, seluruhnya berhenti di `prefers-reduced-motion: reduce`).
   - **Motif identitas:** Tipografi serif kontras pada nama mempelai, garis pembatas tipis, bingkai foto kubah/lingkaran, dan komposisi section yang bervariasi sesuai isi.

2. **Halaman Platform, Beranda & Masuk (`/`, `/login`, `/admin/login`, `/panduan`, halaman legal, `/[slug]/not-found`)**
   - **Peran:** Etalase bergaya **Atelier Gelap Elegan (Obsidian & Champagne)** agar pratinjau kartu undangan terang langsung menonjol kontras di atas kanvas gelap.
   - **Gaya visual:** Kanvas Arang Gelap (`#141312`), permukaan kartu Batu Hangat (`#1E1C1A`) dan permukaan terangkat (`#262320`), teks Gading Hangat (`#F5F0E6`), warna utama Emas Sampanye (`#D6B575`, teks di atasnya `#141312`), dan aksen Sampanye Cerah (`#E3C88F`), dipadukan `Playfair Display` dan `Inter` serta garis batas sampanye tipis.
   - **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 2` (komposisi asimetris dan berhierarki kuat pada desktop, merapat rapi di HP 375 px tanpa glow murahan atau animasi loop).

3. **Dashboard Admin (`/admin`, `/admin/[slug]`)**
   - **Peran:** Ruang kerja terstruktur bergaya **Obsidian & Champagne** untuk mengelola konten, desain, tamu, dan RSVP, sementara pratinjau undangan tetap menampilkan palet tema milik masing-masing pasangan secara terisolasi.
   - **Gaya visual:** Permukaan gelap tenang (`#141312` / `#1E1C1A`) dengan navigasi editor dikelompokkan dalam 4 grup kerja (*Konten*, *Tampilan*, *Tamu & Interaksi*, *Bantuan*), tombol aksi utama Emas Sampanye (`#D6B575`) dengan teks `#141312`.
   - **Dial:** `ENERGY 1 / RHYTHM 2 / MOTION 1` (fokus kejelasan alur kerja, tanpa animasi dekoratif).

## Palette & Contrast Rules

- Seluruh pasangan warna pada palet platform **Obsidian & Champagne** memenuhi WCAG AA di atas 4.5:1:
  - Teks `#F5F0E6` di atas `#141312`: **16.34:1**
  - Teks `#F5F0E6` di atas `#1E1C1A`: **14.96:1**
  - Teks tombol `#141312` di atas Emas Sampanye `#D6B575`: **9.48:1**
  - Aksen `#E3C88F` di atas `#141312`: **11.42:1** dan di atas `#1E1C1A`: **10.45:1**
- Seluruh 9 preset tema undangan publik juga terverifikasi WCAG AA minimal **5.27:1** sampai **16.33:1**.
- Teks sekunder maksimal memakai `opacity-75` agar kontras tetap aman di atas 4.5:1.
- `.admin-monochrome` mengaktifkan `color-scheme: dark` agar kontrol form bawaan browser (`select`, `date`, scrollbar) tampil serasi.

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

- **Palet gelap Obsidian & Champagne untuk platform & admin:** Menjadikan pratinjau kartu undangan terang langsung menjadi titik fokus utama di beranda dan menjaga kenyamanan pengeditan di ruang kerja admin.
- **Katalog template berhierarki (2 unggulan + 6 ringkas):** Memecah keseragaman grid 4x2 dan memberi pembedaan visual antar kategori template.
- **Navigasi 4 grup di editor admin:** Mengganti 13 tab datar agar pemilik undangan cepat menemukan tugasnya (isi konten, atur tema, atau sebar ke tamu).
- **Tanpa loop animasi dekoratif:** Seluruh animasi undangan hanya berjalan sebagai respons transisi atau scroll-reveal satu kali (kecuali indikator putar musik yang memiliki tombol jeda langsung).
- **Variasi ritme section undangan:** Membedakan komposisi Mempelai, Kisah, Acara, dan Tanda Kasih agar halaman undangan tidak terasa seperti deretan kartu seragam.
