export type KanaScript = "hiragana" | "katakana";
export type KanaCategory = "basic" | "dakuten" | "yoon";

export interface KanaExample {
  word: string;
  romaji: string;
  meaning: string;
}

export interface KanaEntry {
  id: string;
  script: KanaScript;
  category: KanaCategory;
  row: string;
  col: number; // 0..4 for a,i,u,e,o columns (for grid alignment)
  kana: string;
  pair: string;
  romaji: string;
  tipId?: string;
  mnemonicId?: string;
  example?: KanaExample;
}

export interface KanaRowMeta {
  key: string;
  labelHira: string;
  labelKata: string;
  romajiLabel: string;
  category: KanaCategory;
}

export const KANA_ROWS: KanaRowMeta[] = [
  // Basic (Gojuon)
  { key: "a", labelHira: "あ行", labelKata: "ア行", romajiLabel: "a - i - u - e - o", category: "basic" },
  { key: "ka", labelHira: "か行", labelKata: "カ行", romajiLabel: "ka - ki - ku - ke - ko", category: "basic" },
  { key: "sa", labelHira: "さ行", labelKata: "サ行", romajiLabel: "sa - shi - su - se - so", category: "basic" },
  { key: "ta", labelHira: "た行", labelKata: "タ行", romajiLabel: "ta - chi - tsu - te - to", category: "basic" },
  { key: "na", labelHira: "な行", labelKata: "ナ行", romajiLabel: "na - ni - nu - ne - no", category: "basic" },
  { key: "ha", labelHira: "は行", labelKata: "ハ行", romajiLabel: "ha - hi - fu - he - ho", category: "basic" },
  { key: "ma", labelHira: "ま行", labelKata: "マ行", romajiLabel: "ma - mi - mu - me - mo", category: "basic" },
  { key: "ya", labelHira: "や行", labelKata: "ヤ行", romajiLabel: "ya - yu - yo", category: "basic" },
  { key: "ra", labelHira: "ら行", labelKata: "ラ行", romajiLabel: "ra - ri - ru - re - ro", category: "basic" },
  { key: "wa", labelHira: "わ行", labelKata: "ワ行", romajiLabel: "wa - o", category: "basic" },
  { key: "n", labelHira: "ん", labelKata: "ン", romajiLabel: "n", category: "basic" },
  // Dakuten & Handakuten
  { key: "ga", labelHira: "が行", labelKata: "ガ行", romajiLabel: "ga - gi - gu - ge - go", category: "dakuten" },
  { key: "za", labelHira: "ざ行", labelKata: "ザ行", romajiLabel: "za - ji - zu - ze - zo", category: "dakuten" },
  { key: "da", labelHira: "だ行", labelKata: "ダ行", romajiLabel: "da - ji - zu - de - do", category: "dakuten" },
  { key: "ba", labelHira: "ば行", labelKata: "バ行", romajiLabel: "ba - bi - bu - be - bo", category: "dakuten" },
  { key: "pa", labelHira: "ぱ行", labelKata: "パ行", romajiLabel: "pa - pi - pu - pe - po", category: "dakuten" },
  // Yoon (Combinations)
  { key: "kya", labelHira: "きゃ行", labelKata: "キャ行", romajiLabel: "kya - kyu - kyo", category: "yoon" },
  { key: "sha", labelHira: "しゃ行", labelKata: "シャ行", romajiLabel: "sha - shu - sho", category: "yoon" },
  { key: "cha", labelHira: "ちゃ行", labelKata: "チャ行", romajiLabel: "cha - chu - cho", category: "yoon" },
  { key: "nya", labelHira: "にゃ行", labelKata: "ニャ行", romajiLabel: "nya - nyu - nyo", category: "yoon" },
  { key: "hya", labelHira: "ひゃ行", labelKata: "ヒャ行", romajiLabel: "hya - hyu - hyo", category: "yoon" },
  { key: "mya", labelHira: "みゃ行", labelKata: "ミャ行", romajiLabel: "mya - myu - myo", category: "yoon" },
  { key: "rya", labelHira: "りゃ行", labelKata: "リャ行", romajiLabel: "rya - ryu - ryo", category: "yoon" },
  { key: "gya", labelHira: "ぎゃ行", labelKata: "ギャ行", romajiLabel: "gya - gyu - gyo", category: "yoon" },
  { key: "ja", labelHira: "じゃ行", labelKata: "ジャ行", romajiLabel: "ja - ju - jo", category: "yoon" },
  { key: "bya", labelHira: "びゃ行", labelKata: "ビャ行", romajiLabel: "bya - byu - byo", category: "yoon" },
  { key: "pya", labelHira: "ぴゃ行", labelKata: "ピャ行", romajiLabel: "pya - pyu - pyo", category: "yoon" },
];

type RawBasicRow = [
  row: string,
  col: number,
  hira: string,
  kata: string,
  romaji: string,
  tipId: string,
  mnemonicHira: string,
  mnemonicKata: string,
  exHira: KanaExample,
  exKata: KanaExample,
];

const BASIC_RAW: RawBasicRow[] = [
  // あ行
  ["a", 0, "あ", "ア", "a", 'Diucapkan "a" seperti pada kata "anak".', 'Bentuk lengkung di tengah mirip huruf "a" kecil.', 'Mirip kapak atau huruf "A" miring.', { word: "あめ", romaji: "ame", meaning: "hujan" }, { word: "アイス", romaji: "aisu", meaning: "es krim" }],
  ["a", 1, "い", "イ", "i", 'Diucapkan "i" seperti pada kata "ibu".', 'Dua garis sejajar seperti dua huruf "i" berdiri.', 'Mirip tiang miring penyangga huruf "I".', { word: "いぬ", romaji: "inu", meaning: "anjing" }, { word: "インク", romaji: "inku", meaning: "tinta" }],
  ["a", 2, "う", "ウ", "u", 'Diucapkan "u" lembut tanpa memonyongkan bibir terlalu keras.', 'Bentuknya mirip orang membungkuk terkena "uh!".', 'Mirip huruf う versi bersudut tajam.', { word: "うみ", romaji: "umi", meaning: "laut" }, { word: "ウール", romaji: "uuru", meaning: "wol" }],
  ["a", 3, "え", "エ", "e", 'Diucapkan "e" tegas seperti pada kata "ekor".', 'Seperti penari energik yang mengangkat kaki.', 'Mirip bentuk rel/balok besi huruf "I" kapital (Elevator).', { word: "えき", romaji: "eki", meaning: "stasiun" }, { word: "エアコン", romaji: "eakon", meaning: "AC" }],
  ["a", 4, "お", "オ", "o", 'Diucapkan "o" bulat seperti pada kata "orang".', 'Seperti bola golf melayang dengan titik kecil ("Oh!").', 'Mirip penari opera merentangkan tangan.', { word: "おちゃ", romaji: "ocha", meaning: "teh" }, { word: "オレンジ", romaji: "orenji", meaning: "jeruk" }],
  // か行
  ["ka", 0, "か", "カ", "ka", 'Bunyi "ka" jelas seperti "kaki".', 'Seperti pedang memotong ("ka!") kayu.', 'Versi bersudut dari か tanpa titik kecil.', { word: "かさ", romaji: "kasa", meaning: "payung" }, { word: "カメラ", romaji: "kamera", meaning: "kamera" }],
  ["ka", 1, "き", "キ", "ki", 'Bunyi "ki" seperti "kiri".', 'Bentuknya mirip kunci ("key").', 'Mirip kunci bergerigi dua tanpa lengkungan bawah.', { word: "き", romaji: "ki", meaning: "pohon" }, { word: "キー", romaji: "kii", meaning: "kunci" }],
  ["ka", 2, "く", "ク", "ku", 'Bunyi "ku" lembut.', 'Mirip paruh burung yang berbunyi "ku-ku".', 'Seperti paruh tajam menghadap kiri.', { word: "くつ", romaji: "kutsu", meaning: "sepatu" }, { word: "クラス", romaji: "kurasu", meaning: "kelas" }],
  ["ka", 3, "け", "ケ", "ke", 'Bunyi "ke" seperti "kereta".', 'Mirip tong kayu ("keg") dilihat dari samping.', 'Mirip huruf "K" kapital terbuka.', { word: "けさ", romaji: "kesa", meaning: "pagi ini" }, { word: "ケーキ", romaji: "keeki", meaning: "kue" }],
  ["ka", 4, "こ", "コ", "ko", 'Bunyi "ko" seperti "kopi".', 'Dua ikan "koi" berenang sejajar atas-bawah.', 'Dua sudut siku membentuk pojok ("corner").', { word: "こども", romaji: "kodomo", meaning: "anak-anak" }, { word: "コーヒー", romaji: "koohii", meaning: "kopi" }],
  // さ行
  ["sa", 0, "さ", "サ", "sa", 'Bunyi "sa" seperti "satu".', 'Mirip き tapi hanya punya satu garis melintang.', 'Mirip pagar bambu dengan tiga garis ("saku").', { word: "さくら", romaji: "sakura", meaning: "bunga sakura" }, { word: "サラダ", romaji: "sarada", meaning: "salad" }],
  ["sa", 1, "し", "シ", "shi", 'Diucapkan "syi" lembut, bukan "si" datar.', 'Mirip kail pancing ("fishing") atau huruf J.', 'Dua titik vertikal di kiri + sapuan dari BAWAH ke ATAS (beda dengan ツ!).', { word: "しろ", romaji: "shiro", meaning: "putih" }, { word: "シャツ", romaji: "shatsu", meaning: "kemeja" }],
  ["sa", 2, "す", "ス", "su", 'Bunyi "su" dengan bibir rileks.', 'Garis turun melingkar seperti ayunan ("swing").', 'Seperti pelari sprint melangkah cepat.', { word: "すし", romaji: "sushi", meaning: "sushi" }, { word: "スーパー", romaji: "suupaa", meaning: "supermarket" }],
  ["sa", 3, "せ", "セ", "se", 'Bunyi "se" seperti "senin".', 'Mirip mulut mengucap "say!".', 'Versi ringkas bersudut dari せ.', { word: "せんせい", romaji: "sensei", meaning: "guru" }, { word: "セーター", romaji: "seetaa", meaning: "sweater" }],
  ["sa", 4, "そ", "ソ", "so", 'Bunyi "so" seperti "sore".', 'Satu garis zig-zag seperti jahitan ("sew").', 'Satu titik atas + sapuan dari ATAS ke BAWAH (beda dengan ン!).', { word: "そら", romaji: "sora", meaning: "langit" }, { word: "ソファ", romaji: "sofa", meaning: "sofa" }],
  // た行
  ["ta", 0, "た", "タ", "ta", 'Bunyi "ta" seperti "tangan".', 'Bagian kirinya mirip huruf "t" dan kanannya "a".', 'Mirip tablet / kartu miring dengan garis tengah.', { word: "たまご", romaji: "tamago", meaning: "telur" }, { word: "タクシー", romaji: "takushii", meaning: "taksi" }],
  ["ta", 1, "ち", "チ", "chi", 'Diucapkan "ci" seperti "cinta", bukan "ti".', 'Bentuknya mirip angka "5" (ingat: 5 = go, tapi bunyinya "chi").', 'Mirip huruf 5 atau wajah ceria ("cheer").', { word: "ちち", romaji: "chichi", meaning: "ayah" }, { word: "チーズ", romaji: "chiizu", meaning: "keju" }],
  ["ta", 2, "つ", "ツ", "tsu", 'Gabungan cepat "t" + "su" (ujung lidah di belakang gigi atas).', 'Mirip ombak "tsunami" yang menggulung.', 'Dua titik sejajar di ATAS + sapuan dari ATAS ke BAWAH (beda dengan シ!).', { word: "つき", romaji: "tsuki", meaning: "bulan" }, { word: "ツアー", romaji: "tsuaa", meaning: "tur" }],
  ["ta", 3, "て", "テ", "te", 'Bunyi "te" seperti "teman".', 'Seperti huruf "T" melengkung atau telapak tangan.', 'Dua garis atas + kaki turun seperti tiang telepon.', { word: "てがみ", romaji: "tegami", meaning: "surat" }, { word: "テレビ", romaji: "terebi", meaning: "televisi" }],
  ["ta", 4, "と", "ト", "to", 'Bunyi "to" seperti "toko".', 'Seperti jari kaki ("toe") tertusuk duri kecil.', 'Mirip tiang totem dengan satu cabang ke kanan.', { word: "ともだち", romaji: "tomodachi", meaning: "teman" }, { word: "トイレ", romaji: "toire", meaning: "toilet" }],
  // な行
  ["na", 0, "な", "ナ", "na", 'Bunyi "na" seperti "nama".', 'Seperti simpul pita ("knot") di bagian bawah.', 'Salib miring seperti pisau ("knife").', { word: "なつ", romaji: "natsu", meaning: "musim panas" }, { word: "ナイフ", romaji: "naifu", meaning: "pisau" }],
  ["na", 1, "に", "ニ", "ni", 'Bunyi "ni" seperti "nilai".', 'Garis kiri + dua garis kanan seperti lutut ("knee").', 'Dua garis horizontal (mirip kanji 二 = ni / dua).', { word: "にほん", romaji: "nihon", meaning: "Jepang" }, { word: "ニュース", romaji: "nyuusu", meaning: "berita" }],
  ["na", 2, "ぬ", "ヌ", "nu", 'Bunyi "nu" lembut.', 'Mirip mi ("noodles") yang melingkar di ujung (beda dengan め yg tanpa simpul).', 'Seperti sumpit menyilang mengambil mi.', { word: "ぬの", romaji: "nuno", meaning: "kain" }, { word: "ヌードル", romaji: "nuudoru", meaning: "mi" }],
  ["na", 3, "ね", "ネ", "ne", 'Bunyi "ne" seperti "nenek".', 'Seperti kucing ("neko") dengan ekor melingkar di ujung.', 'Seperti sarang burung ("nest") di atas ranting.', { word: "ねこ", romaji: "neko", meaning: "kucing" }, { word: "ネクタイ", romaji: "nekutai", meaning: "dasi" }],
  ["na", 4, "の", "ノ", "no", 'Bunyi "no" seperti "nomor".', 'Lingkaran berputar mirip tanda larangan "NO".', 'Satu garis miring tunggal seperti garis larangan.', { word: "のみもの", romaji: "nomimono", meaning: "minuman" }, { word: "ノート", romaji: "nooto", meaning: "buku catatan" }],
  // は行
  ["ha", 0, "は", "ハ", "ha", 'Bunyi "ha" (saat menjadi partikel topik, dibaca "wa").', 'Mirip huruf "h" dan "a" bersebelahan.', 'Dua garis terbuka seperti atap rumah ("house").', { word: "はな", romaji: "hana", meaning: "bunga" }, { word: "ハンバーガー", romaji: "hanbaagaa", meaning: "hamburger" }],
  ["ha", 1, "ひ", "ヒ", "hi", 'Bunyi "hi" seperti "hijau".', 'Seperti mulut tersenyum lebar tertawa "hihi!".', 'Seperti orang membungkuk atau kursi terbalik.', { word: "ひと", romaji: "hito", meaning: "orang" }, { word: "ヒント", romaji: "hinto", meaning: "petunjuk" }],
  ["ha", 2, "ふ", "フ", "fu", 'Tiupan udara lembut antara "f" dan "h" (gigi tidak menggigit bibir).', 'Mirip siluet Gunung "Fuji" di tengah awan.', 'Satu sudut melengkung seperti lereng Gunung Fuji.', { word: "ふゆ", romaji: "fuyu", meaning: "musim dingin" }, { word: "フォーク", romaji: "fooku", meaning: "garpu" }],
  ["ha", 3, "へ", "ヘ", "he", 'Bunyi "he" (saat menjadi partikel arah, dibaca "e").', 'Satu garis naik turun seperti puncak gunung.', 'Bentuknya hampir identik dengan Hiragana へ!', { word: "へや", romaji: "heya", meaning: "kamar" }, { word: "ヘルメット", romaji: "herumetto", meaning: "helm" }],
  ["ha", 4, "ほ", "ホ", "ho", 'Bunyi "ho" seperti "hotel".', 'Mirip は tapi punya DUA garis mendatar di kanan.', 'Mirip tiang salib bertunas di kiri dan kanan.', { word: "ほん", romaji: "hon", meaning: "buku" }, { word: "ホテル", romaji: "hoteru", meaning: "hotel" }],
  // ま行
  ["ma", 0, "ま", "マ", "ma", 'Bunyi "ma" seperti "makan".', 'Dua garis atas + simpul seperti topeng ("mask").', 'Sudut tajam dengan titik di bawahnya.', { word: "まど", romaji: "mado", meaning: "jendela" }, { word: "マスク", romaji: "masuku", meaning: "masker" }],
  ["ma", 1, "み", "ミ", "mi", 'Bunyi "mi" seperti "minum".', 'Mirip angka 2 dan 1 digabung ("21" / "me").', 'Tiga garis miring sejajar seperti kumis kucing ("miow").', { word: "みず", romaji: "mizu", meaning: "air" }, { word: "ミルク", romaji: "miruku", meaning: "susu" }],
  ["ma", 2, "む", "ム", "mu", 'Bunyi "mu" lembut.', 'Mirip kepala sapi melenguh "muuu".', 'Bentuk segitiga sederhana seperti moncong sapi.', { word: "むら", romaji: "mura", meaning: "desa" }, { word: "ムード", romaji: "muudo", meaning: "suasana hati" }],
  ["ma", 3, "め", "メ", "me", 'Bunyi "me" seperti "merah".', 'Mirip bentuk mata ("me" = mata), tanpa simpul seperti ぬ.', 'Dua garis bersilang seperti bekas goresan atau huruf X miring.', { word: "め", romaji: "me", meaning: "mata" }, { word: "メニュー", romaji: "menyuu", meaning: "menu" }],
  ["ma", 4, "も", "モ", "mo", 'Bunyi "mo" seperti "mobil".', 'Kail pancing bergaris dua untuk menangkap lebih banyak ("more").', 'Versi bersudut rapi dari も.', { word: "もり", romaji: "mori", meaning: "hutan" }, { word: "モニター", romaji: "monitaa", meaning: "monitor" }],
  // や行
  ["ya", 0, "や", "ヤ", "ya", 'Bunyi "ya" seperti "yakin".', 'Mirip kepala yak bertanduk.', 'Versi bersudut dan ringkas dari や.', { word: "やま", romaji: "yama", meaning: "gunung" }, { word: "ヤシ", romaji: "yashi", meaning: "pohon palem" }],
  ["ya", 2, "ゆ", "ユ", "yu", 'Bunyi "yu" seperti "yuk".', 'Mirip ikan berenang di kolam air panas ("yu").', 'Mirip periskop kapal selam ("U-boat").', { word: "ゆき", romaji: "yuki", meaning: "salju" }, { word: "ユニフォーム", romaji: "yunifoomu", meaning: "seragam" }],
  ["ya", 4, "よ", "ヨ", "yo", 'Bunyi "yo" seperti "yoga".', 'Seperti permainan "yo-yo" tergantung di tali.', 'Mirip huruf "E" terbalik ke kiri.', { word: "よる", romaji: "yoru", meaning: "malam" }, { word: "ヨーグルト", romaji: "yooguruto", meaning: "yogurt" }],
  // ら行
  ["ra", 0, "ら", "ラ", "ra", 'Bunyi "r" Jepang tipis di antara "r" dan "l" (satu ketukan lidah).', 'Mirip angka "5" yang agak miring atau kelinci ("rabbit").', 'Garis atas + sudut seperti topi atau rak ("rack").', { word: "らいしゅう", romaji: "raishuu", meaning: "minggu depan" }, { word: "ラーメン", romaji: "raamen", meaning: "ramen" }],
  ["ra", 1, "り", "リ", "ri", 'Bunyi "ri" dengan ketukan lidah ringan.', 'Dua batang bambu / alang-alang ("reed") berdiri berdampingan.', 'Hampir sama dengan Hiragana り, garisnya lebih lurus.', { word: "りんご", romaji: "ringo", meaning: "apel" }, { word: "リスト", romaji: "risuto", meaning: "daftar" }],
  ["ra", 2, "る", "ル", "ru", 'Bunyi "ru" tipis (jangan digetarkan keras).', 'Mirip angka 3 dengan simpul bulat di ujung (beda dengan ろ yg terbuka).', 'Dua garis miring seperti akar pohon ("root").', { word: "るす", romaji: "rusu", meaning: "tidak di rumah" }, { word: "ルール", romaji: "ruuru", meaning: "aturan" }],
  ["ra", 3, "れ", "レ", "re", 'Bunyi "re" dengan ketukan lidah ringan.', 'Mirip ね tapi ujung kanan menendang keluar tanpa simpul.', 'Satu garis tegas naik ke kanan seperti tanda centang.', { word: "れきし", romaji: "rekishi", meaning: "sejarah" }, { word: "レストラン", romaji: "resutoran", meaning: "restoran" }],
  ["ra", 4, "ろ", "ロ", "ro", 'Bunyi "ro" dengan ketukan lidah ringan.', 'Mirip angka 3 terbuka tanpa simpul (bandingkan dengan る!).', 'Bentuk kotak segi empat seperti mulut/jalan kotak ("road").', { word: "ろく", romaji: "roku", meaning: "enam" }, { word: "ロボット", romaji: "robotto", meaning: "robot" }],
  // わ行
  ["wa", 0, "わ", "ワ", "wa", 'Bunyi "wa" seperti "warna".', 'Mirip ね/れ tapi ujung kanan melengkung mulus ke dalam.', 'Seperti gelas anggur ("wine") dilihat dari samping.', { word: "わたし", romaji: "watashi", meaning: "saya" }, { word: "ワイン", romaji: "wain", meaning: "anggur (wine)" }],
  ["wa", 4, "を", "ヲ", "wo", 'Dalam bahasa Jepang modern diucapkan "o" dan khusus dipakai sebagai partikel objek.', 'Seperti orang berlutut menahan beban ("woah!").', 'Jarang dipakai di Katakana modern; bentuknya mirip フ bergaris dua.', { word: "みずをのむ", romaji: "mizu wo nomu", meaning: "minum air" }, { word: "ヲ", romaji: "wo (o)", meaning: "partikel objek (jarang)" }],
  ["n", 0, "ん", "ン", "n", 'Konsonan penutup "n" (terdengar seperti "m" sebelum b/p/m, atau "ng" di akhir kata).', 'Bentuknya persis huruf "n" kursif!', 'Satu titik di kiri + sapuan dari BAWAH ke ATAS (beda dengan ソ!).', { word: "にほん", romaji: "nihon", meaning: "Jepang" }, { word: "パン", romaji: "pan", meaning: "roti" }],
];

type RawDakutenRow = [
  row: string,
  col: number,
  hira: string,
  kata: string,
  romaji: string,
  tipId: string,
  exHira: KanaExample,
  exKata: KanaExample,
];

const DAKUTEN_RAW: RawDakutenRow[] = [
  // が行
  ["ga", 0, "が", "ガ", "ga", 'か/カ ditambah tanda teng-teng (゛) menjadi bunyi "ga".', { word: "がっこう", romaji: "gakkou", meaning: "sekolah" }, { word: "ガラス", romaji: "garasu", meaning: "kaca" }],
  ["ga", 1, "ぎ", "ギ", "gi", 'き/キ ditambah tanda teng-teng (゛) menjadi bunyi "gi".', { word: "ぎんこう", romaji: "ginkou", meaning: "bank" }, { word: "ギター", romaji: "gitaa", meaning: "gitar" }],
  ["ga", 2, "ぐ", "グ", "gu", 'く/ク ditambah tanda teng-teng (゛) menjadi bunyi "gu".', { word: "ぐあい", romaji: "guai", meaning: "kondisi" }, { word: "グループ", romaji: "guruupu", meaning: "grup" }],
  ["ga", 3, "げ", "ゲ", "ge", 'け/ケ ditambah tanda teng-teng (゛) menjadi bunyi "ge".', { word: "げんき", romaji: "genki", meaning: "sehat / semangat" }, { word: "ゲーム", romaji: "geemu", meaning: "game" }],
  ["ga", 4, "ご", "ゴ", "go", 'こ/コ ditambah tanda teng-teng (゛) menjadi bunyi "go".', { word: "ごはん", romaji: "gohan", meaning: "nasi / makan" }, { word: "ゴミ", romaji: "gomi", meaning: "sampah" }],
  // ざ行
  ["za", 0, "ざ", "ザ", "za", 'さ/サ ditambah tanda teng-teng (゛) menjadi bunyi "za".', { word: "ざっし", romaji: "zasshi", meaning: "majalah" }, { word: "デザイン", romaji: "dezain", meaning: "desain" }],
  ["za", 1, "じ", "ジ", "ji", 'し/シ ditambah tanda teng-teng (゛) menjadi bunyi "ji" (paling umum dipakai).', { word: "じかん", romaji: "jikan", meaning: "waktu" }, { word: "ジュース", romaji: "juusu", meaning: "jus" }],
  ["za", 2, "ず", "ズ", "zu", 'す/ス ditambah tanda teng-teng (゛) menjadi bunyi "zu" (paling umum dipakai).', { word: "ちず", romaji: "chizu", meaning: "peta" }, { word: "ズボン", romaji: "zubon", meaning: "celana" }],
  ["za", 3, "ぜ", "ゼ", "ze", 'せ/セ ditambah tanda teng-teng (゛) menjadi bunyi "ze".', { word: "ぜんぶ", romaji: "zenbu", meaning: "semua" }, { word: "ゼロ", romaji: "zero", meaning: "nol" }],
  ["za", 4, "ぞ", "ゾ", "zo", 'そ/ソ ditambah tanda teng-teng (゛) menjadi bunyi "zo".', { word: "かぞく", romaji: "kazoku", meaning: "keluarga" }, { word: "ゾーン", romaji: "zoon", meaning: "zona" }],
  // だ行
  ["da", 0, "だ", "ダ", "da", 'た/タ ditambah tanda teng-teng (゛) menjadi bunyi "da".', { word: "だいがく", romaji: "daigaku", meaning: "universitas" }, { word: "ダンス", romaji: "dansu", meaning: "tarian" }],
  ["da", 1, "ぢ", "ヂ", "ji", 'ち/チ ditambah tanda teng-teng (゛), dibaca sama seperti じ ("ji"), jarang dipakai.', { word: "はなぢ", romaji: "hanaji", meaning: "mimisan" }, { word: "ヂ", romaji: "ji", meaning: "jarang dipakai di Katakana" }],
  ["da", 2, "づ", "ヅ", "zu", 'つ/ツ ditambah tanda teng-teng (゛), dibaca sama seperti ず ("zu"), dipakai pada kata tertentu.', { word: "つづく", romaji: "tsuzuku", meaning: "berlanjut" }, { word: "ヅ", romaji: "zu", meaning: "jarang dipakai di Katakana" }],
  ["da", 3, "で", "デ", "de", 'て/テ ditambah tanda teng-teng (゛) menjadi bunyi "de".', { word: "でんしゃ", romaji: "densha", meaning: "kereta listrik" }, { word: "デパート", romaji: "depaato", meaning: "mal / department store" }],
  ["da", 4, "ど", "ド", "do", 'と/ト ditambah tanda teng-teng (゛) menjadi bunyi "do".', { word: "どこ", romaji: "doko", meaning: "di mana" }, { word: "ドア", romaji: "doa", meaning: "pintu" }],
  // ば行
  ["ba", 0, "ば", "バ", "ba", 'は/ハ ditambah tanda teng-teng (゛) menjadi bunyi "ba".', { word: "ばんごはん", romaji: "bangohan", meaning: "makan malam" }, { word: "バス", romaji: "basu", meaning: "bus" }],
  ["ba", 1, "び", "ビ", "bi", 'ひ/ヒ ditambah tanda teng-teng (゛) menjadi bunyi "bi".', { word: "びょういん", romaji: "byouin", meaning: "rumah sakit" }, { word: "ビル", romaji: "biru", meaning: "gedung" }],
  ["ba", 2, "ぶ", "ブ", "bu", 'ふ/フ ditambah tanda teng-teng (゛) menjadi bunyi "bu".', { word: "ぶたにく", romaji: "butaniku", meaning: "daging babi" }, { word: "ブログ", romaji: "burogu", meaning: "blog" }],
  ["ba", 3, "べ", "ベ", "be", 'へ/ヘ ditambah tanda teng-teng (゛) menjadi bunyi "be".', { word: "べんきょう", romaji: "benkyou", meaning: "belajar" }, { word: "ベッド", romaji: "beddo", meaning: "tempat tidur" }],
  ["ba", 4, "ぼ", "ボ", "bo", 'ほ/ホ ditambah tanda teng-teng (゛) menjadi bunyi "bo".', { word: "ぼうし", romaji: "boushi", meaning: "topi" }, { word: "ボール", romaji: "booru", meaning: "bola" }],
  // ぱ行 (Handakuten)
  ["pa", 0, "ぱ", "パ", "pa", 'は/ハ ditambah tanda maru bulat (゜) menjadi bunyi "pa".', { word: "いっぱい", romaji: "ippai", meaning: "penuh / segelas" }, { word: "パソコン", romaji: "pasokon", meaning: "komputer / laptop" }],
  ["pa", 1, "ぴ", "ピ", "pi", 'ひ/ヒ ditambah tanda maru (゜) menjadi bunyi "pi".', { word: "えんぴつ", romaji: "enpitsu", meaning: "pensil" }, { word: "ピアノ", romaji: "piano", meaning: "piano" }],
  ["pa", 2, "ぷ", "プ", "pu", 'ふ/フ ditambah tanda maru (゜) menjadi bunyi "pu".', { word: "きっぷ", romaji: "kippu", meaning: "tiket" }, { word: "プレゼント", romaji: "purezento", meaning: "hadiah" }],
  ["pa", 3, "ぺ", "ペ", "pe", 'へ/ヘ ditambah tanda maru (゜) menjadi bunyi "pe".', { word: "ぺこぺこ", romaji: "pekopeko", meaning: "sangat lapar" }, { word: "ペン", romaji: "pen", meaning: "pulpen" }],
  ["pa", 4, "ぽ", "ポ", "po", 'ほ/ホ ditambah tanda maru (゜) menjadi bunyi "po".', { word: "さんぽ", romaji: "sanpo", meaning: "jalan-jalan santai" }, { word: "ポスト", romaji: "posuto", meaning: "kotak pos" }],
];

type RawYoonRow = [
  row: string,
  col: number,
  hira: string,
  kata: string,
  romaji: string,
  exHira: KanaExample,
  exKata: KanaExample,
];

const YOON_RAW: RawYoonRow[] = [
  ["kya", 0, "きゃ", "キャ", "kya", { word: "きゃく", romaji: "kyaku", meaning: "tamu" }, { word: "キャンプ", romaji: "kyanpu", meaning: "berkemah" }],
  ["kya", 2, "きゅ", "キュ", "kyu", { word: "きゅう", romaji: "kyuu", meaning: "sembilan" }, { word: "キュート", romaji: "kyuuto", meaning: "imut" }],
  ["kya", 4, "きょ", "キョ", "kyo", { word: "きょう", romaji: "kyou", meaning: "hari ini" }, { word: "キョロキョロ", romaji: "kyorokyoro", meaning: "celingukan" }],

  ["sha", 0, "しゃ", "シャ", "sha", { word: "しゃしん", romaji: "shashin", meaning: "foto" }, { word: "シャワー", romaji: "shawaa", meaning: "shower" }],
  ["sha", 2, "しゅ", "シュ", "shu", { word: "しゅみ", romaji: "shumi", meaning: "hobi" }, { word: "シューズ", romaji: "shuuzu", meaning: "sepatu" }],
  ["sha", 4, "しょ", "ショ", "sho", { word: "しょくどう", romaji: "shokudou", meaning: "kantin" }, { word: "ショッピング", romaji: "shoppingu", meaning: "belanja" }],

  ["cha", 0, "ちゃ", "チャ", "cha", { word: "おちゃ", romaji: "ocha", meaning: "teh" }, { word: "チャンス", romaji: "chansu", meaning: "kesempatan" }],
  ["cha", 2, "ちゅ", "チュ", "chu", { word: "ちゅうい", romaji: "chuui", meaning: "perhatian" }, { word: "チューブ", romaji: "chuubu", meaning: "tabung / tube" }],
  ["cha", 4, "ちょ", "チョ", "cho", { word: "ちょっと", romaji: "chotto", meaning: "sedikit / sebentar" }, { word: "チョコレート", romaji: "chokoreeto", meaning: "cokelat" }],

  ["nya", 0, "にゃ", "ニャ", "nya", { word: "にゃんこ", romaji: "nyanko", meaning: "kucing (imut)" }, { word: "ニャー", romaji: "nyaa", meaning: "meong" }],
  ["nya", 2, "にゅ", "ニュ", "nyu", { word: "ぎゅうにゅう", romaji: "gyuunyuu", meaning: "susu sapi" }, { word: "ニュース", romaji: "nyuusu", meaning: "berita" }],
  ["nya", 4, "にょ", "ニョ", "nyo", { word: "にょろにょろ", romaji: "nyoronyoro", meaning: "meliuk-liuk" }, { word: "ニョッキ", romaji: "nyokki", meaning: "gnocchi" }],

  ["hya", 0, "ひゃ", "ヒャ", "hya", { word: "ひゃく", romaji: "hyaku", meaning: "seratus" }, { word: "ヒャッホー", romaji: "hyahhoo", meaning: "hore! / seruan gembira" }],
  ["hya", 2, "ひゅ", "ヒュ", "hyu", { word: "ひゅうが", romaji: "hyuuga", meaning: "nama tempat (Hyuga)" }, { word: "ヒューマン", romaji: "hyuuman", meaning: "manusia" }],
  ["hya", 4, "ひょ", "ヒョ", "hyo", { word: "ひょう", romaji: "hyou", meaning: "tabel / macan tutul" }, { word: "ヒョウ", romaji: "hyou", meaning: "macan tutul" }],

  ["mya", 0, "みゃ", "ミャ", "mya", { word: "みゃく", romaji: "myaku", meaning: "denyut nadi" }, { word: "ミャンマー", romaji: "myanmaa", meaning: "Myanmar" }],
  ["mya", 2, "みゅ", "ミュ", "myu", { word: "みゅうじっく", romaji: "myuujikku", meaning: "musik" }, { word: "ミュージアム", romaji: "myuujiamu", meaning: "museum" }],
  ["mya", 4, "みょ", "ミョ", "myo", { word: "みょうじ", romaji: "myouji", meaning: "nama marga" }, { word: "ミョウバン", romaji: "myouban", meaning: "tawas" }],

  ["rya", 0, "りゃ", "リャ", "rya", { word: "りゃくご", romaji: "ryakugo", meaning: "singkatan" }, { word: "リャマ", romaji: "ryama", meaning: "llama" }],
  ["rya", 2, "りゅ", "リュ", "ryu", { word: "りゅうがく", romaji: "ryuugaku", meaning: "belajar di luar negeri" }, { word: "リュック", romaji: "ryukku", meaning: "ransel" }],
  ["rya", 4, "りょ", "リョ", "ryo", { word: "りょこう", romaji: "ryokou", meaning: "wisata / perjalanan" }, { word: "リョコウ", romaji: "ryokou", meaning: "perjalanan" }],

  ["gya", 0, "ぎゃ", "ギャ", "gya", { word: "ぎゃく", romaji: "gyaku", meaning: "kebalikan" }, { word: "ギャラリー", romaji: "gyararii", meaning: "galeri" }],
  ["gya", 2, "ぎゅ", "ギュ", "gyu", { word: "ぎゅうにく", romaji: "gyuuniku", meaning: "daging sapi" }, { word: "ギュッと", romaji: "gyutto", meaning: "erat-erat" }],
  ["gya", 4, "ぎょ", "ギョ", "gyo", { word: "ぎょうざ", romaji: "gyouza", meaning: "gyoza" }, { word: "ギョーザ", romaji: "gyooza", meaning: "gyoza" }],

  ["ja", 0, "じゃ", "ジャ", "ja", { word: "じゃあね", romaji: "jaa ne", meaning: "sampai jumpa" }, { word: "ジャケット", romaji: "jaketto", meaning: "jaket" }],
  ["ja", 2, "じゅ", "ジュ", "ju", { word: "じゅぎょう", romaji: "jugyou", meaning: "pelajaran / kuliah" }, { word: "ジュース", romaji: "juusu", meaning: "jus" }],
  ["ja", 4, "じょ", "ジョ", "jo", { word: "じょうず", romaji: "jouzu", meaning: "mahir / pandai" }, { word: "ジョギング", romaji: "jogingu", meaning: "joging" }],

  ["bya", 0, "びゃ", "ビャ", "bya", { word: "さんびゃく", romaji: "sanbyaku", meaning: "tiga ratus" }, { word: "ビャクダン", romaji: "byakudan", meaning: "kayu cendana" }],
  ["bya", 2, "びゅ", "ビュ", "byu", { word: "びゅう", romaji: "byuu", meaning: "desir angin" }, { word: "ビュー", romaji: "byuu", meaning: "pemandangan" }],
  ["bya", 4, "びょ", "ビョ", "byo", { word: "びょういん", romaji: "byouin", meaning: "rumah sakit" }, { word: "ビョーン", romaji: "byoon", meaning: "melompat memantul" }],

  ["pya", 0, "ぴゃ", "ピャ", "pya", { word: "ろっぴゃく", romaji: "roppyaku", meaning: "enam ratus" }, { word: "ピャー", romaji: "pyaa", meaning: "seruan melesat" }],
  ["pya", 2, "ぴゅ", "ピュ", "pyu", { word: "ぴゅう", romaji: "pyuu", meaning: "suara angin kencang" }, { word: "ピュア", romaji: "pyua", meaning: "murni" }],
  ["pya", 4, "ぴょ", "ピョ", "pyo", { word: "ぴょんぴょん", romaji: "pyonpyon", meaning: "melompat-lompat" }, { word: "ピョン", romaji: "pyon", meaning: "bunyi melompat" }],
];

function buildKanaEntries(script: KanaScript): KanaEntry[] {
  const isHira = script === "hiragana";
  const prefix = isHira ? "h" : "k";

  const basic: KanaEntry[] = BASIC_RAW.map(
    ([row, col, hira, kata, romaji, tipId, mnHira, mnKata, exHira, exKata]) => ({
      id: `${prefix}-basic-${row}-${col}-${romaji}`,
      script,
      category: "basic",
      row,
      col,
      kana: isHira ? hira : kata,
      pair: isHira ? kata : hira,
      romaji,
      tipId,
      mnemonicId: isHira ? mnHira : mnKata,
      example: isHira ? exHira : exKata,
    }),
  );

  const dakuten: KanaEntry[] = DAKUTEN_RAW.map(
    ([row, col, hira, kata, romaji, tipId, exHira, exKata]) => ({
      id: `${prefix}-dakuten-${row}-${col}-${romaji}`,
      script,
      category: "dakuten",
      row,
      col,
      kana: isHira ? hira : kata,
      pair: isHira ? kata : hira,
      romaji,
      tipId,
      example: isHira ? exHira : exKata,
    }),
  );

  const yoon: KanaEntry[] = YOON_RAW.map(([row, col, hira, kata, romaji, exHira, exKata]) => ({
    id: `${prefix}-yoon-${row}-${col}-${romaji}`,
    script,
    category: "yoon",
    row,
    col,
    kana: isHira ? hira : kata,
    pair: isHira ? kata : hira,
    romaji,
    tipId: `Gabungan huruf kolom "i" + huruf kecil ${isHira ? hira[1] : kata[1]} menjadi satu suku kata "${romaji}".`,
    example: isHira ? exHira : exKata,
  }));

  return [...basic, ...dakuten, ...yoon];
}

export const HIRAGANA_LIST: KanaEntry[] = buildKanaEntries("hiragana");
export const KATAKANA_LIST: KanaEntry[] = buildKanaEntries("katakana");
export const ALL_KANA_LIST: KanaEntry[] = [...HIRAGANA_LIST, ...KATAKANA_LIST];

export function getKanaList(
  script: KanaScript | "both",
  category: KanaCategory | "all" = "all",
): KanaEntry[] {
  const base =
    script === "hiragana"
      ? HIRAGANA_LIST
      : script === "katakana"
        ? KATAKANA_LIST
        : ALL_KANA_LIST;
  return category === "all" ? base : base.filter((item) => item.category === category);
}

export interface LookalikeGroup {
  script: KanaScript;
  chars: { kana: string; romaji: string; cue: string }[];
}

export const KANA_LOOKALIKES: LookalikeGroup[] = [
  {
    script: "hiragana",
    chars: [
      { kana: "ぬ", romaji: "nu", cue: "Ada simpul bulat di ujung kanan (seperti mi/noodles)" },
      { kana: "め", romaji: "me", cue: "Tanpa simpul di ujung, terbuka mulus (seperti mata)" },
    ],
  },
  {
    script: "hiragana",
    chars: [
      { kana: "ね", romaji: "ne", cue: "Ada simpul ekor melingkar di kanan bawah (neko)" },
      { kana: "れ", romaji: "re", cue: "Ujung kanan menendang ke luar ke atas" },
      { kana: "わ", romaji: "wa", cue: "Ujung kanan melengkung bulat masuk ke dalam" },
    ],
  },
  {
    script: "hiragana",
    chars: [
      { kana: "る", romaji: "ru", cue: "Ujung bawah membentuk simpul bulat tertutup" },
      { kana: "ろ", romaji: "ro", cue: "Ujung bawah terbuka polos seperti angka 3" },
    ],
  },
  {
    script: "hiragana",
    chars: [
      { kana: "は", romaji: "ha", cue: "Hanya 1 garis mendatar di kanan" },
      { kana: "ほ", romaji: "ho", cue: "Ada 2 garis mendatar di kanan & tiang tak tembus atas" },
    ],
  },
  {
    script: "katakana",
    chars: [
      { kana: "シ", romaji: "shi", cue: "2 titik bersusun vertikal + garis disapu dari BAWAH ke ATAS" },
      { kana: "ツ", romaji: "tsu", cue: "2 titik sejajar horizontal di atas + garis disapu dari ATAS ke BAWAH" },
    ],
  },
  {
    script: "katakana",
    chars: [
      { kana: "ン", romaji: "n", cue: "1 titik agak mendatar + garis disapu dari BAWAH ke ATAS" },
      { kana: "ソ", romaji: "so", cue: "1 titik tegak di atas + garis disapu dari ATAS ke BAWAH" },
    ],
  },
];
