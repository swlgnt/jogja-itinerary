import type {
  AccommodationInfo,
  ActivityCategory,
  ActivityCheckRecord,
  ActivityItem,
  ActivityOverride,
  CalculatedTicketRow,
  CompanionOption,
  CulinaryPlace,
  CustomActivityItem,
  DaySchedule,
  ResolvedSlotDetails,
  SlotId,
  SlotMeta,
  SlotOption,
  TicketConfig,
  TicketItem,
  TripState,
  TripTip,
} from './types';

export const COMPANION_OPTIONS: readonly CompanionOption[] = [
  'Ayah',
  'Bunda',
  'Gyan',
] as const;

export const ACTIVITY_CATEGORIES: readonly ActivityCategory[] = [
  'Wisata',
  'Makan',
  'Perjalanan',
  'Hotel',
  'Dinas',
  'Opsional',
] as const;

export const SLOT_IDS: readonly SlotId[] = [
  'sun-dinner',
  'sun-late',
  'mon-dinner',
  'tue-dinner',
  'wed-lunch',
  'wed-dinner',
  'wed-late',
  'thu-lunch',
  'thu-dinner',
  'fri-lunch',
] as const;

export const SLOT_META: Record<SlotId, SlotMeta> = {
  'sun-dinner': {
    id: 'sun-dinner',
    label: 'Minggu 20, Makan malam (dekat hotel)',
    dayShort: 'Min 20',
    mealLabel: 'Makan malam',
  },
  'sun-late': {
    id: 'sun-late',
    label: 'Minggu 20, Gudeg / jajan tengah malam (opsional)',
    dayShort: 'Min 20',
    mealLabel: 'Jajan malam',
  },
  'mon-dinner': {
    id: 'mon-dinner',
    label: 'Senin 21, Makan malam (setelah HeHa)',
    dayShort: 'Sen 21',
    mealLabel: 'Makan malam',
  },
  'tue-dinner': {
    id: 'tue-dinner',
    label: 'Selasa 22, Makan malam',
    dayShort: 'Sel 22',
    mealLabel: 'Makan malam',
  },
  'wed-lunch': {
    id: 'wed-lunch',
    label: 'Rabu 23, Makan siang (Borobudur)',
    dayShort: 'Rab 23',
    mealLabel: 'Makan siang',
  },
  'wed-dinner': {
    id: 'wed-dinner',
    label: 'Rabu 23, Makan malam (sekitar Malioboro)',
    dayShort: 'Rab 23',
    mealLabel: 'Makan malam',
  },
  'wed-late': {
    id: 'wed-late',
    label: 'Rabu 23, Jajan malam (opsional)',
    dayShort: 'Rab 23',
    mealLabel: 'Jajan malam',
  },
  'thu-lunch': {
    id: 'thu-lunch',
    label: 'Kamis 24, Makan siang (sekitar UGM)',
    dayShort: 'Kam 24',
    mealLabel: 'Makan siang',
  },
  'thu-dinner': {
    id: 'thu-dinner',
    label: 'Kamis 24, Makan malam (sebelum Ramayana)',
    dayShort: 'Kam 24',
    mealLabel: 'Makan malam',
  },
  'fri-lunch': {
    id: 'fri-lunch',
    label: 'Jumat 25, Makan siang (sebelum pulang)',
    dayShort: 'Jum 25',
    mealLabel: 'Makan siang',
  },
};

export const CULINARY_DB: CulinaryPlace[] = [
  {
    name: 'Warung Makan Sehati (Mangut Beong)',
    menu: 'Mangut beong (ikan beong khas Kali Progo, kuah santan pedas)',
    area: 'Desa Bumen, ± 4 km dari Borobudur',
    hours: 'Cek Google Maps',
    slotsLabel: 'Rabu 23 makan siang',
    notes: 'Kuliner khas Borobudur, berdiri sejak 1996. Minta level pedas sedang untuk anak.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Warung+Makan+Sehati+Bumen+Borobudur',
    inRoute: true,
  },
  {
    name: 'Ayam Pedas Artomoro',
    menu: 'Ayam bakar pedas',
    area: 'Jl. Palagan Tentara Pelajar Km 7,8 No.30s, Sariharjo, Ngaglik',
    hours: '09.00-21.30',
    slotsLabel: 'Rabu 23 makan siang, Kamis 24 makan siang',
    notes: 'Sering antre. Dekat Marina Villa. Hati-hati banyak nama tiruan di Maps.',
    source: "TikTok @mandalatourjogja (ditulis 'Artomo')",
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayam+Pedas+Artomoro+Jalan+Palagan',
    inRoute: true,
  },
  {
    name: 'Gudeg Yu Djum Wijilan 167',
    menu: 'Gudeg kering, krecek, opor ayam kampung, telur',
    area: 'Jl. Wijilan, Kraton (± 1 km dari Titik Nol)',
    hours: 'Cek Google Maps',
    slotsLabel: 'Rabu 23 makan malam',
    notes: 'Gudeg paling legendaris di sentra gudeg Wijilan. Rasanya manis.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gudeg+Yu+Djum+Wijilan+167',
    inRoute: true,
  },
  {
    name: 'The House of Raminten',
    menu: 'Masakan Jawa ala keraton, pelayan berkemben',
    area: 'Jl. FM Noto No.7, Kotabaru',
    hours: '09.00-24.00',
    slotsLabel: 'Minggu 20 makan malam, Rabu 23 makan malam, Kamis 24 makan siang',
    notes: 'Suasana unik, harga terjangkau. Saat libur antreannya panjang.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+House+of+Raminten+Kotabaru',
    inRoute: true,
  },
  {
    name: 'Bakmi Jawa Pak Pele',
    menu: 'Bakmi godog / goreng dimasak di anglo',
    area: 'Pojok tenggara Alun-alun Utara',
    hours: 'Sore-malam',
    slotsLabel: 'Rabu 23 makan malam',
    notes: 'Bisa jalan kaki dari Titik Nol. Masaknya satu per satu, jadi sabar menunggu.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bakmi+Jawa+Pak+Pele+Alun-alun+Utara',
    inRoute: true,
  },
  {
    name: 'Gudeg Sagan',
    menu: 'Gudeg yang tidak terlalu manis, ayam kremes',
    area: 'Jl. Prof. Herman Yohanes No.53, Samirono',
    hours: '08.00-22.30',
    slotsLabel: 'Minggu 20 makan malam, Rabu 23 makan malam, Kamis 24 makan siang',
    notes: 'Pas untuk yang kurang suka gudeg manis. Searah dari kota ke utara.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gudeg+Sagan+Herman+Yohanes',
    inRoute: true,
  },
  {
    name: 'Sop Ronarasa',
    menu: 'Sop kornet kuah susu / kuah bening, sate kulit, saikoro, tempe garit',
    area: 'Jl. Komp. Colombo No.31, Mrican (dekat pertigaan Affandi)',
    hours: 'Cek Google Maps (baru buka)',
    slotsLabel: 'Minggu 20 makan malam, Rabu 23 makan malam, Kamis 24 makan siang',
    notes: 'Daging kornet di-brine 7 hari; ada pilihan ayam & daging, kuah atau kering.',
    source: 'TikTok @melipirkulineran',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sop+Ronarasa+Colombo+Mrican',
    inRoute: true,
  },
  {
    name: 'Sate Ratu',
    menu: 'Sate ayam merah, sate lilit (tanpa bumbu kacang)',
    area: 'Jogja utara (cek lokasi terbaru di Maps)',
    hours: 'Senin-Sabtu, siang-malam (Minggu tutup)',
    slotsLabel: 'Selasa 22 makan malam, Rabu 23 makan malam',
    notes: 'Antre panjang tapi sistemnya rapi. Tidak punya cabang.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sate+Ratu+Jogja',
    inRoute: true,
  },
  {
    name: 'Mediterranea by Kamil',
    menu: 'Steak, pizza, pasta, roti (Prancis/Mediterania, tanpa MSG)',
    area: 'Jl. Tirtodipuran No.24A, Mantrijeron',
    hours: 'Selasa-Minggu 11.00-23.00 (Senin tutup)',
    slotsLabel: 'Selasa 22 makan malam, Rabu 23 makan malam',
    notes: 'Sering penuh, jadi sebaiknya reservasi dulu.',
    source: 'TikTok @lifeatnutrishe',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Mediterranea+Restaurant+by+Kamil+Tirtodipuran',
    inRoute: true,
  },
  {
    name: 'Roka Ramen',
    menu: 'Ramen terjangkau dengan kuah kaya rasa, gyoza',
    area: 'Jl. Sidokabul No.8, Sorosutan, Umbulharjo',
    hours: '± 14.00-24.00 (cek Maps)',
    slotsLabel: 'Senin 21 makan malam, Selasa 22 makan malam, Rabu 23 makan malam',
    notes: 'Ramai anak muda; antre di jam makan.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Roka+Ramen+Sidokabul',
    inRoute: true,
  },
  {
    name: 'Ayam Goreng Tojoyo 3',
    menu: 'Ayam goreng kampung, kol goreng, babat, paru',
    area: 'Jl. Urip Sumoharjo No.133, Klitren',
    hours: 'Cek Google Maps',
    slotsLabel: 'Minggu 20 makan malam, Rabu 23 makan malam',
    notes: 'Legendaris sejak 1983.',
    source: 'TikTok @lifeatnutrishe',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayam+Goreng+Tojoyo+3+Urip+Sumoharjo',
    inRoute: true,
  },
  {
    name: 'Olive Fried Chicken',
    menu: 'Ayam goreng tepung, murah meriah',
    area: 'Banyak cabang di Jogja',
    hours: 'Cek cabang terdekat',
    slotsLabel: 'Minggu 20 makan malam, Rabu 23 makan malam',
    notes: 'Favorit warga lokal; praktis untuk anak.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Olive+Fried+Chicken',
    inRoute: true,
  },
  {
    name: 'Pawon Tempuran',
    menu: 'Rahang tuna bakar, lodeh salmon, ayam taliwang',
    area: 'Jl. Plataran No.9, Bangunjiwo, Kasihan, Bantul',
    hours: 'Cek Google Maps',
    slotsLabel: 'Selasa 22 makan malam, Rabu 23 makan malam',
    notes: "Resto keluarga 'hidden gem'. Lokasinya di barat daya kota.",
    source: 'TikTok @lifeatnutrishe',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pawon+Tempuran+Bangunjiwo',
    inRoute: true,
  },
  {
    name: 'Ayom Jogja',
    menu: 'Masakan Indonesia, resto view sawah ala Ubud',
    area: 'Sukunan, Banyuraden, Gamping',
    hours: 'Cek Google Maps',
    slotsLabel: 'Selasa 22 makan malam, Rabu 23 makan malam',
    notes: 'Tenang & estetik, cocok untuk keluarga. Harga premium.',
    source: 'TikTok @mandalatourjogja & TikTok @lifeatnutrishe',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayom+Jogja+Sukunan+Gamping',
    inRoute: true,
  },
  {
    name: 'Kandang Ingkung Resto & Kopi',
    menu: 'Ingkung, ayam garang asem dalam bambu',
    area: 'Jitengan, Balecatur, Gamping',
    hours: 'Cek Google Maps',
    slotsLabel: 'Selasa 22 makan malam, Rabu 23 makan malam',
    notes: 'Suasana kebun. Kopinya bayar seikhlasnya.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kandang+Ingkung+Resto+Kopi+Balecatur',
    inRoute: true,
  },
  {
    name: 'Sate Klathak Pak Bari',
    menu: 'Sate klathak (kambing tusuk jeruji besi), tongseng',
    area: 'Dalam Pasar Wonokromo, Imogiri Timur, Bantul',
    hours: 'Sore-malam',
    slotsLabel: 'Senin 21 makan malam, Rabu 23 makan malam',
    notes: 'Legendaris, tapi lokasinya jauh di selatan (berlawanan arah dengan villa).',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sate+Klathak+Pak+Bari+Wonokromo',
    inRoute: true,
  },
  {
    name: 'Angkringan Kopi Joss Lik Man',
    menu: 'Kopi joss (kopi + arang), nasi kucing, sate-satean',
    area: 'Utara Stasiun Tugu',
    hours: 'Sore-malam',
    slotsLabel: 'Minggu 20 gudeg / jajan tengah malam, Rabu 23 jajan malam',
    notes: 'Jajan malam khas Jogja, dekat Malioboro.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Angkringan+Kopi+Joss+Lik+Man',
    inRoute: true,
  },
  {
    name: 'Cilo Hai',
    menu: 'Jajanan viral',
    area: 'Bantul (cek lokasi di Maps)',
    hours: 'Cek Google Maps',
    slotsLabel: 'Rabu 23 jajan malam',
    notes: 'Lokasi & jam buka belum bisa dipastikan dari sumber online.',
    source: 'TikTok @liburanpertama',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cilo+Hai+Bantul',
    inRoute: true,
  },
  {
    name: 'Preksu Deresan (dekat UGM)',
    menu: 'Ayam geprek + es susu aneka rasa; topping keju, mentai, barbeque bakar',
    area: 'Jl. Tapak Dara, Deresan, Caturtunggal (selatan Masjid Nurul Asri)',
    hours: 'Sen-Kam 10.00-21.00; Jum 13.00-21.30; Sab-Min 10.00-21.30 (cek ulang)',
    slotsLabel: 'Kamis 24 makan siang',
    notes: 'Preksu = geprek & susu, favorit mahasiswa. Cabang terdekat ke UGM.',
    source: 'Permintaan keluarga',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Preksu+Deresan+Tapak+Dara',
    inRoute: true,
  },
  {
    name: 'Preksu Pandega Martha',
    menu: 'Ayam geprek + es susu aneka rasa',
    area: 'Jl. Pandega Martha No.181 (utara UGM, dekat Jl. Kaliurang)',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan siang',
    notes: 'Cabang Preksu lain, dekat jalur dari Kaliurang.',
    source: 'Permintaan keluarga',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Preksu+Pandega+Martha',
    inRoute: true,
  },
  {
    name: 'Preksu Colombo',
    menu: 'Ayam geprek + es susu; topping keju, mentai, barbeque bakar',
    area: 'Jl. Samirono Baru No.1C, Colombo (dekat UNY)',
    hours: '± 10.00-21.00 (cek Maps)',
    slotsLabel: 'Minggu 20 makan malam',
    notes: 'Preksu = geprek & susu, favorit mahasiswa.',
    source: 'Permintaan keluarga',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Preksu+Colombo+Samirono+Baru',
    inRoute: true,
  },
  {
    name: 'Gudeg Pawon',
    menu: 'Gudeg basah, diambil langsung di dapur',
    area: 'Jl. Janturan UH/IV No.36, Warungboto',
    hours: '± 21.30-24.00',
    slotsLabel: 'Minggu 20 gudeg / jajan tengah malam',
    notes: 'Pengalaman makan di dapur rumah warga. Antre sejak sebelum buka.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gudeg+Pawon+Janturan',
    inRoute: true,
  },
  {
    name: 'Bakmi Jowo Mbah Gito',
    menu: 'Bakmi godog/goreng dimasak di anglo, telur bebek',
    area: 'Jl. Nyi Ageng Nis No.9, Rejowinangun, Kotagede',
    hours: '11.00-21.00',
    slotsLabel: 'Senin 21 makan malam, Selasa 22 makan malam',
    notes: 'Rumah kayu khas Jawa, kadang ada wayang. Dimasak satu per satu, jadi sabar.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bakmi+Jowo+Mbah+Gito+Kotagede',
    inRoute: true,
  },
  {
    name: 'Warung Kopi Klotok',
    menu: 'Sayur lodeh, telur dadar krispi, pisang goreng, kopi klotok',
    area: 'Jl. Kaliurang Km 16, Pakem',
    hours: '07.00-21.30',
    slotsLabel: 'Kamis 24 makan siang',
    notes: 'Di pinggir sawah. Antre bisa sampai 1 jam saat libur.',
    source: 'TikTok @mandalatourjogja & riset',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Warung+Kopi+Klotok+Pakem',
    inRoute: true,
  },
  {
    name: 'Ayam Goreng Kampung Kasmo',
    menu: 'Ayam goreng Kalasan',
    area: 'Kalasan, Jl. Jogja-Solo',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan siang, Jumat 25 makan siang',
    notes: 'Kalasan adalah asal ayam goreng Kalasan.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayam+Goreng+Kampung+Kasmo+Kalasan',
    inRoute: true,
  },
  {
    name: 'Omah Eyang Resto',
    menu: 'Ayam ingkung, masakan Jawa & Chinese',
    area: '± 2 km dari Candi Prambanan',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan malam, Jumat 25 makan siang',
    notes: 'Rumah joglo, taman & kolam, parkir luas.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Omah+Eyang+Resto+Prambanan',
    inRoute: true,
  },
  {
    name: 'The Tree Restaurant by Amaranta',
    menu: 'Masakan Indonesia',
    area: '± 2,6 km dari Candi Prambanan',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan malam',
    notes: 'Rating tinggi di TripAdvisor.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Tree+Restaurant+by+Amaranta+Prambanan',
    inRoute: true,
  },
  {
    name: 'Pawon Prambanan',
    menu: 'Masakan Indonesia',
    area: '± 2,8 km dari Candi Prambanan',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan malam, Jumat 25 makan siang',
    notes: '',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pawon+Prambanan',
    inRoute: true,
  },
  {
    name: 'Abhayagiri Restaurant',
    menu: 'Masakan Indonesia & internasional',
    area: 'Di area Sumberwatu Heritage Resort',
    hours: 'Sen-Jum 10.00-21.00; Sab-Min 10.00-22.00',
    slotsLabel: 'Kamis 24 makan malam, Jumat 25 makan siang',
    notes: 'View Candi Prambanan & Merapi dari bukit. Harga premium.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Abhayagiri+Restaurant+Sumberwatu',
    inRoute: true,
  },
  {
    name: 'Sate Kambing Muda Ki Doel',
    menu: 'Sate & tongseng kambing muda',
    area: 'Dekat Candi Sojiwan, Prambanan',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan malam, Jumat 25 makan siang',
    notes: 'Pilihan lebih hemat dekat resort.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sate+Kambing+Muda+Ki+Doel+Prambanan',
    inRoute: true,
  },
  {
    name: 'Wedang Kopi Prambanan',
    menu: 'Aneka menu rumahan, mulai ± Rp7 ribu',
    area: 'Jl. Prambanan-Manisrenggo No.16, Klaten',
    hours: 'Cek Google Maps',
    slotsLabel: 'Kamis 24 makan malam, Jumat 25 makan siang',
    notes: 'Suasana sawah, murah, cocok untuk keluarga.',
    source: 'Riset (artikel & portal wisata)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Wedang+Kopi+Prambanan',
    inRoute: true,
  },
  {
    name: 'Mangut Lele Mbah Marto',
    menu: 'Mangut lele asap, gudeg, krecek',
    area: 'Ngireng-ireng, Panggungharjo, Sewon, Bantul',
    hours: '± 09.30-16.00',
    slotsLabel: 'Belum masuk rute',
    notes: 'BELUM MASUK RUTE: hanya buka siang & lokasinya di selatan.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Mangut+Lele+Mbah+Marto+Sewon',
    inRoute: false,
  },
  {
    name: 'Soto Pak Sholeh Al-Barokah',
    menu: 'Soto sapi kuah bening, babat, gepuk',
    area: 'Jl. Wiratama No.84, Tegalrejo',
    hours: '06.30-15.00',
    slotsLabel: 'Belum masuk rute',
    notes: 'BELUM MASUK RUTE: tutup sore & lokasinya di barat kota.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Soto+Pak+Sholeh+Al+Barokah+Wiratama',
    inRoute: false,
  },
  {
    name: 'Ayam Jawa Mbah Cemplung',
    menu: 'Ayam kampung goreng basah jumbo, sambal bawang',
    area: 'Kasihan, Bantul',
    hours: '± 08.00-17.00',
    slotsLabel: 'Belum masuk rute',
    notes: 'BELUM MASUK RUTE: tutup sore & lokasinya di barat daya.',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayam+Goreng+Mbah+Cemplung+Kasihan',
    inRoute: false,
  },
  {
    name: 'Laut Timor (Ikan Bakar)',
    menu: 'Ikan bakar',
    area: 'Belum terverifikasi',
    hours: 'Cek Google Maps',
    slotsLabel: 'Belum masuk rute',
    notes: 'BELUM MASUK RUTE: alamat belum bisa dipastikan.',
    source: 'TikTok @lifeatnutrishe',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Laut+Timor+ikan+bakar+Yogyakarta',
    inRoute: false,
  },
  {
    name: 'Ayam Goreng Mbah Tumbu',
    menu: 'Ayam kampung jumbo',
    area: 'Gunungkidul',
    hours: 'Cek Google Maps',
    slotsLabel: 'Belum masuk rute',
    notes: 'BELUM MASUK RUTE: lokasinya jauh (Gunungkidul).',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ayam+Goreng+Mbah+Tumbu+Gunungkidul',
    inRoute: false,
  },
  {
    name: 'Sego Berkat Bu Tiwi Tan Tlogo',
    menu: 'Nasi berkat bungkus daun jati',
    area: 'Gunungkidul',
    hours: 'Cek Google Maps',
    slotsLabel: 'Belum masuk rute',
    notes: 'BELUM MASUK RUTE: lokasinya jauh (Gunungkidul).',
    source: 'TikTok @mandalatourjogja',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sego+Berkat+Bu+Tiwi+Tan+Tlogo',
    inRoute: false,
  },
  {
    name: 'Lewati (tidak jajan)',
    menu: '-',
    area: '-',
    hours: '-',
    slotsLabel: 'Minggu 20 gudeg / jajan tengah malam, Rabu 23 jajan malam',
    notes: '-',
    source: '-',
    mapsUrl: '',
    inRoute: true,
    isSkipOption: true,
  },
];

export const CULINARY_MAP: Record<string, CulinaryPlace> = Object.fromEntries(
  CULINARY_DB.map((place) => [place.name, place])
);

export const SLOT_OPTIONS: Record<SlotId, SlotOption[]> = {
  'sun-dinner': [
    { placeName: 'Preksu Colombo', routeNote: '< 1 km dari hotel, bisa jalan kaki' },
    { placeName: 'Sop Ronarasa', routeNote: '± 1 km dari hotel' },
    { placeName: 'Gudeg Sagan', routeNote: '± 1 km dari hotel' },
    { placeName: 'Ayam Goreng Tojoyo 3', routeNote: '± 2-3 km dari hotel' },
    { placeName: 'The House of Raminten', routeNote: '± 3 km dari hotel (Kotabaru)' },
    { placeName: 'Olive Fried Chicken', routeNote: 'Pilih cabang terdekat' },
  ],
  'sun-late': [
    { placeName: 'Gudeg Pawon', routeNote: '± 5 km dari hotel (± 15 menit)' },
    { placeName: 'Angkringan Kopi Joss Lik Man', routeNote: '± 4 km dari hotel' },
    { placeName: 'Lewati (tidak jajan)', routeNote: 'Istirahat di hotel' },
  ],
  'mon-dinner': [
    { placeName: 'Sate Klathak Pak Bari', routeNote: '± 20 km dari HeHa (± 35 menit)' },
    { placeName: 'Bakmi Jowo Mbah Gito', routeNote: '± 15 km dari HeHa, searah pulang' },
    { placeName: 'Roka Ramen', routeNote: '± 17 km dari HeHa, searah pulang' },
  ],
  'tue-dinner': [
    { placeName: 'Bakmi Jowo Mbah Gito', routeNote: '± 7 km dari hotel (± 20 menit)' },
    { placeName: 'Mediterranea by Kamil', routeNote: '± 6 km dari hotel (± 20 menit); reservasi' },
    { placeName: 'Roka Ramen', routeNote: '± 6 km dari hotel (± 20 menit)' },
    { placeName: 'Sate Ratu', routeNote: 'Jogja utara (cek lokasi); Selasa buka' },
    { placeName: 'Pawon Tempuran', routeNote: '± 12 km dari hotel (± 30 menit)' },
    { placeName: 'Ayom Jogja', routeNote: '± 10 km dari hotel (± 25 menit)' },
    { placeName: 'Kandang Ingkung Resto & Kopi', routeNote: '± 14 km dari hotel (± 30 menit)' },
  ],
  'wed-lunch': [
    { placeName: 'Warung Makan Sehati (Mangut Beong)', routeNote: '± 10 menit dari Borobudur, searah' },
    { placeName: 'Ayam Pedas Artomoro', routeNote: 'Makan siang telat (± 14.30). Lewat Jl. Palagan, ± 10 menit sebelum villa' },
  ],
  'wed-dinner': [
    { placeName: 'Gudeg Yu Djum Wijilan 167', routeNote: '± 1 km dari Titik Nol, paling dekat' },
    { placeName: 'Bakmi Jawa Pak Pele', routeNote: 'Alun-alun Utara, jalan kaki dari Titik Nol' },
    { placeName: 'The House of Raminten', routeNote: 'Kotabaru, ± 10 menit, searah pulang ke utara' },
    { placeName: 'Gudeg Sagan', routeNote: 'Samirono, ± 15 menit, searah pulang ke villa' },
    { placeName: 'Sop Ronarasa', routeNote: 'Mrican, ± 15 menit, searah pulang ke villa' },
    { placeName: 'Sate Ratu', routeNote: 'Jogja utara (cek lokasi). Rabu buka' },
    { placeName: 'Mediterranea by Kamil', routeNote: 'Tirtodipuran, ± 10 menit ke selatan; reservasi dulu' },
    { placeName: 'Roka Ramen', routeNote: 'Umbulharjo, ± 15 menit ke tenggara; antre' },
    { placeName: 'Ayam Goreng Tojoyo 3', routeNote: 'Jl. Urip Sumoharjo, ± 10 menit ke timur' },
    { placeName: 'Olive Fried Chicken', routeNote: 'Pilih cabang terdekat, paling hemat' },
    { placeName: 'Pawon Tempuran', routeNote: 'Bantul, ± 25 menit memutar; cek jam tutup' },
    { placeName: 'Ayom Jogja', routeNote: 'Gamping, ± 20-25 menit memutar; cek jam tutup' },
    { placeName: 'Kandang Ingkung Resto & Kopi', routeNote: 'Gamping, ± 25 menit memutar; cek jam tutup' },
    { placeName: 'Sate Klathak Pak Bari', routeNote: 'Bantul, ± 30 menit ke selatan; jauh dari villa' },
  ],
  'wed-late': [
    { placeName: 'Angkringan Kopi Joss Lik Man', routeNote: 'Utara Stasiun Tugu, dekat Malioboro' },
    { placeName: 'Cilo Hai', routeNote: 'Bantul; cek lokasi dulu di Maps' },
    { placeName: 'Lewati (tidak jajan)', routeNote: 'Langsung pulang ke villa' },
  ],
  'thu-lunch': [
    { placeName: 'Sop Ronarasa', routeNote: 'Mrican, ± 5-10 menit dari UGM' },
    { placeName: 'Preksu Deresan (dekat UGM)', routeNote: '± 5 menit dari UGM' },
    { placeName: 'Preksu Pandega Martha', routeNote: '± 5 menit dari UGM (sisi utara)' },
    { placeName: 'Gudeg Sagan', routeNote: 'Samirono, ± 5 menit dari UGM' },
    { placeName: 'The House of Raminten', routeNote: 'Kotabaru, ± 10 menit dari UGM' },
    { placeName: 'Warung Kopi Klotok', routeNote: 'Pakem, SEBELUM UGM: makan lebih awal (± 10.45), sesudahnya UGM' },
    { placeName: 'Ayam Pedas Artomoro', routeNote: 'Jl. Palagan, ± 15 menit dari UGM' },
    { placeName: 'Ayam Goreng Kampung Kasmo', routeNote: 'Kalasan, dekat Prambanan: makan sesudah UGM (± 13.15)' },
  ],
  'thu-dinner': [
    { placeName: 'Omah Eyang Resto', routeNote: '± 5-10 menit dari Prambanan' },
    { placeName: 'The Tree Restaurant by Amaranta', routeNote: '± 2,6 km dari Prambanan' },
    { placeName: 'Pawon Prambanan', routeNote: '± 2,8 km dari Prambanan' },
    { placeName: 'Sate Kambing Muda Ki Doel', routeNote: 'Dekat Candi Sojiwan, ± 5 menit' },
    { placeName: 'Wedang Kopi Prambanan', routeNote: '± 2,3 km (Klaten), hemat' },
    { placeName: 'Abhayagiri Restaurant', routeNote: 'Di resort; perlu bolak-balik, makan sebelum 18.30' },
  ],
  'fri-lunch': [
    { placeName: 'Abhayagiri Restaurant', routeNote: 'Di area resort, tanpa pindah mobil' },
    { placeName: 'Ayam Goreng Kampung Kasmo', routeNote: 'Kalasan, ± 10-15 menit ke barat' },
    { placeName: 'Omah Eyang Resto', routeNote: '± 10 menit' },
    { placeName: 'Sate Kambing Muda Ki Doel', routeNote: '± 5 menit' },
    { placeName: 'Wedang Kopi Prambanan', routeNote: '± 10 menit, searah ke timur' },
    { placeName: 'Pawon Prambanan', routeNote: '± 10 menit' },
  ],
};

export const ITINERARY_DAYS: DaySchedule[] = [
  {
    id: 'sun-20',
    dateIso: '2026-12-20',
    shortLabel: 'Min 20',
    fullDateLabel: 'Minggu, 20 Desember 2026',
    theme: 'Perjalanan Malang ke Jogja, malam santai',
    stayLabel: 'Inap: PORTA by Ambarrukmo',
    activities: [
      {
        id: 'sun-1',
        time: '10:00-17:00',
        title: 'Berangkat dari Malang ke Jogja',
        category: 'Perjalanan',
        location: 'Tol Trans Jawa',
        durationOrRoute: '± 6-7 jam',
        distanceFromPrevious: '± 350 km (Malang ke Jogja)',
        notes: 'Istirahat di rest area. Jam berangkat 10.00-11.00.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=PORTA+by+Ambarrukmo+Yogyakarta',
      },
      {
        id: 'sun-2',
        time: '± 17:00-18:30',
        title: 'Tiba, check-in & istirahat',
        category: 'Hotel',
        location: 'PORTA by Ambarrukmo (dekat UGM & UNY)',
        durationOrRoute: 'Check-in 14:00-24:00',
        distanceFromPrevious: '-',
        notes: 'Lokasinya di area Colombo/Samirono, bukan di Plaza Ambarrukmo.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=PORTA+by+Ambarrukmo+Yogyakarta',
      },
      {
        id: 'sun-3',
        time: '19:00-20:00',
        title: 'Makan malam',
        category: 'Makan',
        slotId: 'sun-dinner',
      },
      {
        id: 'sun-4',
        time: '21:30-23:00',
        title: '(Opsional) Gudeg / jajan tengah malam',
        category: 'Opsional',
        slotId: 'sun-late',
      },
      {
        id: 'sun-5',
        time: '23:00',
        title: 'Kembali ke hotel & istirahat',
        category: 'Perjalanan',
        location: 'PORTA by Ambarrukmo',
        distanceFromPrevious: '± 0-5 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=PORTA+by+Ambarrukmo+Yogyakarta',
      },
    ],
  },
  {
    id: 'mon-21',
    dateIso: '2026-12-21',
    shortLabel: 'Sen 21',
    fullDateLabel: 'Senin, 21 Desember 2026',
    theme: 'Dinas, malamnya city lights & sate klathak',
    stayLabel: 'Inap: PORTA by Ambarrukmo',
    activities: [
      {
        id: 'mon-1',
        time: 'Pagi-sore',
        title: 'Agenda dinas',
        category: 'Dinas',
        location: 'Sesuai lokasi acara',
        distanceFromPrevious: '-',
      },
      {
        id: 'mon-2',
        time: '17:00-17:45',
        title: 'Berangkat ke Patuk',
        category: 'Perjalanan',
        location: 'Jl. Wonosari ke Patuk',
        durationOrRoute: '± 40-45 menit',
        distanceFromPrevious: '± 22 km dari hotel',
        notes: 'Berangkat tepat waktu supaya masih dapat sunset.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=HeHa+Sky+View+Patuk',
      },
      {
        id: 'mon-3',
        time: '17:45-19:30',
        title: 'Sunset & pemandangan lampu Kota Jogja dari bukit',
        category: 'Wisata',
        location: 'HeHa Sky View, Jl. Dlingo-Patuk No.2',
        durationOrRoute: '± 1,5-2 jam',
        distanceFromPrevious: '-',
        notes: 'Buka 10.00-21.00. Banyak spot foto, tiket murah. Bawa jaket tipis.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=HeHa+Sky+View+Patuk',
      },
      {
        id: 'mon-4',
        time: '20:00-21:00',
        title: 'Makan malam',
        category: 'Makan',
        slotId: 'mon-dinner',
      },
      {
        id: 'mon-5',
        time: '21:15',
        title: 'Kembali ke hotel',
        category: 'Perjalanan',
        location: 'PORTA by Ambarrukmo',
        durationOrRoute: '± 30-40 menit',
        distanceFromPrevious: '± 15 km',
        notes: 'Mediterranea tutup hari Senin, jadi disimpan untuk Selasa.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=PORTA+by+Ambarrukmo+Yogyakarta',
      },
    ],
  },
  {
    id: 'tue-22',
    dateIso: '2026-12-22',
    shortLabel: 'Sel 22',
    fullDateLabel: 'Selasa, 22 Desember 2026',
    theme: 'Dinas, malamnya kuliner',
    stayLabel: 'Inap: PORTA by Ambarrukmo',
    activities: [
      {
        id: 'tue-1',
        time: 'Pagi-sore',
        title: 'Agenda dinas',
        category: 'Dinas',
        location: 'Sesuai lokasi acara',
        distanceFromPrevious: '-',
      },
      {
        id: 'tue-2',
        time: '19:00-20:30',
        title: 'Makan malam',
        category: 'Makan',
        slotId: 'tue-dinner',
      },
      {
        id: 'tue-3',
        time: '20:30-21:30',
        title: '(Opsional) Jalan-jalan area kafe Prawirotaman (kalau pilih Mediterranea)',
        category: 'Opsional',
        location: 'Jl. Prawirotaman',
        durationOrRoute: '± 1 jam',
        distanceFromPrevious: '± 1 km dari Tirtodipuran',
        notes: 'Dekat Tirtodipuran, bisa jalan kaki.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jalan+Prawirotaman+Yogyakarta',
      },
      {
        id: 'tue-4',
        time: '22:00',
        title: 'Kembali ke hotel',
        category: 'Perjalanan',
        location: 'PORTA by Ambarrukmo',
        durationOrRoute: '± 20 menit',
        distanceFromPrevious: '± 6-7 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=PORTA+by+Ambarrukmo+Yogyakarta',
      },
    ],
  },
  {
    id: 'wed-23',
    dateIso: '2026-12-23',
    shortLabel: 'Rab 23',
    fullDateLabel: 'Rabu, 23 Desember 2026',
    theme: 'Borobudur & Malioboro',
    stayLabel: 'Inap: Marina Villa 1, Ngaglik',
    activities: [
      {
        id: 'wed-1',
        time: '08:00',
        title: 'Berangkat dari kota menuju Borobudur (sudah sarapan di hotel)',
        category: 'Perjalanan',
        location: 'Candi Borobudur, Magelang',
        durationOrRoute: '± 1-1,5 jam',
        distanceFromPrevious: '± 42 km dari pusat kota',
        notes: 'Semua dewasa wajib bawa KTP asli. Tiket sebaiknya sudah dibeli online.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Candi+Borobudur',
      },
      {
        id: 'wed-2',
        time: '09:30-12:30',
        title: 'Jelajah Candi Borobudur: naik struktur candi, pelataran, Museum Karmawibhangga',
        category: 'Wisata',
        location: 'Taman Wisata Candi Borobudur',
        durationOrRoute: '± 3 jam',
        distanceFromPrevious: '-',
        notes: 'Pilih sesi naik candi sekitar 10:00. Wajib pakai sandal upanat dari pengelola. Bawa topi & payung.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Candi+Borobudur',
      },
      {
        id: 'wed-3',
        time: '12:45-13:45',
        title: 'Makan siang',
        category: 'Makan',
        slotId: 'wed-lunch',
      },
      {
        id: 'wed-4',
        time: '14:00-14:40',
        title: 'Mampir Candi Mendut (bisa sekalian Candi Pawon)',
        category: 'Wisata',
        location: 'Candi Mendut, Mungkid',
        durationOrRoute: '± 30-40 menit',
        distanceFromPrevious: '± 3-5 km',
        notes: 'Searah jalan pulang, kunjungan singkat.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Candi+Mendut',
      },
      {
        id: 'wed-5',
        time: '14:40-16:00',
        title: 'Perjalanan ke penginapan',
        category: 'Perjalanan',
        location: 'Marina Villa 1, Ngaglik, Sleman',
        durationOrRoute: '± 1-1,25 jam',
        distanceFromPrevious: '± 40 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Marina+Villa+1+Ngaglik',
      },
      {
        id: 'wed-6',
        time: '16:00-17:30',
        title: 'Check-in, istirahat, berenang di private pool',
        category: 'Hotel',
        location: 'Marina Villa 1',
        durationOrRoute: 'Check-in mulai 14:00',
        distanceFromPrevious: '-',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Marina+Villa+1+Ngaglik',
      },
      {
        id: 'wed-7',
        time: '17:30',
        title: 'Berangkat ke Malioboro',
        category: 'Perjalanan',
        location: 'Taman Parkir Abu Bakar Ali',
        durationOrRoute: '± 30-45 menit saat libur',
        distanceFromPrevious: '± 11 km',
        notes: 'Parkir di Abu Bakar Ali, lalu jalan kaki ke Malioboro.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Taman+Parkir+Abu+Bakar+Ali+Yogyakarta',
      },
      {
        id: 'wed-8',
        time: '18:15-19:30',
        title: 'Jalan-jalan Malioboro, Teras Malioboro, Titik Nol Kilometer; beli oleh-oleh bakpia',
        category: 'Wisata',
        location: 'Jl. Malioboro',
        durationOrRoute: '± 1,5 jam',
        distanceFromPrevious: 'Jalan kaki dari parkir',
        notes: 'Malam sebelum Natal pasti ramai, jadi tentukan titik kumpul. Bakpia bisa dibeli di sentra Pathuk.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jalan+Malioboro',
      },
      {
        id: 'wed-9',
        time: '19:45-20:45',
        title: 'Makan malam',
        category: 'Makan',
        slotId: 'wed-dinner',
      },
      {
        id: 'wed-10',
        time: '20:45-21:30',
        title: '(Opsional) Jajan malam',
        category: 'Opsional',
        slotId: 'wed-late',
      },
      {
        id: 'wed-11',
        time: '21:30',
        title: 'Kembali ke villa',
        category: 'Perjalanan',
        location: 'Marina Villa 1',
        durationOrRoute: '± 30 menit',
        distanceFromPrevious: '± 11-13 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Marina+Villa+1+Ngaglik',
      },
    ],
  },
  {
    id: 'thu-24',
    dateIso: '2026-12-24',
    shortLabel: 'Kam 24',
    fullDateLabel: 'Kamis, 24 Desember 2026',
    theme: 'Kaliurang, UGM, Prambanan & Ramayana',
    stayLabel: 'Inap: Sumberwatu Heritage Resort',
    activities: [
      {
        id: 'thu-1',
        time: '07:00-07:45',
        title: 'Sarapan di villa',
        category: 'Makan',
        location: 'Marina Villa 1',
        durationOrRoute: '± 45 menit',
        distanceFromPrevious: '-',
        notes: 'Sarapan sudah termasuk.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Marina+Villa+1+Ngaglik',
      },
      {
        id: 'thu-2',
        time: '07:45-08:30',
        title: 'Check-out & berangkat ke Kaliurang',
        category: 'Perjalanan',
        location: 'Kaliurang, lereng Merapi',
        durationOrRoute: '± 30-40 menit (jalan menanjak)',
        distanceFromPrevious: '± 15 km',
        notes: 'Semua barang dibawa karena hari ini langsung pindah ke Prambanan.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Museum+Ullen+Sentalu',
      },
      {
        id: 'thu-3',
        time: '08:30-10:00',
        title: 'Museum Ullen Sentalu: museum budaya & sejarah keraton Jawa (tur berpemandu)',
        category: 'Wisata',
        location: 'Jl. Boyong Km 25, Kaliurang',
        durationOrRoute: '± 1-1,5 jam',
        distanceFromPrevious: '-',
        notes: 'Buka Selasa-Minggu 08.30-16.00 (Senin tutup). Tiket hanya dijual di loket. Datang saat buka.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Museum+Ullen+Sentalu',
      },
      {
        id: 'thu-4',
        time: '10:00-10:30',
        title: '(Opsional) Taman Wisata Kaliurang: udara sejuk & view Merapi bila cerah',
        category: 'Opsional',
        location: 'Kaliurang',
        durationOrRoute: '± 30 menit',
        distanceFromPrevious: '± 1 km',
        notes: 'Bawa jaket tipis. Boleh dilewati supaya lebih santai di UGM.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Taman+Wisata+Kaliurang',
      },
      {
        id: 'thu-5',
        time: '10:30-11:15',
        title: 'Turun ke kampus UGM',
        category: 'Perjalanan',
        location: 'Universitas Gadjah Mada, Bulaksumur',
        durationOrRoute: '± 45 menit lewat Jl. Kaliurang (searah)',
        distanceFromPrevious: '± 22 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Universitas+Gadjah+Mada+Bulaksumur',
      },
      {
        id: 'thu-6',
        time: '11:15-12:15',
        title: 'Kunjungan kampus UGM: Gedung Pusat (Balairung), Grha Sabha Pramana, Boulevard, Masjid Kampus UGM',
        category: 'Wisata',
        location: 'Bulaksumur, Caturtunggal, Sleman',
        durationOrRoute: '± 1 jam',
        distanceFromPrevious: '-',
        notes: '24 Des masa libur, jadi kampus relatif sepi & enak untuk foto. Patuhi rambu parkir & area kampus.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gedung+Pusat+UGM+Balairung',
      },
      {
        id: 'thu-7',
        time: '12:15-13:15',
        title: 'Makan siang',
        category: 'Makan',
        slotId: 'thu-lunch',
      },
      {
        id: 'thu-8',
        time: '13:15-14:15',
        title: 'Perjalanan ke Prambanan',
        category: 'Perjalanan',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: '± 45-60 menit (Jl. Jogja-Solo)',
        distanceFromPrevious: '± 20 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
      {
        id: 'thu-9',
        time: '14:15-15:00',
        title: 'Check-in & istirahat sebentar',
        category: 'Hotel',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: 'Check-in mulai 14:00',
        distanceFromPrevious: '-',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
      {
        id: 'thu-10',
        time: '15:00-17:00',
        title: 'Jelajah Candi Prambanan + Candi Sewu (satu kompleks)',
        category: 'Wisata',
        location: 'Candi Prambanan',
        durationOrRoute: '± 2 jam',
        distanceFromPrevious: '± 2 km dari resort',
        notes: 'Sore lebih adem & bagus untuk foto. Sewa sepeda / kereta keliling. Mulai 24 Des ada acara seni Natal-Tahun Baru, jadi akan ramai.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Candi+Prambanan',
      },
      {
        id: 'thu-11',
        time: '17:15-18:30',
        title: 'Makan malam',
        category: 'Makan',
        slotId: 'thu-dinner',
      },
      {
        id: 'thu-12',
        time: '18:45-19:15',
        title: 'Menuju Panggung Terbuka Ramayana (Open Air Theater)',
        category: 'Perjalanan',
        location: 'Kompleks Candi Prambanan',
        durationOrRoute: '± 10 menit',
        distanceFromPrevious: '± 2-3 km',
        notes: 'Datang 30 menit sebelum mulai.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ramayana+Ballet+Prambanan',
      },
      {
        id: 'thu-13',
        time: '19:30-21:00',
        title: 'Nonton Sendratari Ramayana',
        category: 'Wisata',
        location: 'Open Air Theater Prambanan',
        durationOrRoute: '± 1,5 jam',
        distanceFromPrevious: '-',
        notes: 'Ada pertunjukan hari Kamis. VIP tidak dijual Nov-Des 2026. Panggung outdoor, jadi bawa jas hujan tipis.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ramayana+Ballet+Prambanan',
      },
      {
        id: 'thu-14',
        time: '21:15',
        title: 'Kembali ke resort',
        category: 'Perjalanan',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: '± 10 menit',
        distanceFromPrevious: '± 2-3 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
    ],
  },
  {
    id: 'fri-25',
    dateIso: '2026-12-25',
    shortLabel: 'Jum 25',
    fullDateLabel: 'Jumat, 25 Desember 2026',
    theme: 'Tebing Breksi & pulang',
    stayLabel: 'Check-out Sumberwatu Heritage Resort',
    activities: [
      {
        id: 'fri-1',
        time: '05:30',
        title: '(Opsional) Menikmati sunrise & Merapi dari resort',
        category: 'Opsional',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: '± 30 menit',
        distanceFromPrevious: '-',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
      {
        id: 'fri-2',
        time: '07:00-08:15',
        title: 'Sarapan di resort',
        category: 'Makan',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: '± 1 jam',
        distanceFromPrevious: '-',
        notes: 'Cek apakah sarapan termasuk paket kamar.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
      {
        id: 'fri-3',
        time: '08:30-10:00',
        title: 'Tebing Breksi: tebing batu berukir, amfiteater & spot foto',
        category: 'Wisata',
        location: 'Tebing Breksi, Sambirejo',
        durationOrRoute: '± 5 menit dari resort; ± 1,5 jam',
        distanceFromPrevious: '± 1,5 km',
        notes: 'Datang pagi sebelum panas & ramai. Alternatif: Candi Ratu Boko (± 800 m) atau Candi Plaosan.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tebing+Breksi',
      },
      {
        id: 'fri-4',
        time: '10:15-11:45',
        title: 'Kembali ke resort: berenang, kemas barang',
        category: 'Hotel',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: '± 1,5 jam',
        distanceFromPrevious: '± 1,5 km',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
      {
        id: 'fri-5',
        time: '11:45',
        title: 'Check-out',
        category: 'Hotel',
        location: 'Sumberwatu Heritage Resort',
        durationOrRoute: 'Batas check-out 12:00',
        distanceFromPrevious: '-',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
      },
      {
        id: 'fri-6',
        time: '12:00-13:15',
        title: 'Makan siang',
        category: 'Makan',
        slotId: 'fri-lunch',
      },
      {
        id: 'fri-7',
        time: '13:30',
        title: 'Selesai: perjalanan pulang ke Malang',
        category: 'Perjalanan',
        location: 'Prambanan ke Malang',
        durationOrRoute: '± 6-7 jam',
        distanceFromPrevious: '± 330 km',
        notes: 'Resort sudah di sisi timur Jogja, dekat Jl. Jogja-Solo / akses tol.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kota+Malang',
      },
    ],
  },
];

export const TICKET_ITEMS: TicketItem[] = [
  {
    id: 'borobudur-pelataran',
    name: 'Borobudur, tiket pelataran',
    defaultAdultPrice: 50000,
    defaultChildPrice: 25000,
    unit: 'per orang',
    notes: 'Metro TV, 29 Des 2025 (domestik; wajib KTP asli). Beli di ticket.borobudurpark.com / borobudur.injourneydestination.id',
    borobudurMode: 'courtyard',
  },
  {
    id: 'borobudur-naik',
    name: 'Borobudur, tiket naik candi',
    defaultAdultPrice: 120000,
    defaultChildPrice: 75000,
    unit: 'per orang',
    notes: 'Metro TV, 29 Des 2025. Kuota terbatas & cepat habis saat libur.',
    borobudurMode: 'climb',
  },
  {
    id: 'mendut',
    name: 'Candi Mendut',
    defaultAdultPrice: null,
    defaultChildPrice: null,
    unit: 'per orang',
    notes: 'Isi sesuai harga loket (murah).',
  },
  {
    id: 'ullen-sentalu',
    name: 'Museum Ullen Sentalu (Tur Adiluhung Mataram)',
    defaultAdultPrice: 50000,
    defaultChildPrice: null,
    unit: 'per orang',
    notes: 'Popbela/Orami: Rp50.000 (sumber lain menulis Rp40.000/Rp20.000 anak). Tiket hanya di loket, jadi cek di lokasi.',
  },
  {
    id: 'prambanan',
    name: 'Candi Prambanan',
    defaultAdultPrice: 50000,
    defaultChildPrice: 25000,
    unit: 'per orang',
    notes: 'Harga domestik laman InJourney (via Medcom & Kontan); cek ulang di ticket.injourneydestination.id',
  },
  {
    id: 'ramayana',
    name: 'Sendratari Ramayana',
    defaultAdultPrice: null,
    defaultChildPrice: null,
    unit: 'per orang',
    notes: 'Isi sesuai kelas di ticket.injourneydestination.id (VIP tidak dijual Nov-Des 2026).',
  },
  {
    id: 'breksi',
    name: 'Tebing Breksi (retribusi + parkir)',
    defaultAdultPrice: null,
    defaultChildPrice: null,
    unit: 'per orang',
    notes: 'Isi sesuai harga di lokasi.',
  },
];

export const ACCOMMODATIONS: AccommodationInfo[] = [
  {
    name: 'PORTA by Ambarrukmo',
    dates: '20-23 Des (dinas)',
    location: 'Dekat UGM & UNY, area Colombo/Samirono, Depok, Sleman (bukan di Plaza Ambarrukmo)',
    checkInOut: 'Check-in 14:00 / Check-out 12:00',
    notes: 'Kolam renang, sauna, restoran Havene. Kuliner sekitar kampus bisa jalan kaki.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=PORTA+by+Ambarrukmo+Yogyakarta',
  },
  {
    name: 'Marina Villa 1',
    dates: '23-24 Des (1 malam)',
    location: 'Ngaglik, Sleman (utara kota, ± 15 menit ke Malioboro saat lancar)',
    checkInOut: 'Check-in 14:00 / Check-out 12:00',
    notes: 'Private pool, parkir gratis, sarapan Kamis pagi sudah termasuk. Dekat Kaliurang & Kopi Klotok.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Marina+Villa+1+Ngaglik',
  },
  {
    name: 'Sumberwatu Heritage Resort',
    dates: '24-25 Des (1 malam)',
    location: 'Sambirejo, Prambanan (di bukit, ± 1,6 km dari Prambanan, ± 800 m dari Ratu Boko)',
    checkInOut: 'Check-in 14:00 / Check-out 12:00',
    notes: 'View Merapi & Prambanan, kolam renang outdoor, ada Abhayagiri Restaurant.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sumberwatu+Heritage+Resort+Prambanan',
  },
];

export const TRIP_TIPS: TripTip[] = [
  {
    number: 1,
    text: 'Pesan sekarang: tiket naik Candi Borobudur (kuota terbatas, cepat habis saat libur) dan tiket Ramayana untuk Kamis 24 Des.',
    priority: true,
  },
  {
    number: 2,
    text: 'Cara ganti pilihan kuliner: pada tab Jadwal, pilih tempat di kolom Pilihan Kuliner. Lokasi, rute, menu, jam buka & link Maps ikut berubah otomatis dan langsung tersimpan.',
  },
  {
    number: 3,
    text: "Semua referensi TikTok sudah masuk tab Kuliner. Yang lokasinya jauh atau jam bukanya tidak cocok ditandai 'Belum Masuk Rute'.",
  },
  {
    number: 4,
    text: 'Borobudur: bawa KTP asli setiap dewasa; naik candi wajib pakai sandal upanat dari pengelola.',
  },
  {
    number: 5,
    text: 'Ullen Sentalu: buka Selasa-Minggu 08.30-16.00 (Kamis 24 Des buka). Tiket hanya di loket.',
  },
  {
    number: 6,
    text: 'Desember musim hujan: siapkan payung/jas hujan tipis, terutama untuk Ramayana yang outdoor.',
  },
  {
    number: 7,
    text: 'Libur Natal (24-25 Des, Kamis-Jumat): jalan & tempat wisata padat; berangkat lebih pagi kalau memungkinkan.',
  },
  {
    number: 8,
    text: 'UGM dijadwalkan Kamis siang karena searah dari Kaliurang ke Prambanan. Makan siang Kamis default Sop Ronarasa; Preksu tetap bisa dipilih di dropdown.',
  },
  {
    number: 9,
    text: 'Alternatif pengganti Ullen Sentalu kalau ingin ke kota: Kraton (± 08.30-14.30) + Taman Sari (09.00-15.00), lalu makan siang di kota.',
  },
  {
    number: 10,
    text: 'Opsional malam pertama: Alun-alun Kidul (masangin & odong-odong lampu), dekat Kraton.',
  },
  {
    number: 11,
    text: 'Jam buka restoran adalah perkiraan; cek Google Maps di hari-H.',
  },
];

export const DEFAULT_TRIP_STATE: TripState = {
  culinaryChoices: {
    'sun-dinner': 'Preksu Colombo',
    'sun-late': 'Gudeg Pawon',
    'mon-dinner': 'Sate Klathak Pak Bari',
    'tue-dinner': 'Bakmi Jowo Mbah Gito',
    'wed-lunch': 'Warung Makan Sehati (Mangut Beong)',
    'wed-dinner': 'Gudeg Yu Djum Wijilan 167',
    'wed-late': 'Angkringan Kopi Joss Lik Man',
    'thu-lunch': 'Sop Ronarasa',
    'thu-dinner': 'Omah Eyang Resto',
    'fri-lunch': 'Abhayagiri Restaurant',
  },
  ticketConfig: {
    adults: 2,
    children: 2,
    climbBorobudur: true,
    customPrices: {},
  },
  activityChecks: {},
  dayOrders: {},
  customActivities: [],
  activityCompanions: {},
  activityOverrides: {},
  version: 0,
  updatedAt: '',
};

const REGION_HINT_RE =
  /\b(jogja|yogyakarta|magelang|klaten|sleman|bantul|gunungkidul|kulon\s*progo|malang|borobudur|prambanan|kaliurang)\b/i;

export function buildGoogleMapsSearchUrl(location: string): string {
  const trimmed = location.trim();
  if (!trimmed) return '';
  const query = REGION_HINT_RE.test(trimmed) ? trimmed : `${trimmed} Yogyakarta`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const VALID_DAY_IDS: readonly string[] = ITINERARY_DAYS.map((day) => day.id);

export const ALL_ACTIVITY_IDS: readonly string[] = ITINERARY_DAYS.flatMap((day) =>
  day.activities.map((activity) => activity.id)
);

export function applyActivityOverride(
  activity: ActivityItem,
  override?: ActivityOverride
): ActivityItem {
  if (!override) return activity;
  return {
    ...activity,
    title: override.title !== undefined ? override.title : activity.title,
    time: override.time !== undefined ? override.time : activity.time,
    category: override.category !== undefined ? override.category : activity.category,
    location: override.location !== undefined ? override.location : activity.location,
    durationOrRoute:
      override.durationOrRoute !== undefined
        ? override.durationOrRoute
        : activity.durationOrRoute,
    notes: override.notes !== undefined ? override.notes : activity.notes,
    mapsUrl: override.mapsUrl !== undefined ? override.mapsUrl : activity.mapsUrl,
  };
}

export function getOrderedDayActivities(
  dayId: string,
  customActivities: CustomActivityItem[] = [],
  dayOrders: Record<string, string[]> = {},
  activityOverrides: Record<string, ActivityOverride> = {}
): ActivityItem[] {
  const day = ITINERARY_DAYS.find((d) => d.id === dayId);
  if (!day) return [];

  const customsForDay: ActivityItem[] = customActivities
    .filter((item) => item.dayId === dayId)
    .map((item) => ({
      id: item.id,
      time: item.time,
      title: item.title,
      category: item.category,
      location: item.location,
      notes: item.notes,
      mapsUrl: item.mapsUrl,
      isCustom: true,
    }));

  const combined: ActivityItem[] = [...day.activities, ...customsForDay].map((item) =>
    applyActivityOverride(item, activityOverrides[item.id])
  );
  const order = dayOrders[dayId];
  if (!order || order.length === 0) return combined;

  const byId = new Map<string, ActivityItem>(combined.map((item) => [item.id, item]));
  const ordered: ActivityItem[] = [];
  const used = new Set<string>();

  for (const id of order) {
    const match = byId.get(id);
    if (match && !used.has(id)) {
      ordered.push(match);
      used.add(id);
    }
  }
  for (const item of combined) {
    if (!used.has(item.id)) {
      ordered.push(item);
    }
  }
  return ordered;
}

export function resolveActivityDisplay(
  activity: ActivityItem,
  culinaryChoices: Record<SlotId, string>,
  override?: ActivityOverride
): { title: string; location: string; mapsUrl: string; isSkippedMeal: boolean } {
  if (activity.slotId) {
    const chosen = culinaryChoices[activity.slotId];
    const resolved = resolveSlotDetails(activity.slotId, chosen);
    const hasCustomLoc = override?.location !== undefined && override.location !== '';
    const hasCustomMaps = override?.mapsUrl !== undefined;
    return {
      title: `${activity.title}: ${resolved.placeName}`,
      location: hasCustomLoc ? override!.location! : resolved.location,
      mapsUrl: hasCustomMaps ? override!.mapsUrl! : resolved.mapsUrl,
      isSkippedMeal: hasCustomLoc ? false : resolved.isSkipped,
    };
  }
  return {
    title: activity.title,
    location: activity.location || 'Sesuai agenda',
    mapsUrl: activity.mapsUrl ?? '',
    isSkippedMeal: false,
  };
}

export interface DayProgressSummary {
  total: number;
  visited: number;
  skipped: number;
  activeTotal: number;
}

export function getQuestRank(percent: number): string {
  if (percent >= 100) return 'Juara Harta Karun Jogja';
  if (percent >= 70) return 'Kapten Ekspedisi';
  if (percent >= 30) return 'Pemburu Harta Karun';
  if (percent >= 1) return 'Penjelajah Pemula';
  return 'Siap Berangkat';
}

export function computeTreasureProgress(
  activityChecks: Record<string, ActivityCheckRecord>,
  customActivities: CustomActivityItem[] = [],
  activityCompanions: Record<string, CompanionOption[]> = {}
): {
  total: number;
  visited: number;
  skipped: number;
  activeTotal: number;
  pending: number;
  percent: number;
  questRank: string;
  byDay: Record<string, DayProgressSummary>;
  visitedByCompanion: Record<CompanionOption, number>;
  visitedUnassigned: number;
} {
  let total = 0;
  let visited = 0;
  let skipped = 0;
  let visitedUnassigned = 0;
  const byDay: Record<string, DayProgressSummary> = {};
  const visitedByCompanion: Record<CompanionOption, number> = {
    Ayah: 0,
    Bunda: 0,
    Gyan: 0,
  };

  for (const day of ITINERARY_DAYS) {
    const acts = getOrderedDayActivities(day.id, customActivities, {});
    let dayVisited = 0;
    let daySkipped = 0;
    for (const act of acts) {
      total += 1;
      const status = activityChecks[act.id]?.status ?? 'pending';
      if (status === 'visited') {
        visited += 1;
        dayVisited += 1;
        const comps = activityCompanions[act.id] ?? [];
        if (comps.length > 0) {
          for (const comp of comps) {
            if (comp in visitedByCompanion) {
              visitedByCompanion[comp] += 1;
            }
          }
        } else {
          visitedUnassigned += 1;
        }
      } else if (status === 'skipped') {
        skipped += 1;
        daySkipped += 1;
      }
    }
    byDay[day.id] = {
      total: acts.length,
      visited: dayVisited,
      skipped: daySkipped,
      activeTotal: Math.max(0, acts.length - daySkipped),
    };
  }

  const activeTotal = Math.max(0, total - skipped);
  const pending = Math.max(0, activeTotal - visited);
  const percent = activeTotal === 0 ? 100 : Math.round((visited / activeTotal) * 100);

  return {
    total,
    visited,
    skipped,
    activeTotal,
    pending,
    percent,
    questRank: getQuestRank(percent),
    byDay,
    visitedByCompanion,
    visitedUnassigned,
  };
}

export function resolveSlotDetails(slotId: SlotId, chosenName: string): ResolvedSlotDetails {
  const trimmed = chosenName.trim();
  const options = SLOT_OPTIONS[slotId];
  const matchedOption = options.find((opt) => opt.placeName === trimmed);
  const dbEntry = CULINARY_MAP[trimmed];

  if (dbEntry?.isSkipOption || trimmed.toLowerCase().startsWith('lewati')) {
    return {
      isSkipped: true,
      isCustom: false,
      placeName: dbEntry?.name ?? trimmed,
      location: 'Tidak jajan / istirahat',
      routeNote: matchedOption?.routeNote ?? 'Langsung lanjut ke agenda berikutnya',
      menu: '-',
      hours: '-',
      notes: '',
      mapsUrl: '',
    };
  }

  if (dbEntry) {
    return {
      isSkipped: false,
      isCustom: false,
      placeName: dbEntry.name,
      location: dbEntry.area,
      routeNote: matchedOption?.routeNote ?? 'Cek rute di Google Maps',
      menu: dbEntry.menu,
      hours: dbEntry.hours,
      notes: dbEntry.notes,
      mapsUrl: dbEntry.mapsUrl,
    };
  }

  const queryName = trimmed || 'Kuliner Yogyakarta';
  return {
    isSkipped: false,
    isCustom: true,
    placeName: trimmed || 'Pilihan khusus',
    location: 'Pilihan khusus di luar daftar',
    routeNote: 'Cek rute & jarak di Google Maps',
    menu: '',
    hours: 'Cek Google Maps',
    notes: 'Tempat ini diisi manual oleh keluarga, sehingga detail menu dan jam buka tidak terisi otomatis.',
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${queryName} Yogyakarta`)}`,
  };
}

export function calculateTicketTotals(ticketConfig: TicketConfig): {
  rows: CalculatedTicketRow[];
  totalPeople: number;
  grandTotal: number;
} {
  const totalPeople = ticketConfig.adults + ticketConfig.children;

  const rows: CalculatedTicketRow[] = TICKET_ITEMS.map((item) => {
    const custom = ticketConfig.customPrices[item.id];
    const isAdultCustom = custom !== undefined && custom.adult !== undefined && custom.adult !== null;
    const isChildCustom = custom !== undefined && custom.child !== undefined && custom.child !== null;

    const adultPrice = custom && custom.adult !== undefined ? custom.adult : item.defaultAdultPrice;
    const childPrice = custom && custom.child !== undefined ? custom.child : item.defaultChildPrice;

    const isExcludedByBorobudurChoice =
      (item.borobudurMode === 'courtyard' && ticketConfig.climbBorobudur) ||
      (item.borobudurMode === 'climb' && !ticketConfig.climbBorobudur);

    const rawSubtotal =
      (adultPrice ?? 0) * ticketConfig.adults + (childPrice ?? 0) * ticketConfig.children;
    const subtotal = isExcludedByBorobudurChoice ? 0 : rawSubtotal;

    return {
      item,
      adultPrice,
      childPrice,
      isAdultCustom,
      isChildCustom,
      peopleCount: totalPeople,
      subtotal,
      isExcludedByBorobudurChoice,
    };
  });

  const grandTotal = rows.reduce((sum, row) => sum + row.subtotal, 0);
  return { rows, totalPeople, grandTotal };
}

export function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}
