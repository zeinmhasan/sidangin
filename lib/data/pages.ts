/** Isi halaman skripsi Dinda untuk penampil PDF simulasi. */

export interface PageContent {
  heading: string;
  before: string;
  quote: string;
  after: string;
  tail: string;
  tail2: string;
  /** Catatan tangan merah di margin, hanya di halaman rawan. */
  margin?: string;
}

const KNOWN: Record<string, PageContent> = {
  "3": {
    heading: "1.1 Latar Belakang",
    before:
      "Industri kedai kopi di Kota Bandung tumbuh pesat dalam lima tahun terakhir, ditandai dengan bertambahnya kedai kopi lokal di hampir setiap kecamatan.",
    quote: "Kepuasan konsumen menjadi kunci keberlangsungan usaha di tengah persaingan.",
    after: "Pelanggan yang puas cenderung datang kembali dan merekomendasikan kedai kepada orang lain.",
    tail: "Persaingan tidak lagi hanya soal rasa kopi, tetapi juga pengalaman yang dirasakan pelanggan selama berada di kedai.",
    tail2: "Oleh karena itu, penelitian ini berfokus pada dua faktor yang paling sering disebut pelanggan, yaitu kualitas layanan dan harga.",
    margin: "sama dengan pelanggan?",
  },
  "6": {
    heading: "1.2 Rumusan Masalah",
    before: "Berdasarkan latar belakang di atas, rumusan masalah dalam penelitian ini adalah sebagai berikut.",
    quote: "Apakah kualitas layanan dan harga berpengaruh terhadap kepuasan pelanggan kedai kopi lokal di Kota Bandung?",
    after: "Rumusan ini kemudian dirinci menjadi tiga pertanyaan penelitian.",
    tail: "Pertama, apakah kualitas layanan berpengaruh terhadap kepuasan pelanggan. Kedua, apakah harga berpengaruh terhadap kepuasan pelanggan.",
    tail2: "Ketiga, apakah kualitas layanan dan harga secara bersama-sama berpengaruh terhadap kepuasan pelanggan.",
  },
  "14": {
    heading: "2.2 Kualitas Layanan",
    before: "Kualitas layanan adalah ukuran seberapa baik layanan yang diberikan sesuai dengan harapan pelanggan.",
    quote:
      "Parasuraman et al. (1988) mengukur kualitas layanan melalui lima dimensi: tangible, reliability, responsiveness, assurance, dan empathy.",
    after: "Kelima dimensi ini banyak dipakai dalam penelitian sektor jasa makanan dan minuman.",
    tail: "Tangible berkaitan dengan fasilitas fisik, sedangkan reliability berkaitan dengan kemampuan memberikan layanan yang dijanjikan.",
    tail2: "Responsiveness, assurance, dan empathy menggambarkan sikap pegawai saat melayani pelanggan.",
    margin: "dibahas di bab IV?",
  },
  "42": {
    heading: "3.4 Populasi dan Sampel",
    before:
      "Populasi dalam penelitian ini adalah seluruh pelanggan kedai kopi lokal di Kecamatan Coblong dengan rata-rata kunjungan 1.200 orang per bulan.",
    quote: "Sampel dalam penelitian ini berjumlah 30 responden yang dipilih secara accidental sampling.",
    after: "Responden adalah pelanggan yang kebetulan ditemui peneliti saat pengambilan data.",
    tail: "Teknik analisis data menggunakan regresi linier berganda dengan bantuan perangkat lunak SPSS versi 26.",
    tail2:
      "Sebelum analisis, data diuji terlebih dahulu dengan uji asumsi klasik meliputi uji normalitas, multikolinearitas, dan heteroskedastisitas.",
    margin: "dasarnya apa?",
  },
  "45": {
    heading: "3.6 Instrumen Penelitian",
    before: "Instrumen yang digunakan berupa kuesioner skala Likert lima poin yang terdiri dari 24 butir pernyataan.",
    quote: "Kuesioner diadaptasi dari penelitian Pratama (2019) dengan beberapa penyesuaian.",
    after: "Penyesuaian dilakukan pada redaksi pertanyaan agar sesuai konteks kedai kopi.",
    tail: "Teknik analisis data menggunakan regresi linier berganda dengan bantuan perangkat lunak SPSS versi 26.",
    tail2:
      "Sebelum analisis, data diuji terlebih dahulu dengan uji asumsi klasik meliputi uji normalitas, multikolinearitas, dan heteroskedastisitas.",
    margin: "diuji coba?",
  },
  "78": {
    heading: "5.1 Kesimpulan",
    before: "Berdasarkan hasil analisis, harga berpengaruh positif dan signifikan terhadap kepuasan pelanggan kedai kopi lokal.",
    quote: "Dengan demikian, kedai perlu menjaga harga agar dapat meningkatkan loyalitas pelanggan secara signifikan.",
    after: "Kualitas layanan tidak berpengaruh signifikan secara parsial.",
    tail: "Secara simultan, kualitas layanan dan harga berpengaruh terhadap kepuasan pelanggan dengan koefisien determinasi sebesar 0,47.",
    tail2: "Artinya, 47 persen variasi kepuasan pelanggan dapat dijelaskan oleh kedua variabel tersebut.",
    margin: "loyalitas diukur di mana?",
  },
  "80": {
    heading: "5.3 Keterbatasan Penelitian",
    before: "Penelitian ini memiliki beberapa keterbatasan yang perlu diperhatikan oleh peneliti selanjutnya.",
    quote: "Jumlah sampel yang terbatas membuat hasil penelitian ini belum dapat digeneralisasi ke seluruh pelanggan.",
    after: "Penelitian selanjutnya disarankan menggunakan sampel yang lebih besar dengan teknik acak.",
    tail: "Selain itu, penelitian hanya dilakukan di satu kecamatan sehingga karakter pelanggan mungkin berbeda di wilayah lain.",
    tail2: "Variabel lain seperti lokasi, suasana, dan promosi juga belum diteliti.",
  },
};

const PLAIN: Omit<PageContent, "heading"> = {
  before: "Data dikumpulkan selama dua minggu pada bulan Maret 2026 di tiga kedai kopi yang berbeda di Kecamatan Coblong.",
  quote: "Setiap responden mengisi kuesioner secara langsung dengan pendampingan peneliti.",
  after: "Waktu pengisian rata-rata sepuluh menit.",
  tail: "Teknik analisis data menggunakan regresi linier berganda dengan bantuan perangkat lunak SPSS versi 26.",
  tail2:
    "Sebelum analisis, data diuji terlebih dahulu dengan uji asumsi klasik meliputi uji normalitas, multikolinearitas, dan heteroskedastisitas.",
};

export function getPage(n: number): PageContent & { weak: boolean } {
  const k = KNOWN[String(n)];
  if (k) return { ...k, weak: !!k.margin };
  return { heading: "", ...PLAIN, weak: false };
}
