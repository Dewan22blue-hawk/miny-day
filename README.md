# Denny & Rima: 22nd Birthday, Wisuda S.Kep. & Anniversary (06 Januari)

Aplikasi web perayaan interaktif 5 modul untuk **Rima Maharani, S.Kep.** (calon **Ns. Rima Maharani, S.Kep.**) dalam merayakan ulang tahun ke-22 (lahir 06 Januari 2005), kelulusan S1 Keperawatan & semangat studi Profesi Ners, serta penetapan tanggal **06 Januari** sebagai Anniversary resmi Denny & Rima.

## 5 Pengalaman Utama
1. **Interactive Scrapbook (`#scrapbook`)**: Amplop wax-seal pembuka, buku catatan spiral (otomatis jadi top-spiral di iPhone), surat wisuda S.Kep. & Profesi Ners, surat Anniversary 06 Januari, roll film 35mm, kartu penutup perangko, Retro Cassette Playlist Deck, dan portal masuk museum.
2. **Code a Love Letter in Python (`#python`)**: Pengalaman 3 tahap (Segel amplop ASCII -> Surat mesin tik -> Mawar ASCII mekar) dengan panel kode Python live yang tersinkronisasi.
3. **3D Volumetric ASCII Bouquet (`#bouquet`)**: Buket mawar 3D berpendar yang seluruh kelopak, daun, batang, pembungkus, dan pitanya tersusun dari huruf `"iloveyourima"`. Bisa diputar 360°, di-zoom hingga huruf terlihat tajam, ganti warna (`Pink`, `Crimson Red`, `Pearl White`), dan Replay Bloom.
4. **Museum Galeri Denara (`#museum`)**: Simulator galeri 3D interaktif dengan karakter chibi Rima (bisa toggle Toga S.Kep.) & Denny (Companion NPC dengan bubble dialog), kontrol `WASD`/Mouse di Desktop dan Virtual Joystick + Swipe di iPhone, serta 12 bingkai foto yang bisa diinspeksi.
5. **Galeri Denny & Rima (`#gallery`)**: Album foto responsif dengan filter chapter (`Semua Momen`, `22nd Birthday`, `Road to S.Kep. & Ners`, `Anniversary 06 Jan`) dan Lightbox swipeable lengkap dengan tombol Suka & Simpan.

---

## Cara Mengganti Foto Asli
1. Siapkan foto-foto kalian (format `.jpg`, `.jpeg`, `.png`, atau `.webp`).
2. Taruh semua foto di folder **`public/photos/`** dengan nama file yang sesuai di `src/data/memories.ts`, misalnya:
   - `public/photos/01-birthday-smile.jpg`
   - `public/photos/05-wisuda-skep.jpg`
   - `public/photos/09-anniversary-jan06.jpg`
3. Untuk mengubah judul, tanggal, atau cerita di balik tiap foto, cukup edit array `MEMORIES` di **`src/data/memories.ts`**.
4. Jika ada foto yang belum ditaruh, aplikasi otomatis menampilkan kartu keepsake SVG rapi (tidak akan pernah broken image).

## Cara Memasukkan Playlist Lagu Favorit Rima
1. Taruh file `.mp3` lagu favorit kalian di folder **`public/audio/`**:
   - `public/audio/semua-aku-dirayakan.mp3`
   - `public/audio/blue-yung-kai.mp3`
   - `public/audio/kita-lewati-berdua.mp3`
2. Untuk menambah lagu sebanyak yang kamu mau, tinggal tambahkan item baru ke array `AUDIO_PLAYLIST` di **`src/data/memories.ts`**.
3. Jika file `.mp3` belum ditaruh, Retro Cassette otomatis memutar melodi music-box lembut sebagai preview.

---

## Menjalankan & Deploy
```bash
# 1. Install dependensi
npm install

# 2. Jalankan server lokal untuk preview
npm run dev

# 3. Cek TypeScript & build produksi
npm run build
```

**Tips Deploy Gratis untuk iPhone Rima:**
- Push repo ini ke GitHub, lalu hubungkan ke **Vercel** atau **Cloudflare Pages** (Build Command: `npm run build`, Output Directory: `dist`).
- Saat Rima membuka link di Safari iPhone, dia juga bisa ketuk **Share -> Add to Home Screen** agar web ini tersimpan seperti aplikasi khusus di iPhone-nya.
