# DESIGN.md: Framea Wedding Invitation

## Identity & Surfaces

Framea memiliki dua karakter visual yang terpisah secara jelas sesuai fungsinya:

1. **Halaman Undangan Publik (`/[slug]` & `/contoh`)**
   - **Peran:** Undangan pernikahan digital personal untuk tamu mempelai di perangkat mobile (375 px) hingga desktop.
   - **Gaya visual:** Editorial stationery yang hangat, intim, dan bisa dikustomisasi per pasangan lewat CSS variables (`--color-primary`, `--color-secondary`, `--color-background`, `--color-text`, `--color-accent`, `--font-heading`, `--font-body`).
   - **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 2` (sampul bukaan terarah, transisi masuk hero satu kali, scroll-reveal halus, tanpa loop animasi dekoratif terus-menerus, seluruhnya berhenti di `prefers-reduced-motion: reduce`).
   - **Motif identitas:** Tipografi serif kontras pada nama mempelai, garis pembatas tipis, bingkai foto kubah/lingkaran, dan komposisi section yang bervariasi sesuai isi.

2. **Halaman Platform, Beranda & Ruang Kerja (`/`, `/pesan`, `/login`, `/admin`, `/panduan`, halaman legal) — Haute Couture Magazine**
   - **Peran:** Identitas editorial cetak bergaya majalah mode (*Vogue* / *Kinfolk*) dan studio undangan letterpress yang tajam, dewasa, dan bebas klise AI krem-hijau-terracotta.
   - **Gaya visual (`.couture-editorial` & `.admin-monochrome`):** Kertas Putih Murni (`#FFFFFF`), permukaan Abu Batu (`#F4F3F1`), garis hairline tajam (`#D6D3CE`), tinta & tombol primer Hitam Pekat (`#0D0D0D`, teks `#FFFFFF`), dan aksen berani **Burgundy Wine (`#7A1C2E`)**, dipadukan tipografi **`Bodoni Moda`** (dengan *italic* kontras) + **`Jost`**.
   - **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 2` pada beranda (sudut tajam `rounded-none`, penomoran indeks majalah `NO. 01`–`NO. 10`), dan `ENERGY 1 / RHYTHM 2 / MOTION 1` pada dashboard admin.

## Palette & Contrast Rules

- **Haute Couture Magazine (`.couture-editorial` / `.admin-monochrome`):**
  - Teks Hitam Pekat `#0D0D0D` di atas Putih `#FFFFFF`: **19.5:1**
  - Teks Putih `#FFFFFF` di atas tombol `#0D0D0D`: **19.5:1**
  - Aksen Burgundy Wine `#7A1C2E` di atas Putih `#FFFFFF`: **9.4:1** dan di atas `#F4F3F1`: **8.5:1**
- Seluruh preset tema undangan publik juga terverifikasi WCAG AA minimal **5.27:1** sampai **16.33:1**.
- Teks sekunder maksimal memakai `opacity-75` agar kontras tetap aman di atas 4.5:1.
- `.admin-monochrome` dan `.couture-editorial` mengaktifkan `color-scheme: light` agar kontrol form bawaan browser tampil serasi.

## Typography

- **Platform & dashboard:** `Bodoni Moda` (kontras tebal-tipis tajam khas majalah mode & letterpress, termasuk *italic* editorial) dipadukan `Jost` (sans geometris bersih ala Futura) untuk isi, formulir, dan navigasi.
- **Undangan publik:** Judul & isi tetap mengikuti pilihan pasangan font masing-masing mempelai (termasuk `Fraunces`, `Playfair Display`, `Cormorant Garamond`, dll.) agar undangan klien tetap utuh.
- Hindari uppercase berjarak ekstrem (`0.18em+`) dan label bahasa Inggris yang hanya mengulang judul bahasa Indonesia di bawahnya.

## Border Radius & Elevation

- **Kartu dan panel utama (Editorial Crisp):** `rounded-lg` dengan garis tepi tipis hairline (`#D8DFD5`, tanpa bayangan berat berlebih).
- **Tombol aksi utama/sekunder, tab, dan input:** `rounded-md` agar terasa tajam, terukur, dan bergaya majalah cetak modern.
- **Lencana status/slug:** `rounded-md` yang ringkas.
- **Bentuk bulat penuh (`rounded-full`):** Khusus avatar foto, tombol ikon melingkar (musik, tutup modal), dan CTA utama pembuka sampul undangan.

## Decision Log (R-31)

- **Identitas Botanical Editorial + Fraunces/Plus Jakarta Sans + Editorial Crisp:** Membedakan Framea dari website undangan digital lain yang dominan krem-emas dan `Playfair Display + Inter`. Preset `botanical-editorial` dijadikan default baru sambil tetap mempertahankan `putih-emas` dan font lama untuk kompatibilitas undangan klien yang sudah tersimpan di database.
- **Katalog template berhierarki (2 unggulan + 6 ringkas):** Memecah keseragaman grid 4x2 dan memberi pembedaan visual antar kategori template.
- **Navigasi 4 grup di editor admin:** Mengganti 13 tab datar agar pemilik undangan cepat menemukan tugasnya (isi konten, atur tema, atau sebar ke tamu).
- **Tanpa loop animasi dekoratif:** Seluruh animasi undangan hanya berjalan sebagai respons transisi atau scroll-reveal satu kali (kecuali indikator putar musik yang memiliki tombol jeda langsung).
- **Variasi ritme section undangan:** Membedakan komposisi Mempelai, Kisah, Acara, dan Tanda Kasih agar halaman undangan tidak terasa seperti deretan kartu seragam.
