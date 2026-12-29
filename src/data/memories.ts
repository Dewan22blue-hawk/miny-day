import type {
  AudioTrack,
  FlipbookSpread,
  MemoryChapter,
  MemoryItem,
  ScrapbookLetter,
} from '../types/celebration';

/**
 * ============================================================================
 * PUSAT DATA PERAYAAN "DENNY & RIMA"
 * ----------------------------------------------------------------------------
 * Cara mengganti foto asli:
 * 1. Taruh foto asli kamu di folder `/public/photos/` (misal `/public/photos/01-birthday.jpg`).
 * 2. Pastikan nama file sama dengan `photoUrl` di bawah, atau ubah `photoUrl`-nya.
 * 3. Kalau file belum ada, aplikasi otomatis menampilkan kartu keepsake SVG yang rapi.
 *
 * Cara mengganti / menambah lagu playlist:
 * 1. Taruh file MP3 di folder `/public/audio/` (misal `/public/audio/semua-aku-dirayakan.mp3`).
 * 2. Tambah atau edit item di `AUDIO_PLAYLIST` di bawah.
 * ============================================================================
 */

export const CELEBRATION_META = {
  coupleName: 'Denny & Rima',
  museumName: 'Museum Galeri Denara',
  recipientShort: 'Rima',
  recipientFullName: 'Rima Maharani',
  currentTitle: 'Rima Maharani, S.Kep.',
  futureTitle: 'Ns. Rima Maharani, S.Kep.',
  studyProgram: 'Profesi Ners',
  birthdayAge: 22,
  birthDate: '06 Januari 2005',
  celebrationDate: '06 Januari',
  anniversaryNote: '06 Januari resmi jadi tanggal ulang tahun kamu sekaligus anniversary kita berdua.',
  bouquetString: 'iloveyourima',
} as const;

export const AUDIO_PLAYLIST: AudioTrack[] = [
  {
    id: 'kita-lewati-berdua',
    title: 'Kita Lewati Berdua',
    artist: 'Overnight',
    src: '/audio/Kita Lewati Berdua.mp3',
    note: 'Buat setiap fase hidup, termasuk perjuangan Profesi Ners kamu sekarang.',
    cassetteColor: '#8B1E28',
    fallbackChords: [
      [246.94, 311.13, 369.99, 493.88],
      [220.0, 277.18, 329.63, 440.0],
      [185.0, 220.0, 277.18, 369.99],
      [196.0, 246.94, 293.66, 392.0],
    ],
    lyricsLrc: `[00:00.00] [Intro] Kita Lewati Berdua
[00:04.60] Mau stase lagi padat atau hari lagi berat banget
[00:09.80] Ingat ya, kamu gak pernah jalan sendirian
[00:15.00] Dari S.Kep. sampai nanti resmi jadi Ns. Rima Maharani, S.Kep.
[00:20.60] Semua musim baik dan sulit, kita lewati berdua
[00:26.00] Selamat ulang tahun ke-22 dan anniversary 06 Januari
[00:32.00] Tempel lirik .lrc asli lewat tombol Edit Lirik di editor bawah`,
  },
  {
    id: 'blue-yung-kai',
    title: 'blue',
    artist: 'yung kai',
    src: '/audio/blue.mp3',
    note: 'Vibes hangat buat nemenin kamu baca surat ini pelan-pelan.',
    cassetteColor: '#263B59',
    fallbackChords: [
      [293.66, 369.99, 440.0, 554.37],
      [246.94, 293.66, 369.99, 440.0],
      [196.0, 246.94, 293.66, 369.99],
      [220.0, 277.18, 329.63, 440.0],
    ],
    lyricsLrc: `[00:00.00] [Intro] blue (Playlist Denny & Rima)
[00:04.80] Duduk sebentar, baca surat ini pelan-pelan ya
[00:09.80] Kalau dunia lagi ramai, aku selalu ada di sisi kamu
[00:15.20] Putar mawar 3D ini dan zoom dekat ke huruf iloveyourima
[00:21.00] Terus lanjut usap-usap api lilin 22 biar bisa make a wish
[00:26.80] Happy 22nd Birthday & Happy Anniversary, Rima Maharani
[00:32.80] Tempel lirik .lrc asli lewat tombol Edit Lirik di editor bawah`,
  },
  {
    id: 'cinta-terakhir',
    title: 'Cinta Terakhir',
    artist: 'Mosca',
    src: '/audio/Cinta Terakhir.mp3',
    note: 'Karena di setiap halaman hidupku, aku pengen tetap milih kamu.',
    cassetteColor: '#5A2A3B',
    fallbackChords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ],
    lyricsLrc: `[00:00.00] [Intro] Cinta Terakhir
[00:05.00] Terima kasih sudah jadi tempat pulang paling hangat
[00:10.50] Selamat ulang tahun ke-22, Rima Maharani, S.Kep.
[00:16.00] Dan selamat merayakan 06 Januari sebagai hari jadi kita
[00:22.00] Tempel lirik .lrc asli lewat tombol Edit Lirik di editor bawah`,
  },
  {
    id: 'tunggal-eka',
    title: 'Tunggal Eka',
    artist: 'La Tasya',
    src: '/audio/Tunggal Eka.mp3',
    note: 'Untuk satu-satunya Rima Maharani yang selalu layak dirayakan.',
    cassetteColor: '#3E4A35',
    fallbackChords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ],
    lyricsLrc: `[00:00.00] [Intro] Tunggal Eka
[00:05.00] Bangga banget atas semua perjuangan kamu sampai di titik ini
[00:11.00] Semangat lanjut Profesi Ners menuju Ns. Rima Maharani, S.Kep.
[00:17.50] Aku selalu di sini buat kamu, hari ini dan seterusnya
[00:23.50] Tempel lirik .lrc asli lewat tombol Edit Lirik di editor bawah`,
  },
];

export const SCRAPBOOK_LETTERS: Record<'birthday' | 'graduation' | 'anniversary' | 'closing', ScrapbookLetter> = {
  birthday: {
    id: 'birthday',
    tag: 'Chapter 01: 22nd Birthday',
    heading: 'Selamat Ulang Tahun ke-22, Rima Maharani',
    dateLabel: '06 Januari 2005 / 06 Januari',
    paragraphs: [
      'Happy 22nd birthday, my favorite person. Rasanya selalu bersyukur setiap kali ingat dunia dikasih seseorang sehangat dan sebaik kamu di tanggal 06 Januari 2005.',
      'Di umur 22 ini, aku cuma pengen kamu tahu kalau semua hal kecil yang kamu lakuin, cara kamu ketawa, sampai cara kamu peduli ke orang lain itu selalu bikin hari-hari aku jauh lebih hidup.',
    ],
    signature: 'Selalu sayang kamu, Denny',
  },
  graduation: {
    id: 'graduation',
    tag: 'Chapter 02: Rima Maharani, S.Kep. & Profesi Ners',
    heading: 'So Proud of You, Rima Maharani, S.Kep.',
    dateLabel: 'Next Stop: Ns. Rima Maharani, S.Kep.',
    paragraphs: [
      'Selamat sekali lagi buat gelar S1 Keperawatan kamu, Rima Maharani, S.Kep. Aku saksi sendiri gimana capeknya kamu begadang, ngejar tugas, dan tetap kuat sampai akhirnya lulus dengan bangga.',
      'Sekarang kamu lagi lanjut berjuang di Profesi Ners. Kalau nanti stase lagi padat atau capek banget, ingat ya: kamu gak pernah jalan sendirian. Sebentar lagi resmi jadi Ns. Rima Maharani, S.Kep., dan aku bakal selalu jadi support system nomor satu kamu.',
    ],
    signature: 'Fans berat calon Ners, Denny',
  },
  anniversary: {
    id: 'anniversary',
    tag: 'Chapter 03: Our Official Anniversary',
    heading: '06 Januari: Resmi Jadi Hari Kita Berdua',
    dateLabel: 'Birthday + Anniversary Denny & Rima',
    paragraphs: [
      'Karena sebelumnya kita belum punya satu tanggal pasti buat anniversary, aku pengen menetapkan 06 Januari sebagai tanggal resmi kita berdua.',
      'Biar setiap tanggal 06 Januari datang, kita gak cuma ngerayain hari lahir kamu, tapi juga ngerayain perjalanan kita yang terus tumbuh bareng. Happy Anniversary, Rima. Thank you for staying and choosing me every day.',
    ],
    signature: 'Yours always, Denny',
  },
  closing: {
    id: 'closing',
    tag: 'Postscript',
    heading: 'Untuk Semua Halaman yang Belum Kita Tulis',
    dateLabel: 'Denny & Rima',
    paragraphs: [
      'Semoga web kecil ini bisa jadi tempat pulang digital kita kapan pun kamu lagi kangen, lagi capek habis jaga stase Ners, atau sekadar pengen senyum sendiri.',
      'Putar kaset playlist kamu di bawah, terus jangan lupa mampir jalan-jalan ke Museum Galeri Denara ya.',
    ],
    signature: 'Love you endlessly, Denny',
  },
};

export const CHAPTER_LABELS: Record<'all' | MemoryChapter, string> = {
  all: 'Semua Momen',
  birthday: '22nd Birthday',
  graduation: 'Road to S.Kep. & Ners',
  anniversary: 'Anniversary 06 Jan',
};

export const MEMORIES: MemoryItem[] = [
  {
    id: 'mem-01',
    title: 'Golden Hour Pantai',
    date: '06 Januari',
    chapter: 'birthday',
    story: 'Cahaya sore pantai yang hangat, kacamata hitam, dan kalung kupu-kupu kesayangan kamu. Selamat ulang tahun ke-22, Rima Maharani.',
    photoUrl: '/photos-web/highlights/hl-pantai-golden.jpg',
    aspectRatio: '4/5',
    featured: true,
    museumWing: 'birthday',
    museumSlot: 0,
    accentTone: '#C73848',
  },
  {
    id: 'mem-02',
    title: 'Make a Wish di Ayunan Sunset',
    date: '06 Januari',
    chapter: 'birthday',
    story: 'Siluet tenang di depan matahari terbenam. Semua doa baik kamu di umur 22 ini semoga satu per satu terkabul.',
    photoUrl: '/photos-web/highlights/hl-ayunan-sunset.jpg',
    aspectRatio: '3/4',
    museumWing: 'birthday',
    museumSlot: 1,
    accentTone: '#D4A351',
  },
  {
    id: 'mem-03',
    title: 'Rima & Ogel Favorit',
    date: 'Home & Comfort',
    chapter: 'birthday',
    story: 'Selfie manis bareng Ogel yang selalu berhasil bikin mood aku langsung naik 100%.',
    photoUrl: '/photos-web/highlights/hl-ogel-rima.jpg',
    aspectRatio: '3/4',
    museumWing: 'birthday',
    museumSlot: 2,
    accentTone: '#A82633',
  },
  {
    id: 'mem-04',
    title: 'Si Ganteng Ogel di Pinggir Danau',
    date: 'Ogel Moments',
    chapter: 'birthday',
    story: 'Ogel yang selalu jadi teman setia di sela-sela sibuknya hari-hari kita.',
    photoUrl: '/photos-web/highlights/hl-ogel-danau.jpg',
    aspectRatio: '3/4',
    museumWing: 'birthday',
    museumSlot: 3,
    accentTone: '#8A5A3B',
  },
  {
    id: 'mem-05',
    title: 'Resmi Rima Maharani, S.Kep.',
    date: 'Hari Wisuda S1',
    chapter: 'graduation',
    story: 'Hari di mana semua lelah kamu terbayar lunas. Lihat kamu pakai selempang Rima Maharani, S.Kep. sambil memeluk buket bunga pink adalah momen yang paling bikin aku bangga.',
    photoUrl: '/photos-web/highlights/hl-wisuda-hero.jpg',
    aspectRatio: '3/4',
    featured: true,
    museumWing: 'graduation',
    museumSlot: 0,
    accentTone: '#B88933',
  },
  {
    id: 'mem-06',
    title: 'Perayaan Lulus & Semua Kado',
    date: 'Sidang & Wisuda',
    chapter: 'graduation',
    story: 'Banner perjuangan skripsi, toga, dan semua bunga serta doa baik untuk kelulusan kamu. Kamu hebat banget bisa lewatin semuanya.',
    photoUrl: '/photos-web/highlights/hl-wisuda-kado.jpg',
    aspectRatio: '3/4',
    museumWing: 'graduation',
    museumSlot: 1,
    accentTone: '#5A7364',
  },
  {
    id: 'mem-07',
    title: 'Calon Ns. Rima Maharani, S.Kep.',
    date: 'Profesi Ners',
    chapter: 'graduation',
    story: 'Potret seragam perawat putih dan stetoskop ungu favorit aku. Semangat terus ya buat stase dan praktik Profesi Ners sekarang.',
    photoUrl: '/photos-web/highlights/hl-perawat-ners.jpg',
    aspectRatio: '3/4',
    museumWing: 'graduation',
    museumSlot: 2,
    accentTone: '#3B6E75',
  },
  {
    id: 'mem-08',
    title: 'Bunga Buat Sang Sarjana',
    date: 'Graduation Day',
    chapter: 'graduation',
    story: 'Bunga asli bisa layu, tapi rasa bangga aku ke kamu bakal tetap mekar terus di setiap pencapaian kamu berikutnya.',
    photoUrl: '/photos-web/highlights/hl-wisuda-buket.jpg',
    aspectRatio: '3/4',
    museumWing: 'graduation',
    museumSlot: 3,
    accentTone: '#9E1B24',
  },
  {
    id: 'mem-09',
    title: '06 Januari: Hari Jadi Kita',
    date: '06 Januari',
    chapter: 'anniversary',
    story: 'Genggaman tangan kita dengan cincin emas di jari manis kamu. Mulai hari ini, 06 Januari resmi jadi tanggal anniversary Denny & Rima.',
    photoUrl: '/photos-web/highlights/hl-anniversary-tangan.jpg',
    aspectRatio: '3/4',
    featured: true,
    museumWing: 'anniversary',
    museumSlot: 0,
    accentTone: '#9E1B24',
  },
  {
    id: 'mem-10',
    title: 'Cincin Pertama Buat Kamu',
    date: 'Our Promise',
    chapter: 'anniversary',
    story: 'Kotak hati beludru merah dan cincin emas pertama sebagai tanda kecil betapa serius dan tulusnya aku milih kamu.',
    photoUrl: '/photos-web/highlights/hl-cincin-pertama.jpg',
    aspectRatio: '3/4',
    museumWing: 'anniversary',
    museumSlot: 1,
    accentTone: '#7D2E3A',
  },
  {
    id: 'mem-11',
    title: 'Momen Berdua Kita',
    date: 'Denny & Rima',
    chapter: 'anniversary',
    story: 'Terima kasih sudah selalu jadi tempat paling nyaman buat aku jadi diri sendiri tanpa perlu jaim.',
    photoUrl: '/photos-web/denny-rima/denny-rima-01.jpg',
    aspectRatio: '4/3',
    museumWing: 'anniversary',
    museumSlot: 2,
    accentTone: '#A34857',
  },
  {
    id: 'mem-12',
    title: 'Menatap Masa Depan, S.Kep.',
    date: 'Forever Chapter',
    chapter: 'anniversary',
    story: 'Masih banyak banget kota, mimpi, dan cerita yang mau aku lewatin bareng kamu, Rima Maharani.',
    photoUrl: '/photos-web/highlights/hl-wisuda-jendela.jpg',
    aspectRatio: '3/4',
    museumWing: 'anniversary',
    museumSlot: 3,
    accentTone: '#8A621B',
  },
  {
    id: 'mem-13',
    title: 'Bismillah Pelaminan 2029/2030',
    date: 'Target 2029 / 2030',
    chapter: 'anniversary',
    story: 'Foto background biru kemeja putih ini jadi doa dan niat serius aku: semoga di tahun 2029 atau 2030 nanti aku segera dimudahkan untuk menghalalkan kamu, Rima Maharani kesayanganku.',
    photoUrl: '/photos-web/bismillah-pelaminan/denny-rima.jpg',
    aspectRatio: '4/3',
    featured: true,
    museumWing: 'anniversary',
    museumSlot: 4,
    accentTone: '#183C8C',
  },
];

export const PELAMINAN_VISION = {
  targetYear: '2029 / 2030',
  badge: 'Bismillah Menuju Halal',
  heading: 'Cita-Cita & Doa untuk Tahun 2029/2030',
  subheading: 'Background Biru, Kemeja Putih, dan Satu Niat yang Serius',
  dennyPhotoUrl: '/photos-web/bismillah-pelaminan/denny.jpg',
  rimaPhotoUrl: '/photos-web/bismillah-pelaminan/rima.jpg',
  togetherPhotoUrl: '/photos-web/bismillah-pelaminan/denny-rima.jpg',
  dennyLabel: 'Denny',
  rimaLabel: 'Rima Maharani, S.Kep.',
  togetherLabel: 'Denny & Rima Maharani',
  message:
    'Foto background biru kemeja putih ini aku simpan sebagai pengingat tujuan terbesar kita. Semoga setelah langkah Profesi Ners kamu lancar dan semua persiapan kita dimudahkan, di tahun 2029 atau 2030 nanti aku segera bisa menghalalkan kamu, Rima Maharani kesayanganku.',
  dua: 'Aamiin ya Rabbal Alamin. Bismillah pelaminan 2029/2030.',
};

export const DENNY_MUSEUM_LINES: string[] = [
  'Happy 22nd birthday, sayang!',
  'Semangat Profesi Ners-nya ya, calon Ns. Rima Maharani, S.Kep.!',
  '06 Januari sekarang resmi jadi tanggal anniversary kita berdua.',
  'Kamu ingat foto yang di sebelah sini gak?',
  'Bangga banget sama kamu, Rima Maharani, S.Kep.',
  'Coba jalan ke tengah deh, ada kue 22 dan toga buat kamu.',
];

/**
 * ============================================================================
 * HALAMAN 3D FLIPBOOK MEMORI & UCAPAN UNTUK RIMA MAHARANI
 * ----------------------------------------------------------------------------
 * Tambah atau edit halaman buku flipbook 3D langsung di array ini.
 * `primaryMemoryId` & `secondaryMemoryId` mengambil foto dari array `MEMORIES`.
 * ============================================================================
 */
export const FLIPBOOK_SPREADS: FlipbookSpread[] = [
  {
    id: 'page-01',
    pageNumber: 1,
    chapter: 'birthday',
    chapterTag: 'Chapter 01: 22nd Birthday',
    dateBadge: '06 Januari 2005',
    subtitle: 'Turning 22!',
    heading: 'Selamat Ulang Tahun ke-22, Rima Maharani',
    paragraphs: [
      'Happy 22nd birthday, my favorite person. Rasanya selalu bersyukur setiap kali ingat dunia dikasih seseorang sehangat dan sebaik kamu di tanggal 06 Januari 2005.',
      'Di umur 22 ini, aku cuma pengen kamu tahu kalau semua hal kecil yang kamu lakuin, cara kamu ketawa, sampai cara kamu peduli ke orang lain itu selalu bikin hari-hari aku jauh lebih hidup.',
    ],
    signature: 'Selalu sayang kamu, Denny',
    primaryMemoryId: 'mem-01',
    polaroidCaption: 'I love you!',
    polaroidDate: '06.01',
    motif: 'cupcake',
  },
  {
    id: 'page-02',
    pageNumber: 2,
    chapter: 'birthday',
    chapterTag: 'Chapter 01: Wishes for 22',
    dateBadge: 'Make a Wish',
    subtitle: 'Doa Terbaik Aku',
    heading: 'Semoga Semua Mimpi Kamu Pelan-Pelan Terwujud',
    paragraphs: [
      'Di usia 22 ini, semoga langkah kamu selalu dimudahkan, hati kamu selalu tenang, dan kamu dikelilingi orang-orang yang tulus sayang sama kamu.',
      'Kalau suatu hari kamu lagi capek atau ngerasa ragu sama diri sendiri, buka lagi halaman ini ya. Kamu itu jauh lebih kuat dan hebat dari yang kamu kira.',
    ],
    signature: 'Doa terbaik selalu buat kamu, Denny',
    primaryMemoryId: 'mem-02',
    secondaryMemoryId: 'mem-03',
    polaroidCaption: 'Happy 22nd!',
    polaroidDate: '06.01',
    motif: 'cupcake',
  },
  {
    id: 'page-03',
    pageNumber: 3,
    chapter: 'graduation',
    chapterTag: 'Chapter 02: Wisuda S1 Keperawatan',
    dateBadge: 'Rima Maharani, S.Kep.',
    subtitle: 'So Proud of You!',
    heading: 'Selamat Wisuda, Rima Maharani, S.Kep.',
    paragraphs: [
      'Aku saksi sendiri gimana perjuangan kamu dari awal kuliah, ngejar revisi skripsi, sampai akhirnya resmi menyandang gelar S.Kep. dengan penuh bangga.',
      'Terima kasih sudah gak pernah menyerah di hari-hari yang berat. Lihat senyum kamu waktu pakai toga itu beneran jadi salah satu momen paling berharga buat aku.',
    ],
    signature: 'Bangga banget sama kamu, Denny',
    primaryMemoryId: 'mem-05',
    secondaryMemoryId: 'mem-06',
    polaroidCaption: 'My S.Kep.!',
    polaroidDate: 'Graduation',
    motif: 'grad',
  },
  {
    id: 'page-04',
    pageNumber: 4,
    chapter: 'graduation',
    chapterTag: 'Chapter 02: Road to Profesi Ners',
    dateBadge: 'Calon Ns. Rima, S.Kep.',
    subtitle: 'Semangat Stase Ners!',
    heading: 'Selangkah Lagi Menuju Ns. Rima Maharani, S.Kep.',
    paragraphs: [
      'Sekarang kamu lagi lanjut berjuang di Profesi Ners. Aku tahu jadwal stase dan jaga praktik itu gak gampang dan sering bikin lelah.',
      'Jangan lupa makan tepat waktu dan istirahat ya, sayang. Kapan pun kamu butuh tempat cerita atau sekadar pengen dipeluk setelah hari yang panjang, aku selalu ada di sini buat kamu.',
    ],
    signature: 'Support system #1 kamu, Denny',
    primaryMemoryId: 'mem-07',
    secondaryMemoryId: 'mem-08',
    polaroidCaption: 'Future Ners!',
    polaroidDate: 'Profesi Ners',
    motif: 'grad',
  },
  {
    id: 'page-05',
    pageNumber: 5,
    chapter: 'anniversary',
    chapterTag: 'Chapter 03: Our Official Anniversary',
    dateBadge: '06 Januari',
    subtitle: 'Birthday + Anniversary',
    heading: '06 Januari Resmi Jadi Hari Kita Berdua',
    paragraphs: [
      'Karena dulu kita belum punya satu tanggal pasti buat anniversary, mulai hari ini aku menetapkan 06 Januari sebagai tanggal resmi hari jadi Denny & Rima.',
      'Biar setiap kali tanggal 06 Januari datang, kita gak cuma ngerayain hari lahir kamu, tapi juga ngerayain perjalanan kita yang terus tumbuh bareng.',
    ],
    signature: 'Happy Anniversary, sayang',
    primaryMemoryId: 'mem-09',
    polaroidCaption: 'Our Date: 06.01',
    polaroidDate: 'Anniversary',
    motif: 'heart',
  },
  {
    id: 'page-06',
    pageNumber: 6,
    chapter: 'anniversary',
    chapterTag: 'Chapter 03: Little Moments',
    dateBadge: 'Kita Lewati Berdua',
    subtitle: 'Simple & Warm',
    heading: 'Hal-Hal Sederhana yang Paling Aku Kangenin',
    paragraphs: [
      'Dari duduk santai sambil ngopi sore, cerita hal random, sampai jalan bareng tanpa tujuan jelas, semuanya selalu terasa spesial asal bareng kamu.',
      'Terima kasih ya sudah jadi rumah paling hangat buat aku pulang di tengah sibuknya hari-hari kita.',
    ],
    signature: 'Always grateful for you, Denny',
    primaryMemoryId: 'mem-04',
    secondaryMemoryId: 'mem-10',
    polaroidCaption: 'Best company',
    polaroidDate: 'Us',
    motif: 'heart',
  },
  {
    id: 'page-07',
    pageNumber: 7,
    chapter: 'anniversary',
    chapterTag: 'Chapter 03: Our Silly Side',
    dateBadge: 'Favorite Memories',
    subtitle: 'Never Change',
    heading: 'Terima Kasih Sudah Jadi Diri Kamu yang Sekarang',
    paragraphs: [
      'Bareng kamu, aku gak pernah perlu jaim atau pura-pura jadi orang lain. Gaya foto random kita dan ketawa receh kita itu favorit aku selamanya.',
      'Tetap jadi Rima Maharani yang ceria, lembut, dan penuh kasih sayang seperti yang selalu aku kenal ya.',
    ],
    signature: 'Your partner in crime, Denny',
    primaryMemoryId: 'mem-11',
    polaroidCaption: 'Silly & happy',
    polaroidDate: 'Denny & Rima',
    motif: 'heart',
  },
  {
    id: 'page-08',
    pageNumber: 8,
    chapter: 'anniversary',
    chapterTag: 'Final Page: Forever Chapter',
    dateBadge: 'Denny & Rima',
    subtitle: 'To Many More Years',
    heading: 'Untuk Semua Halaman yang Akan Kita Tulis Bareng',
    paragraphs: [
      'Buku kenangan ini baru berisi sebagian kecil dari cerita kita. Masih banyak banget mimpi, kota, dan pencapaian yang mau aku lewatin sama kamu.',
      'Selamat ulang tahun ke-22, selamat atas gelar S.Kep., semangat Profesi Ners, dan Happy Anniversary, Rima Maharani kesayanganku. Love you endlessly.',
    ],
    signature: 'Yours forever, Denny',
    primaryMemoryId: 'mem-12',
    polaroidCaption: 'Forever us!',
    polaroidDate: '06.01',
    motif: 'heart',
  },
];

/**
 * Menghasilkan placeholder SVG lokal yang bersih dan jujur jika file foto asli
 * belum ditaruh di `/public/photos/`. Tidak pernah broken image dan tidak pakai foto stok palsu.
 */
export function createKeepsakePlaceholder(item: MemoryItem): string {
  const safeTitle = item.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeDate = item.date.replace(/&/g, '&amp;');
  const safePath = item.photoUrl.replace(/&/g, '&amp;');
  const motif =
    item.chapter === 'graduation'
      ? `<path d="M200 135 L258 160 L200 185 L142 160 Z" fill="${item.accentTone}" opacity="0.9"/>
         <path d="M164 173 V198 C164 210 236 210 236 198 V173" fill="none" stroke="${item.accentTone}" stroke-width="4"/>
         <line x1="252" y1="163" x2="252" y2="205" stroke="#D4A351" stroke-width="3.5"/>
         <circle cx="252" cy="208" r="5" fill="#D4A351"/>`
      : item.chapter === 'birthday'
        ? `<rect x="160" y="170" width="80" height="44" rx="8" fill="${item.accentTone}" opacity="0.88"/>
           <rect x="170" y="150" width="60" height="22" rx="6" fill="#E8C574"/>
           <line x1="190" y1="134" x2="190" y2="150" stroke="#FAF6F0" stroke-width="4"/>
           <line x1="210" y1="134" x2="210" y2="150" stroke="#FAF6F0" stroke-width="4"/>
           <circle cx="190" cy="129" r="5" fill="#E8C574"/>
           <circle cx="210" cy="129" r="5" fill="#E8C574"/>`
        : `<path d="M200 206 C158 176 146 144 168 128 C182 118 195 128 200 139 C205 128 218 118 232 128 C254 144 242 176 200 206 Z" fill="${item.accentTone}" opacity="0.9"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460" width="400" height="460">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FAF6F0"/>
        <stop offset="100%" stop-color="#EFE4D4"/>
      </linearGradient>
    </defs>
    <rect width="400" height="460" fill="url(#bg)"/>
    <rect x="18" y="18" width="364" height="424" rx="10" fill="none" stroke="${item.accentTone}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="6 6"/>
    <circle cx="200" cy="170" r="72" fill="${item.accentTone}" fill-opacity="0.09"/>
    ${motif}
    <text x="200" y="286" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#2B2625">${safeTitle}</text>
    <text x="200" y="316" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#5C4E4B">${safeDate}</text>
    <rect x="52" y="366" width="296" height="36" rx="18" fill="#2B2625" fill-opacity="0.06"/>
    <text x="200" y="389" text-anchor="middle" font-family="monospace" font-size="11" fill="#5C4E4B">Taruh foto: /public${safePath}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
