/**
 * Naskah sidang simulasi. Semua kalimat penguji ada di sini, satu baris = satu file mp3
 * di public/audio/<id>.mp3 (dibuat dengan `pnpm suara`).
 *
 * File ini sengaja tanpa import agar bisa dibaca langsung oleh scripts/generate-voices.ts.
 */

export type PengujiId = "ketua" | "metodologi" | "substansi";

export interface Baris {
  id: string;
  penguji: PengujiId;
  teks: string;
}

export interface PoinIdeal {
  teks: string;
  hlm: string;
}

export interface Pertanyaan {
  id: string;
  penguji: PengujiId;
  /** Kalimat pertanyaan yang diucapkan. */
  tanya: Baris;
  /** Kalimat selaan bila jawaban terlalu lama atau terlalu banyak "eee". */
  sela: Baris;
  /** Judul singkat untuk rapor. */
  judul: string;
  /** Titik rawan yang menjadi sumber pertanyaan. */
  weaknessId: string | null;
  /** Skor dasar isi (1–5) seandainya jawaban lancar. Simulasi penilaian LLM. */
  dasar: number;
  ideal: PoinIdeal[];
  /** Jawaban naskah, dipakai bila mikrofon tidak tersedia. */
  contoh: string;
  /** Jawaban naskah setelah dipotong. */
  contohSetelahSela?: string;
}

const b = (id: string, penguji: PengujiId, teks: string): Baris => ({ id, penguji, teks });

export const PEMBUKA = b(
  "pembuka",
  "ketua",
  "Selamat siang, Saudari Dinda. Sidang latihan kita mulai. Silakan paparkan ringkasan penelitian saudari, paling lama dua menit.",
);

export const SELA_PEMBUKA = b("sela-pembuka", "ketua", "Cukup, waktunya habis. Kita masuk ke pertanyaan.");

export const CONTOH_PEMBUKA =
  "Penelitian saya menguji pengaruh kualitas layanan dan harga terhadap kepuasan pelanggan kedai kopi lokal di Bandung. Saya menyebar kuesioner ke tiga puluh responden dan menganalisisnya dengan regresi linier berganda. Hasilnya, harga berpengaruh signifikan, sedangkan kualitas layanan tidak.";

export const TRANSISI = b("transisi", "ketua", "Terima kasih. Penguji Metodologi, silakan.");

export const PERTANYAAN: Pertanyaan[] = [
  {
    id: "q-sampel",
    penguji: "metodologi",
    tanya: b("q-sampel", "metodologi", "Sampelnya tiga puluh dari seribu dua ratus orang. Kenapa tiga puluh?"),
    sela: b("sela-sampel", "metodologi", "Sebentar, saya potong. Intinya: rumus apa yang dipakai?"),
    judul: "Kenapa sampelnya 30 orang?",
    weaknessId: "w-sampel",
    dasar: 3.6,
    ideal: [
      { teks: "Sebut rumusnya (Slovin, e = 10%)", hlm: "42" },
      { teks: "Akui 30 itu batas minimum uji, bukan representasi", hlm: "42" },
      { teks: "Tunjuk keterbatasan di Bab V", hlm: "80" },
    ],
    contoh: "Eee… jadi waktu itu, eee, saya ikut saran kakak tingkat, emm, katanya minimal tiga puluh, lalu eee… eee, karena waktunya juga, emm, terbatas, jadi eee…",
    contohSetelahSela:
      "Saya memakai tiga puluh sebagai batas minimum uji statistik. Ini belum mewakili populasi, dan sudah saya akui di keterbatasan halaman 80.",
  },
  {
    id: "q-teknik",
    penguji: "metodologi",
    tanya: b("q-teknik", "metodologi", "Kenapa memilih accidental sampling, bukan random?"),
    sela: b("sela-teknik", "metodologi", "Itu sudah. Langsung saja: apa akibatnya bagi generalisasi?"),
    judul: "Kenapa accidental sampling?",
    weaknessId: "w-sampel",
    dasar: 3.4,
    ideal: [
      { teks: "Daftar seluruh pelanggan tidak tersedia", hlm: "42" },
      { teks: "Akui hasil tidak bisa digeneralisasi ke semua kedai", hlm: "80" },
    ],
    contoh:
      "Karena waktu pengambilan data terbatas dan daftar seluruh pelanggan tidak tersedia, jadi saya memilih pelanggan yang datang ke kedai saat jam penelitian. Saya sadar ini membatasi generalisasi.",
  },
  {
    id: "q-servqual",
    penguji: "substansi",
    tanya: b(
      "q-servqual",
      "substansi",
      "Bab dua menjabarkan lima dimensi SERVQUAL, tapi bab empat hanya membahas skor totalnya. Dimensi mana yang paling lemah?",
    ),
    sela: b("sela-servqual", "substansi", "Maaf, itu di luar pertanyaan saya. Yang saya tanyakan: dimensi mana?"),
    judul: "Dimensi SERVQUAL mana yang paling lemah?",
    weaknessId: "w-servqual",
    dasar: 3.2,
    ideal: [
      { teks: "Sebut dimensi dengan rata-rata terendah (responsiveness)", hlm: "61" },
      { teks: "Akui pembahasan per dimensi belum ada", hlm: "14" },
    ],
    contoh:
      "Dari rata-rata jawaban responden, dimensi responsiveness paling rendah, karena pelanggan menunggu pesanan cukup lama saat ramai. Memang belum saya bahas per dimensi di bab empat.",
  },
  {
    id: "q-layanan",
    penguji: "substansi",
    tanya: b(
      "q-layanan",
      "substansi",
      "Hasil saudari bilang kualitas layanan tidak berpengaruh. Bagaimana menjelaskannya, kalau teori bilang sebaliknya?",
    ),
    sela: b("sela-layanan", "substansi", "Sebentar. Satu alasan saja, yang paling kuat."),
    judul: "Kenapa kualitas layanan tidak berpengaruh?",
    weaknessId: "w-servqual",
    dasar: 3.4,
    ideal: [
      { teks: "Baca hasil uji t dengan tepat (t = 3,12 untuk harga)", hlm: "64" },
      { teks: "Pelanggan kedai lokal lebih peka harga", hlm: "70" },
      { teks: "Bandingkan dengan penelitian terdahulu", hlm: "22" },
    ],
    contoh:
      "Nilai t untuk harga 3,12 dan signifikan, sedangkan kualitas layanan tidak. Menurut saya pelanggan kedai kopi lokal lebih peka harga, karena layanan antar kedai relatif mirip.",
  },
  {
    id: "q-loyalitas",
    penguji: "ketua",
    tanya: b("q-loyalitas", "ketua", "Kesimpulan saudari bicara loyalitas pelanggan. Di bagian mana saudari mengukur loyalitas?"),
    sela: b("sela-loyalitas", "ketua", "Saya potong. Jadi, diukur atau tidak?"),
    judul: "Di mana loyalitas diukur?",
    weaknessId: "w-loyalitas",
    dasar: 3.0,
    ideal: [
      { teks: "Akui loyalitas tidak diukur", hlm: "6" },
      { teks: "Revisi kalimat kesimpulan menjadi kepuasan", hlm: "78" },
    ],
    contoh:
      "Mohon maaf, Pak, loyalitas memang tidak saya ukur. Kalimat di kesimpulan itu akan saya revisi menjadi kepuasan pelanggan.",
  },
  {
    id: "q-kontribusi",
    penguji: "ketua",
    tanya: b("q-kontribusi", "ketua", "Terakhir. Apa kontribusi penelitian ini bagi pemilik kedai kopi?"),
    sela: b("sela-kontribusi", "ketua", "Cukup. Satu kalimat saja."),
    judul: "Apa kontribusinya bagi pemilik kedai?",
    weaknessId: null,
    dasar: 4.2,
    ideal: [
      { teks: "Strategi harga lebih berdampak daripada layanan", hlm: "79" },
      { teks: "Saran konkret: paket harga jam sepi", hlm: "81" },
    ],
    contoh:
      "Pemilik kedai sebaiknya memprioritaskan strategi harga, misalnya paket hemat di jam sepi, karena harga terbukti paling memengaruhi kepuasan.",
  },
];

export const PENUTUP = b(
  "penutup",
  "ketua",
  "Baik, cukup sampai di sini. Pembukaan saudari runtut, dan pembacaan uji t sudah tepat. Perbaiki dasar ukuran sampel sebelum sidang asli. Sidang saya tutup.",
);

export const PENUTUP_WAKTU = b(
  "penutup-waktu",
  "ketua",
  "Waktu kita habis. Terima kasih, Saudari Dinda. Rapor akan segera keluar. Sidang saya tutup.",
);

export const ULANG: Record<PengujiId, Baris> = {
  ketua: b("ulang-ketua", "ketua", "Baik, kita lanjutkan. Saya ulang pertanyaan terakhir."),
  metodologi: b("ulang-metodologi", "metodologi", "Kita lanjut. Saya ulang pertanyaan terakhir."),
  substansi: b("ulang-substansi", "substansi", "Mari lanjut. Saya ulang pertanyaan saya tadi."),
};

/** Latihan Ulang Fokus: satu penguji, topik terlemah. */
export const FOKUS: Pertanyaan[] = [
  {
    id: "f-rumus",
    penguji: "metodologi",
    tanya: b("f-rumus", "metodologi", "Latihan fokus, dasar ukuran sampel. Kita ulang. Dalam satu kalimat: rumus apa, dan berapa hasilnya?"),
    sela: b("sela-f-rumus", "metodologi", "Sebentar. Langsung ke angkanya."),
    judul: "Dasar ukuran sampel",
    weaknessId: "w-sampel",
    dasar: 4.0,
    ideal: [{ teks: "Slovin, e = 10%, hasil 92 responden", hlm: "42" }],
    contoh: "Rumus Slovin dengan e sepuluh persen menghasilkan sembilan puluh dua, tapi saya memakai tiga puluh sebagai batas minimum uji statistik.",
  },
  {
    id: "f-akui",
    penguji: "metodologi",
    tanya: b("f-akui", "metodologi", "Kalau tiga puluh belum mewakili populasi, di mana saudari mengakuinya?"),
    sela: b("sela-f-akui", "metodologi", "Cukup. Halamannya berapa?"),
    judul: "Pengakuan keterbatasan sampel",
    weaknessId: "w-sampel",
    dasar: 3.8,
    ideal: [{ teks: "Keterbatasan penelitian di Bab V", hlm: "80" }],
    contoh: "Sudah saya akui di bagian keterbatasan penelitian, halaman delapan puluh.",
  },
];

export const FOKUS_TUTUP = b("fokus-tutup", "metodologi", "Waktu habis. Jauh lebih ringkas dari tadi. Pertahankan di sidang asli.");

/** Semua baris yang perlu direkam. */
export const SEMUA_BARIS: Baris[] = [
  PEMBUKA,
  SELA_PEMBUKA,
  TRANSISI,
  ...PERTANYAAN.flatMap((p) => [p.tanya, p.sela]),
  PENUTUP,
  PENUTUP_WAKTU,
  ...Object.values(ULANG),
  ...FOKUS.flatMap((p) => [p.tanya, p.sela]),
  FOKUS_TUTUP,
];
