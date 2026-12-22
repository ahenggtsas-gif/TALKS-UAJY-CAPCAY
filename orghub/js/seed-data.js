/* =========================================
   OrgHub Seed Data (Selaras Q1-Q8 & SUS T-01..T-08)
   Catatan: Data murni simulasi client-side tanpa database.
   ========================================= */
window.APP_SEED = {
  meta: {
    schemaVersion: 2,
    demoToday: "2026-12-22",
    appName: "OrgHub",
    orgName: "HIMAFORKA — Kabinet Sinergi 2026/2027"
  },

  users: [
    {
      id: "u1",
      name: "Bima Mahendra",
      nim: "2201001",
      orgRole: "ketua_org",
      cohort: "Sem. 5",
      initials: "BM",
      avatarColor: "#7c3aed",
      demoHint: "Pengawasan 5 proker (Mode Pantau), Ketua Proker Semnas, buat proker baru, & kirim pengumuman urgent organisasi."
    },
    {
      id: "u2",
      name: "Nadia Paramita",
      nim: "2201014",
      orgRole: "bendahara_org",
      cohort: "Sem. 5",
      initials: "NP",
      avatarColor: "#0d9488",
      demoHint: "Verifikasi nota reimburse di IFEST & Workshop, lihat detail sub-tugas Keuangan, rekap lintas 5 proker & eskalasi proker tanpa bendahara."
    },
    {
      id: "u3",
      name: "Tania Larasati",
      nim: "2201022",
      orgRole: "sekretaris_org",
      cohort: "Sem. 5",
      initials: "TL",
      avatarColor: "#2563eb",
      demoHint: "Kelola Templat & SOP, arsipkan dokumen (Read-Only) meski Mode Pantau, notulensi rapat, & perpindahan peran Sekretaris ke Anggota."
    },
    {
      id: "u4",
      name: "Arka Pratama",
      nim: "2301031",
      orgRole: "reguler",
      cohort: "Sem. 3",
      initials: "AP",
      avatarColor: "#d97706",
      demoHint: "Koordinator Acara di IFEST & Workshop (kartu 2 lapis, approve tugas, @tag, backup plan) lalu Anggota Perkap di Semnas."
    },
    {
      id: "u5",
      name: "Jonathan",
      nim: "2401045",
      orgRole: "reguler",
      cohort: "Sem. 1",
      initials: "JN",
      avatarColor: "#0284c7",
      demoHint: "Pengalaman Action-First murni Anggota: deadline [H-1], Ajukan Review, toggle Semua Tugas (RO), dependency, & ajukan reimburse."
    },
    {
      id: "u6",
      name: "Dinda Kirana",
      nim: "2301052",
      orgRole: "reguler",
      cohort: "Sem. 3",
      initials: "DK",
      avatarColor: "#db2777",
      demoHint: "Pengurus reguler dengan peran beragam: Anggota di IFEST, Sekretaris Proker di CTF, & Koordinator Acara di Debat."
    },
    {
      id: "u7",
      name: "Raka Wijaya",
      nim: "2201060",
      orgRole: "reguler",
      cohort: "Sem. 5",
      initials: "RW",
      avatarColor: "#ea580c",
      demoHint: "Ketua Proker di IFEST, Workshop, CTF, & Debat. Penyetuju eskalasi anti-self-approval saat BPH/Koordinator menjadi PJ."
    }
  ],

  projects: [
    {
      id: "p1",
      code: "IFEST",
      name: "IFEST — Mobile UI/UX",
      shortName: "IFEST UI/UX",
      period: "2026/2027",
      status: "aktif",
      description: "Kompetisi desain antarmuka aplikasi mobile tingkat nasional, rangkaian utama IFEST 2027.",
      divisions: ["SC", "Administrasi", "Keuangan", "Acara", "Perkap", "Pubdok", "Humas", "Logistik"],
      startDate: "2026-11-10",
      eventDate: "2027-01-18",
      dotColor: "purple",
      mainPlan: "Final luring dilaksanakan di Auditorium Gedung B Kampus Utama dengan 2 sesi presentasi tim finalis (08:30-16:00 WIB) dan proyektor utama 6000 lumen.",
      backupPlan: "Jika Auditorium Gedung B bentrok jadwal fakultas atau listrik tidak stabil, pindah ke Ruang Seminar Lt. 3 Gedung C dengan sesi presentasi hybrid via Zoom & proyektor cadangan Perkap.",
      activePlan: "main"
    },
    {
      id: "p2",
      code: "SEMNAS",
      name: "Semnas I-Talk",
      shortName: "Semnas I-Talk",
      period: "2026/2027",
      status: "aktif",
      description: "Seminar nasional teknologi informasi & karier digital. (Catatan: belum memiliki Bendahara Proker aktif — eskalasi ke Bendahara Org.)",
      divisions: ["SC", "Administrasi", "Keuangan", "Acara", "Perkap", "Humas", "Logistik"],
      startDate: "2026-11-20",
      eventDate: "2027-01-10",
      dotColor: "blue",
      mainPlan: "Sesi talkshow tatap muka 300 peserta di Aula Utama dengan 2 narasumber industri hadir langsung di lokasi.",
      backupPlan: "Apabila salah satu narasumber berhalangan hadir fisik H-2, alihkan sesi terkait ke format live-stream interaktif dari studio mini HIMSI.",
      activePlan: "main"
    },
    {
      id: "p3",
      code: "WKSP",
      name: "Workshop IFEST",
      shortName: "Workshop IFEST",
      period: "2026/2027",
      status: "aktif",
      description: "Kelas praktik intensif prototyping Figma & usability testing bagi mahasiswa baru dan peserta umum.",
      divisions: ["SC", "Administrasi", "Keuangan", "Acara", "Peserta", "Pubdok"],
      startDate: "2026-12-01",
      eventDate: "2027-01-25",
      dotColor: "green",
      mainPlan: "Workshop luring di Lab Komputasi 2 & 3 (kapasitas 60 kursi) dengan koneksi LAN kampus dan pendampingan 4 mentor.",
      backupPlan: "Bila Lab Komputasi mengalami pemeliharaan jaringan, peserta membawa laptop pribadi menggunakan modem orbit cadangan di Ruang Kelas A204.",
      activePlan: "main"
    },
    {
      id: "p4",
      code: "CTF",
      name: "CTF Competition",
      shortName: "CTF Competition",
      period: "2026/2027",
      status: "aktif",
      description: "Kompetisi keamanan siber Capture The Flag. Status rawan: beberapa tugas kritis melewati tenggat mendekati hari-H.",
      divisions: ["SC", "Administrasi", "Keuangan", "Acara", "Teknis"],
      startDate: "2026-11-15",
      eventDate: "2026-12-29",
      dotColor: "amber",
      mainPlan: "Babak final onsite menggunakan server lokal terisolasi di Lab Jaringan dengan backup UPS 2 unit.",
      backupPlan: "Jika server lokal bermasalah saat simulasi H-2, deploy seluruh soal ke instance cloud cadangan dengan whitelist IP kampus.",
      activePlan: "main"
    },
    {
      id: "p5",
      code: "DEBAT",
      name: "Debat Community",
      shortName: "Debat Community",
      period: "2026/2027",
      status: "aktif",
      description: "Forum latihan rutin dan turnamen mini debat isu etika teknologi & kebijakan digital antarangkatan.",
      divisions: ["SC", "Administrasi", "Keuangan", "Acara", "Humas"],
      startDate: "2026-12-05",
      eventDate: "2027-02-05",
      dotColor: "pink",
      mainPlan: "Babak penyisihan dan final diselenggarakan luring di Ruang Diskusi Gedung A dengan 3 juri dosen tamu.",
      backupPlan: "Jika kuota ruangan tidak mencukupi jumlah tim pendaftar, pecah penyisihan menjadi 2 sesi paralel di A101 dan A102.",
      activePlan: "main"
    }
  ],

  /* Perhatikan Q3 (u5 di p1 = Acara) & Q6 (u3 di p2 = single role sekretaris_proker) */
  memberships: [
    /* p1: IFEST — Mobile UI/UX */
    { id: "m1", userId: "u2", projectId: "p1", roles: ["bendahara_proker"], division: "Keuangan" },
    { id: "m2", userId: "u3", projectId: "p1", roles: ["sekretaris_proker"], division: "Administrasi" },
    { id: "m3", userId: "u4", projectId: "p1", roles: ["koordinator"], division: "Acara" },
    { id: "m4", userId: "u5", projectId: "p1", roles: ["anggota"], division: "Acara" },
    { id: "m5", userId: "u6", projectId: "p1", roles: ["anggota"], division: "Acara" },
    { id: "m6", userId: "u7", projectId: "p1", roles: ["ketua_proker"], division: "SC" },

    /* p2: Semnas I-Talk (tanpa bendahara_proker -> eskalasi ke bendahara_org) */
    { id: "m7", userId: "u1", projectId: "p2", roles: ["ketua_proker"], division: "SC" },
    { id: "m8", userId: "u3", projectId: "p2", roles: ["sekretaris_proker"], division: "Administrasi" },
    { id: "m9", userId: "u4", projectId: "p2", roles: ["anggota"], division: "Perkap" },
    { id: "m10", userId: "u5", projectId: "p2", roles: ["anggota"], division: "Logistik" },

    /* p3: Workshop IFEST */
    { id: "m11", userId: "u2", projectId: "p3", roles: ["bendahara_proker"], division: "Keuangan" },
    { id: "m12", userId: "u4", projectId: "p3", roles: ["koordinator"], division: "Acara" },
    { id: "m13", userId: "u5", projectId: "p3", roles: ["anggota"], division: "Peserta" },
    { id: "m14", userId: "u7", projectId: "p3", roles: ["ketua_proker"], division: "SC" },

    /* p4: CTF Competition (tanpa bendahara_proker) */
    { id: "m15", userId: "u6", projectId: "p4", roles: ["sekretaris_proker"], division: "Administrasi" },
    { id: "m16", userId: "u7", projectId: "p4", roles: ["ketua_proker"], division: "SC" },

    /* p5: Debat Community (tanpa bendahara_proker) */
    { id: "m17", userId: "u3", projectId: "p5", roles: ["anggota"], division: "Humas" },
    { id: "m18", userId: "u6", projectId: "p5", roles: ["koordinator"], division: "Acara" },
    { id: "m19", userId: "u7", projectId: "p5", roles: ["ketua_proker"], division: "SC" }
  ],

  tasks: [
    /* ===== p1: IFEST — Mobile UI/UX (12 tugas) ===== */
    {
      id: "t-if-01", projectId: "p1", code: "IF-01",
      title: "Finalisasi tema & kriteria penilaian lomba",
      description: "Menetapkan bobot penilaian inovasi, UI/UX, dan kelayakan teknis bersama tim SC.",
      division: "SC", assigneeId: "u7", createdBy: "u7",
      status: "done", priority: "tinggi", dueDate: "2026-12-10",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-1", title: "Diskusi rubrik bersama 2 juri senior", done: true },
        { id: "st-2", title: "Unggah PDF rubrik ke File Vault", done: true }
      ],
      attachments: [
        { id: "att-1", title: "Rubrik Penilaian Final IFEST", url: "https://drive.google.com/drive/folders/ifest-rubrik", uploadedBy: "u7", createdAt: "2026-12-09" }
      ],
      comments: []
    },
    {
      id: "t-if-02", projectId: "p1", code: "IF-02",
      title: "Rilis booklet panduan peserta v1.0",
      description: "Booklet berisi lini masa pendaftaran, format deck, dan ketentuan pengumpulan.",
      division: "Administrasi", assigneeId: "u3", createdBy: "u3",
      status: "done", priority: "normal", dueDate: "2026-12-14",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: "t-if-01", externalWait: null,
      subtasks: [
        { id: "st-3", title: "Proofread seluruh pasal peraturan", done: true }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-03", projectId: "p1", code: "IF-03",
      title: "Konfirmasi denah panggung & titik listrik gedung",
      description: "Pastikan posisi meja juri, stopkontak cadangan, dan jalur kabel aman di Auditorium Gedung B.",
      division: "Acara", assigneeId: "u6", createdBy: "u4",
      status: "in_progress", priority: "urgent", dueDate: "2026-12-21",
      commitmentStatus: "kendala", commitmentNote: "Petugas gedung baru bisa membuka aula besok pagi pukul 09:00.",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-4", title: "Foto kondisi panel listrik panggung", done: true },
        { id: "st-5", title: "Validasi kebutuhan panjang kabel roll", done: false }
      ],
      attachments: [],
      comments: [
        { id: "cm-1", authorId: "u4", text: "Segera update jika sudah dicek pagi ini ya @Dinda.", createdAt: "2026-12-21T16:20:00" }
      ]
    },
    {
      id: "t-if-04", projectId: "p1", code: "IF-04",
      title: "Pengecekan kabel proyektor & HDMI panggung",
      description: "Uji koneksi laptop panitia ke proyektor utama serta siapkan converter USB-C dan kabel cadangan 10 meter. Setelah selesai, tekan Ajukan Review agar dicek Koordinator.",
      division: "Acara", assigneeId: "u5", createdBy: "u4",
      status: "in_progress", priority: "urgent", dueDate: "2026-12-23",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: "t-if-03", externalWait: null,
      subtasks: [
        { id: "st-6", title: "Uji kabel HDMI utama 10m dengan laptop Windows & Mac", done: true },
        { id: "st-7", title: "Siapkan converter cadangan di kotak perlengkapan", done: false }
      ],
      attachments: [
        { id: "att-2", title: "Checklist Teknis Kabel Proyektor", url: "https://drive.google.com/drive/folders/ifest-checklist-kabel", uploadedBy: "u5", createdAt: "2026-12-22" }
      ],
      comments: [
        { id: "cm-2", authorId: "u4", text: "Prioritas H-1 ya @Jonathan, langsung ajukan review begitu tes selesai.", createdAt: "2026-12-22T09:10:00" }
      ]
    },
    {
      id: "t-if-05", projectId: "p1", code: "IF-05",
      title: "Draft rundown pembukaan & sesi penjurian",
      description: "Susunan acara detail per menit dari registrasi ulang hingga pengumuman pemenang.",
      division: "Acara", assigneeId: "u6", createdBy: "u4",
      status: "review", priority: "tinggi", dueDate: "2026-12-24",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-8", title: "Sinkronisasi slot coffee break", done: true },
        { id: "st-9", title: "Tambahkan alokasi buffer 10 menit per sesi", done: true }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-06", projectId: "p1", code: "IF-06",
      title: "Desain cue card MC & pembawa acara",
      description: "Siapkan draft naskah pembukaan MC serta poin perkenalan juri tamu.",
      division: "Acara", assigneeId: "u6", createdBy: "u4",
      status: "revision", priority: "normal", dueDate: "2026-12-26",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: "t-if-05", externalWait: null,
      subtasks: [
        { id: "st-10", title: "Revisi urutan penyebutan sponsor utama", done: false }
      ],
      attachments: [],
      comments: [
        { id: "cm-3", authorId: "u4", text: "Diminta revisi: urutan gelar juri ke-2 masih salah ketik.", createdAt: "2026-12-21T20:15:00" }
      ]
    },
    {
      id: "t-if-07", projectId: "p1", code: "IF-07",
      title: "Briefing teknis LO tim finalis luar kota",
      description: "Koordinasi jadwal kedatangan dan penjemputan 5 tim finalis.",
      division: "Acara", assigneeId: "u4", createdBy: "u7",
      status: "todo", priority: "normal", dueDate: "2026-12-30",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-08", projectId: "p1", code: "IF-08",
      title: "Persiapan daftar hadir & ID card panitia",
      description: "Cetak ID card divisi Acara dan cek ulang kesesuaian nama panitia aktif.",
      division: "Acara", assigneeId: "u5", createdBy: "u4",
      status: "todo", priority: "normal", dueDate: "2026-12-29",
      commitmentStatus: "menunggu", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-11", title: "Rekap ukuran lanyard & jumlah panitia", done: false }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-09", projectId: "p1", code: "IF-09",
      title: "Surat peminjaman ruangan Gedung B & Auditorium",
      description: "Menunggu tanda tangan balasan dari pihak fakultas untuk izin penggunaan malam hari saat gladi bersih.",
      division: "Administrasi", assigneeId: "u3", createdBy: "u3",
      status: "in_progress", priority: "tinggi", dueDate: "2026-12-25",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null,
      externalWait: { party: "Dekanat & Sarpras Kampus", lastFollowUp: "2026-12-19" },
      subtasks: [
        { id: "st-12", title: "Kirim surat fisik ke loket tata usaha", done: true },
        { id: "st-13", title: "Follow-up nomor disposisi ruangan", done: false }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-10", projectId: "p1", code: "IF-10",
      title: "Arsip surat undangan juri & moderator",
      description: "Seluruh surat bernomor resmi disimpan di Drive organisasi lalu dicatat tautannya.",
      division: "Administrasi", assigneeId: "u3", createdBy: "u7",
      status: "done", priority: "normal", dueDate: "2026-12-18",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-11", projectId: "p1", code: "IF-11",
      title: "Rekonsiliasi anggaran hadiah & konsumsi final",
      description: "Cek kesesuaian nominal RAB dengan nota DP vendor katering dan sertifikat.",
      division: "Keuangan", assigneeId: "u2", createdBy: "u7",
      status: "in_progress", priority: "tinggi", dueDate: "2026-12-26",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-14", title: "Cocokkan DP katering 50% dengan bukti transfer", done: true },
        { id: "st-15", title: "Hitung ulang cadangan pajak hadiah juara", done: false }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-if-12", projectId: "p1", code: "IF-12",
      title: "Finalisasi MOU juri tamu & persetujuan SC",
      description: "Tugas ini dipegang langsung Ketua Proker — uji eskalasi approval ke Ketua Org.",
      division: "SC", assigneeId: "u7", createdBy: "u7",
      status: "review", priority: "tinggi", dueDate: "2026-12-24",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-16", title: "Review klausul honorarium narasumber", done: true }
      ],
      attachments: [],
      comments: []
    },

    /* ===== p2: Semnas I-Talk (7 tugas) ===== */
    {
      id: "t-sm-01", projectId: "p2", code: "SM-01",
      title: "Penyusunan TOR & surat undangan pembicara",
      description: "Kirim TOR resmi ke 2 narasumber utama dari industri produk digital.",
      division: "Administrasi", assigneeId: "u3", createdBy: "u1",
      status: "done", priority: "tinggi", dueDate: "2026-12-12",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-sm-02", projectId: "p2", code: "SM-02",
      title: "Konfirmasi kehadiran pembicara sesi 2",
      description: "Menunggu jadwal dinas pembicara dari tim manajemen eksternal.",
      division: "Administrasi", assigneeId: "u3", createdBy: "u1",
      status: "in_progress", priority: "urgent", dueDate: "2026-12-23",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null,
      externalWait: { party: "Manajemen Pembicara (PT Karya Digital)", lastFollowUp: "2026-12-20" },
      subtasks: [
        { id: "st-17", title: "Kirim email reminder H-3", done: true }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-sm-03", projectId: "p2", code: "SM-03",
      title: "Pengecekan sound system & 4 mic wireless Aula",
      description: "Coba jangkauan sinyal dan siapkan baterai cadangan AA alkaline.",
      division: "Perkap", assigneeId: "u4", createdBy: "u1",
      status: "todo", priority: "normal", dueDate: "2026-12-28",
      commitmentStatus: "menunggu", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-sm-04", projectId: "p2", code: "SM-04",
      title: "Packing seminar kit 300 peserta",
      description: "Susun totebag, blocknote, pulpen, dan stiker HIMAFORKA di gudang sekretariat.",
      division: "Logistik", assigneeId: "u5", createdBy: "u1",
      status: "in_progress", priority: "tinggi", dueDate: "2026-12-24",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-18", title: "Hitung ulang stok pulpen biru & hitam", done: true },
        { id: "st-19", title: "Masukkan booklet ke 150 tas gelombang 1", done: false }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-sm-05", projectId: "p2", code: "SM-05",
      title: "Cek stok air mineral & konsumsi pembicara",
      description: "Koordinasi vendor snack box untuk pengiriman pukul 07:00 WIB.",
      division: "Logistik", assigneeId: "u5", createdBy: "u1",
      status: "done", priority: "normal", dueDate: "2026-12-19",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-sm-06", projectId: "p2", code: "SM-06",
      title: "Review kontrak sewa LED screen & lighting",
      description: "Pastikan tidak ada biaya lembur tak terduga saat loading barang.",
      division: "Perkap", assigneeId: "u4", createdBy: "u1",
      status: "review", priority: "tinggi", dueDate: "2026-12-25",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-sm-07", projectId: "p2", code: "SM-07",
      title: "Persetujuan RAB akhir Semnas I-Talk",
      description: "Penyetujuan nominal kas keluar oleh SC sebelum pencairan penuh.",
      division: "SC", assigneeId: "u1", createdBy: "u1",
      status: "in_progress", priority: "tinggi", dueDate: "2026-12-27",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },

    /* ===== p3: Workshop IFEST (6 tugas) ===== */
    {
      id: "t-wk-01", projectId: "p3", code: "WK-01",
      title: "Finalisasi silabus praktik Figma 3 jam",
      description: "Materi auto-layout, komponen interaktif, dan dasar usability testing.",
      division: "Acara", assigneeId: "u4", createdBy: "u7",
      status: "done", priority: "tinggi", dueDate: "2026-12-15",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-wk-02", projectId: "p3", code: "WK-02",
      title: "Verifikasi daftar 60 peserta terkonfirmasi",
      description: "Cocokkan email pendaftar dan kelompokkan peserta ke grup WA sesuai sesi lab.",
      division: "Peserta", assigneeId: "u5", createdBy: "u4",
      status: "in_progress", priority: "normal", dueDate: "2026-12-27",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-20", title: "Kirim tautan undangan grup peserta batch 1", done: true }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-wk-03", projectId: "p3", code: "WK-03",
      title: "Susun panduan instalasi Figma sebelum hari-H",
      description: "Pastikan peserta sudah mengaktifkan akun edukasi sebelum masuk lab.",
      division: "Peserta", assigneeId: "u5", createdBy: "u4",
      status: "done", priority: "normal", dueDate: "2026-12-20",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-wk-04", projectId: "p3", code: "WK-04",
      title: "Rekap pembayaran tiket workshop gelombang 1",
      description: "Cek mutasi rekening masuk dan cocokkan dengan bukti transfer peserta.",
      division: "Keuangan", assigneeId: "u2", createdBy: "u7",
      status: "done", priority: "tinggi", dueDate: "2026-12-19",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [
        { id: "st-21", title: "Cocokkan 42 transaksi gelombang 1", done: true }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-wk-05", projectId: "p3", code: "WK-05",
      title: "Rencana anggaran cetak sertifikat & modul",
      description: "Bandingkan penawaran 2 percetakan kampus untuk efisiensi biaya.",
      division: "Keuangan", assigneeId: "u2", createdBy: "u7",
      status: "todo", priority: "normal", dueDate: "2026-12-30",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-wk-06", projectId: "p3", code: "WK-06",
      title: "Briefing mentor pendamping meja lab",
      description: "Koordinasi 4 asisten praktikum mengenai modul latihan mandiri.",
      division: "Acara", assigneeId: "u4", createdBy: "u7",
      status: "in_progress", priority: "normal", dueDate: "2027-01-03",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: "t-wk-01", externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },

    /* ===== p4: CTF Competition (7 tugas — PALING RAWAN TERLAMBAT untuk T-08!) ===== */
    {
      id: "t-ct-01", projectId: "p4", code: "CT-01",
      title: "Penetapan kategori soal (Web, Crypto, Forensics)",
      description: "Disepakati 18 soal total untuk babak penyisihan dan final.",
      division: "SC", assigneeId: "u7", createdBy: "u7",
      status: "done", priority: "tinggi", dueDate: "2026-12-10",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-ct-02", projectId: "p4", code: "CT-02",
      title: "Surat izin penggunaan Lab Jaringan semalam",
      description: "Belum terbit balasan dari kepala lab untuk akses instalasi server lokal.",
      division: "Administrasi", assigneeId: "u6", createdBy: "u7",
      status: "in_progress", priority: "urgent", dueDate: "2026-12-20",
      commitmentStatus: "kendala", commitmentNote: "Kepala lab masih mengikuti rapat luar kota sampai besok.",
      dependsOnTaskId: null,
      externalWait: { party: "Kepala Lab Jaringan", lastFollowUp: "2026-12-18" },
      subtasks: [
        { id: "st-22", title: "Follow up lewat sekretariat prodi", done: false }
      ],
      attachments: [],
      comments: []
    },
    {
      id: "t-ct-03", projectId: "p4", code: "CT-03",
      title: "Stress-test server CTFd 150 peserta",
      description: "Uji beban kontainer Docker sebelum lomba dimulai H-7.",
      division: "Teknis", assigneeId: "u7", createdBy: "u7",
      status: "todo", priority: "urgent", dueDate: "2026-12-21",
      commitmentStatus: "kendala", commitmentNote: "Menunggu konfirmasi akses port lokal dari lab.",
      dependsOnTaskId: "t-ct-02", externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-ct-04", projectId: "p4", code: "CT-04",
      title: "Validasi flag & writeup seluruh soal final",
      description: "Pastikan tidak ada flag ganda atau celah unintended solve.",
      division: "SC", assigneeId: "u7", createdBy: "u7",
      status: "in_progress", priority: "urgent", dueDate: "2026-12-23",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-ct-05", projectId: "p4", code: "CT-05",
      title: "Daftar ulang & verifikasi KTM finalis",
      description: "Rekap identitas seluruh 20 tim finalis yang lolos.",
      division: "Administrasi", assigneeId: "u6", createdBy: "u7",
      status: "revision", priority: "urgent", dueDate: "2026-12-23",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-ct-06", projectId: "p4", code: "CT-06",
      title: "Pengadaan papan skor layar TV lobi",
      description: "Pastikan TV cadangan dan kabel LAN panjang siap pakai.",
      division: "SC", assigneeId: "u7", createdBy: "u7",
      status: "todo", priority: "tinggi", dueDate: "2026-12-25",
      commitmentStatus: "menunggu", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-ct-07", projectId: "p4", code: "CT-07",
      title: "Cetak piagam pemenang & sertifikat digital",
      description: "Menunggu konfirmasi nomor surat dari Sekretaris Org.",
      division: "Administrasi", assigneeId: "u6", createdBy: "u7",
      status: "todo", priority: "tinggi", dueDate: "2026-12-26",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: "t-ct-05", externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },

    /* ===== p5: Debat Community (6 tugas) ===== */
    {
      id: "t-db-01", projectId: "p5", code: "DB-01",
      title: "Penyusunan daftar mosi debat etika AI",
      description: "Kumpulkan 12 mosi aktual seputar AI, privasi data, dan pendidikan tinggi.",
      division: "Acara", assigneeId: "u6", createdBy: "u7",
      status: "done", priority: "normal", dueDate: "2026-12-16",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-db-02", projectId: "p5", code: "DB-02",
      title: "Promosi open registration ke angkatan 2024-2026",
      description: "Bagikan poster digital ke grup angkatan dan kanal informasi himpunan.",
      division: "Humas", assigneeId: "u3", createdBy: "u6",
      status: "in_progress", priority: "normal", dueDate: "2026-12-28",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-db-03", projectId: "p5", code: "DB-03",
      title: "Koordinasi timer & bel mekanisme British Parliamentary",
      description: "Uji aplikasi timer panggung dan papan peringatan waktu.",
      division: "Acara", assigneeId: "u6", createdBy: "u7",
      status: "in_progress", priority: "normal", dueDate: "2027-01-08",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-db-04", projectId: "p5", code: "DB-04",
      title: "Konfirmasi 3 juri dosen tamu",
      description: "Tunggu jadwal mengajar semester genap dari ketiga dosen.",
      division: "Humas", assigneeId: "u3", createdBy: "u7",
      status: "todo", priority: "tinggi", dueDate: "2027-01-05",
      commitmentStatus: "menunggu", commitmentNote: "",
      dependsOnTaskId: null,
      externalWait: { party: "Dosen Pembina Kemahasiswaan", lastFollowUp: "2026-12-20" },
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-db-05", projectId: "p5", code: "DB-05",
      title: "Proposal sponsor media partner kampus",
      description: "Finalisasi paket kolaborasi bersama pers mahasiswa.",
      division: "SC", assigneeId: "u7", createdBy: "u7",
      status: "done", priority: "normal", dueDate: "2026-12-19",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: null, externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    },
    {
      id: "t-db-06", projectId: "p5", code: "DB-06",
      title: "Penyusunan mekanisme scoring sheet juri",
      description: "Gunakan format Google Sheets standar dari arsip tahun lalu.",
      division: "Acara", assigneeId: "u6", createdBy: "u7",
      status: "done", priority: "normal", dueDate: "2026-12-21",
      commitmentStatus: "sanggup", commitmentNote: "",
      dependsOnTaskId: "t-db-01", externalWait: null,
      subtasks: [],
      attachments: [],
      comments: []
    }
  ],

  events: [
    { id: "ev-1", projectId: "p1", date: "2026-12-22", title: "Evaluasi Proker Akhir Tahun", tag: "rapat", createdBy: "u4" },
    { id: "ev-2", projectId: "p1", date: "2026-12-28", title: "Batas Pengumpulan Draft LPJ", tag: "deadline", createdBy: "u2" },
    { id: "ev-3", projectId: "p1", date: "2026-12-24", title: "Gladi Kotor Presentasi Finalis", tag: "event", createdBy: "u4" },
    { id: "ev-4", projectId: "p1", date: "2026-12-26", title: "Batas Revisi RAB & DP Vendor", tag: "keuangan", createdBy: "u2" },
    { id: "ev-5", projectId: "p2", date: "2026-12-23", title: "Rapat Sinkronisasi Pembicara Semnas", tag: "rapat", createdBy: "u3" },
    { id: "ev-6", projectId: "p2", date: "2026-12-29", title: "Cek Akhir Sound System Aula", tag: "event", createdBy: "u1" },
    { id: "ev-7", projectId: "p3", date: "2026-12-26", title: "Simulasi Modul Figma Mentor", tag: "rapat", createdBy: "u4" },
    { id: "ev-8", projectId: "p4", date: "2026-12-23", title: "Rapat Darurat Kesiapan Lab CTF", tag: "rapat", createdBy: "u7" },
    { id: "ev-9", projectId: "p4", date: "2026-12-27", title: "Freeze Soal & Uji Jaringan Akhir", tag: "deadline", createdBy: "u7" },
    { id: "ev-10", projectId: "p5", date: "2026-12-30", title: "Latihan Gabungan Debat #2", tag: "event", createdBy: "u6" }
  ],

  approvals: [
    { id: "ap-1", taskId: "t-if-01", reviewerId: "u7", decision: "done", note: "Rubrik disepakati seluruh SC.", timestamp: "2026-12-10T15:20:00" },
    { id: "ap-2", taskId: "t-if-06", reviewerId: "u4", decision: "revision", note: "Urutan gelar juri ke-2 dan logo sponsor perlu disesuaikan.", timestamp: "2026-12-21T20:15:00" },
    { id: "ap-3", taskId: "t-wk-04", reviewerId: "u7", decision: "done", note: "Seluruh bukti transfer terverifikasi.", timestamp: "2026-12-19T18:05:00" }
  ],

  documents: [
    /* Aktif di File Vault proker */
    {
      id: "doc-1", projectId: "p1", uploadedBy: "u3", scope: "aktif",
      category: "Proposal", title: "Proposal IFEST 2027",
      driveUrl: "https://drive.google.com/drive/folders/ifest-proposal-2027",
      tags: ["proposal", "resmi", "fakultas"], division: "Administrasi",
      description: "Dokumen proposal utama lengkap dengan latar belakang, target peserta, dan estimasi dana.",
      period: "2026/2027", updatedAt: "2026-12-15", isArchived: false, comments: []
    },
    {
      id: "doc-2", projectId: "p1", uploadedBy: "u2", scope: "aktif",
      category: "RAB", title: "RAB Final IFEST Mobile UI/UX",
      driveUrl: "https://drive.google.com/drive/folders/ifest-rab-final",
      tags: ["rab", "keuangan", "anggaran"], division: "Keuangan",
      description: "Rincian pemasukan sponsor, kas himpunan, dan proyeksi pengeluaran hadiah.",
      period: "2026/2027", updatedAt: "2026-12-20", isArchived: false, comments: []
    },
    {
      id: "doc-3", projectId: "p1", uploadedBy: "u4", scope: "aktif",
      category: "Rundown", title: "Rundown Utama Hari-H IFEST",
      driveUrl: "https://drive.google.com/drive/folders/ifest-rundown",
      tags: ["rundown", "acara", "panggung"], division: "Acara",
      description: "Jadwal teknis per menit dari registrasi ulang, presentasi, hingga award ceremony.",
      period: "2026/2027", updatedAt: "2026-12-21", isArchived: false, comments: [
        { id: "dc-1", authorId: "u7", text: "Pastikan waktu break makan siang tidak mepet sesi juri.", createdAt: "2026-12-21T14:00:00" }
      ]
    },
    {
      id: "doc-4", projectId: "p1", uploadedBy: "u3", scope: "aktif",
      category: "Surat", title: "Surat Izin Ruang Auditorium Gedung B",
      driveUrl: "https://drive.google.com/drive/folders/ifest-surat-izin",
      tags: ["surat", "izin", "auditorium", "dekanat"], division: "Administrasi",
      description: "Draft surat bernomor resmi untuk peminjaman Gedung B (menunggu tanda tangan).",
      period: "2026/2027", updatedAt: "2026-12-19", isArchived: false, comments: []
    },
    {
      id: "doc-5", projectId: "p1", uploadedBy: "u4", scope: "aktif",
      category: "Publikasi", title: "Poster Teaser & Kit Medsos IFEST",
      driveUrl: "https://drive.google.com/drive/folders/ifest-poster",
      tags: ["poster", "instagram", "pubdok"], division: "Pubdok",
      description: "Tautan aset feed countdown H-7 dan template story pembukaan pendaftaran.",
      period: "2026/2027", updatedAt: "2026-12-18", isArchived: false, comments: []
    },
    {
      id: "doc-6", projectId: "p2", uploadedBy: "u3", scope: "aktif",
      category: "Proposal", title: "TOR & Proposal Semnas I-Talk",
      driveUrl: "https://drive.google.com/drive/folders/semnas-tor",
      tags: ["tor", "pembicara", "proposal"], division: "Administrasi",
      description: "Kerangka acuan acara untuk narasumber industri & media partner.",
      period: "2026/2027", updatedAt: "2026-12-12", isArchived: false, comments: []
    },
    {
      id: "doc-7", projectId: "p3", uploadedBy: "u4", scope: "aktif",
      category: "Materi", title: "Modul Praktik Figma Workshop",
      driveUrl: "https://drive.google.com/drive/folders/workshop-figma",
      tags: ["modul", "figma", "materi"], division: "Acara",
      description: "Slide presentasi dan tautan duplikasi file latihan peserta.",
      period: "2026/2027", updatedAt: "2026-12-16", isArchived: false, comments: []
    },
    {
      id: "doc-8", projectId: "p4", uploadedBy: "u6", scope: "aktif",
      category: "Surat", title: "Surat Permohonan Lab Jaringan CTF",
      driveUrl: "https://drive.google.com/drive/folders/ctf-lab-surat",
      tags: ["surat", "lab", "jaringan"], division: "Administrasi",
      description: "Permohonan akses server lokal dan pengawasan lab saat malam instalasi.",
      period: "2026/2027", updatedAt: "2026-12-18", isArchived: false, comments: []
    },

    /* Templat & SOP Organisasi (Eksklusif sekretaris_org) */
    {
      id: "doc-tpl-1", projectId: null, uploadedBy: "u3", scope: "templat_sop",
      category: "SOP", title: "SOP Peminjaman Ruangan Kampus 2026",
      driveUrl: "https://drive.google.com/drive/folders/org-sop-ruangan-2026",
      tags: ["sop", "ruangan", "dekanat", "terbaru"], division: "Administrasi",
      description: "Alur terbaru 2026: pengajuan wajib minimal H-14 melalui loket TU dengan tembusan Wakil Dekan III.",
      period: "2026/2027", updatedAt: "2026-11-28", isArchived: false, comments: []
    },
    {
      id: "doc-tpl-2", projectId: null, uploadedBy: "u3", scope: "templat_sop",
      category: "SOP", title: "SOP Pengumpulan Nota & Reimburse",
      driveUrl: "https://drive.google.com/drive/folders/org-sop-reimburse",
      tags: ["sop", "nota", "reimburse", "keuangan"], division: "Keuangan",
      description: "Foto nota asli wajib jelas (tanggal, item, total), unggah ke Drive folder proker, dan sertakan tautan langsung di OrgHub.",
      period: "2026/2027", updatedAt: "2026-12-01", isArchived: false, comments: []
    },
    {
      id: "doc-tpl-3", projectId: null, uploadedBy: "u3", scope: "templat_sop",
      category: "Templat", title: "Templat Proposal Proker 2026/2027",
      driveUrl: "https://drive.google.com/drive/folders/org-tpl-proposal",
      tags: ["templat", "proposal", "baku"], division: "Administrasi",
      description: "Format standar kop surat, lembar pengesahan, dan tabel anggaran.",
      period: "2026/2027", updatedAt: "2026-11-15", isArchived: false, comments: []
    },
    {
      id: "doc-tpl-4", projectId: null, uploadedBy: "u3", scope: "templat_sop",
      category: "Templat", title: "Templat Surat Izin & Undangan Resmi",
      driveUrl: "https://drive.google.com/drive/folders/org-tpl-surat",
      tags: ["templat", "surat", "izin", "undangan"], division: "Administrasi",
      description: "Paket format surat peminjaman ruangan, undangan dosen, dan dispensasi kuliah.",
      period: "2026/2027", updatedAt: "2026-11-20", isArchived: false, comments: []
    },

    /* Arsip Lintas Periode (Read-Only / Immutable) */
    {
      id: "doc-arc-1", projectId: "p1", uploadedBy: "u3", scope: "arsip",
      category: "LPJ", title: "LPJ IFEST Periode 2025 (Final)",
      driveUrl: "https://drive.google.com/drive/folders/arsip-ifest-2025-lpj",
      tags: ["arsip", "lpj", "2025"], division: "Administrasi",
      description: "Arsip laporan pertanggungjawaban IFEST tahun lalu sebagai referensi evaluasi.",
      period: "2025/2026", updatedAt: "2026-02-14", isArchived: true, comments: []
    },
    {
      id: "doc-arc-2", projectId: null, uploadedBy: "u3", scope: "arsip",
      category: "RAB", title: "Rekap Kas Tahunan Kabinet 2025/2026",
      driveUrl: "https://drive.google.com/drive/folders/arsip-kas-2025",
      tags: ["arsip", "keuangan", "2025"], division: "Keuangan",
      description: "Arsip buku kas akhir periode sebelumnya — terkunci hanya-lihat.",
      period: "2025/2026", updatedAt: "2026-06-30", isArchived: true, comments: []
    },
    {
      id: "doc-arc-3", projectId: "p2", uploadedBy: "u3", scope: "arsip",
      category: "Rundown", title: "Evaluasi & Rundown Semnas 2025",
      driveUrl: "https://drive.google.com/drive/folders/arsip-semnas-2025",
      tags: ["arsip", "semnas", "evaluasi", "2025"], division: "Acara",
      description: "Referensi catatan waktu, jumlah hadir, dan rekomendasi perbaikan panitia lama.",
      period: "2025/2026", updatedAt: "2026-01-25", isArchived: true, comments: []
    }
  ],

  reimbursements: [
    {
      id: "rb-01", projectId: "p1", requesterId: "u6",
      title: "Cetak banner backdrop panggung 4x2m", category: "Perlengkapan",
      amount: 240000, txDate: "2026-12-19",
      receiptUrl: "https://drive.google.com/drive/folders/ifest-nota-banner-belum-lengkap",
      description: "DP percetakan backdrop utama. (Tautan saat ini masih folder umum, belum foto struk satuan.)",
      status: "diajukan", reviewerId: null, reviewNote: "", updatedAt: "2026-12-20"
    },
    {
      id: "rb-02", projectId: "p1", requesterId: "u5",
      title: "Lakban kain & kabel ties rigging", category: "Perlengkapan",
      amount: 45000, txDate: "2026-12-20",
      receiptUrl: "https://drive.google.com/file/d/ifest-nota-lakban/view",
      description: "Pengamanan kabel proyektor dan audio panggung agar tidak tersandung.",
      status: "dicek", reviewerId: "u2", reviewNote: "Sedang dicocokkan dengan kas kecil divisi Acara.", updatedAt: "2026-12-21"
    },
    {
      id: "rb-03", projectId: "p1", requesterId: "u2",
      title: "Pembelian meterai 10.000 (2 lembar)", category: "Administrasi",
      amount: 20000, txDate: "2026-12-21",
      receiptUrl: "https://drive.google.com/file/d/ifest-nota-meterai/view",
      description: "Kebutuhan surat perjanjian kerja sama sponsor (pengajuan mandiri Bendahara -> eskalasi Ketua Proker).",
      status: "diajukan", reviewerId: null, reviewNote: "", updatedAt: "2026-12-21"
    },
    {
      id: "rb-04", projectId: "p2", requesterId: "u4",
      title: "Baterai alkaline AA untuk mic wireless", category: "Perlengkapan",
      amount: 65000, txDate: "2026-12-20",
      receiptUrl: "https://drive.google.com/file/d/semnas-nota-baterai/view",
      description: "2 pack isi 6 untuk cadangan gladi bersih dan hari-H.",
      status: "diajukan", reviewerId: null, reviewNote: "", updatedAt: "2026-12-20"
    },
    {
      id: "rb-05", projectId: "p3", requesterId: "u5",
      title: "Cetak modul peserta workshop 60 eks", category: "Percetakan",
      amount: 360000, txDate: "2026-12-16",
      receiptUrl: "https://drive.google.com/file/d/wksp-nota-modul/view",
      description: "Modul berwarna A5 jilid spiral sesuai RAB.",
      status: "cair", reviewerId: "u2", reviewNote: "Nota jelas dan sesuai RAB. Dana sudah ditransfer.", updatedAt: "2026-12-18"
    },
    {
      id: "rb-06", projectId: "p3", requesterId: "u4",
      title: "Snack narasumber sesi praktik", category: "Konsumsi",
      amount: 125000, txDate: "2026-12-17",
      receiptUrl: "https://drive.google.com/file/d/wksp-nota-snack-blur/view",
      description: "Pengadaan konsumsi rapat silabus mentor.",
      status: "revisi", reviewerId: "u2", reviewNote: "Foto struk bagian total terpotong, mohon unggah ulang foto utuh.", updatedAt: "2026-12-19"
    },
    {
      id: "rb-07", projectId: "p4", requesterId: "u6",
      title: "Sewa router gigabit cadangan lab CTF", category: "Teknis",
      amount: 180000, txDate: "2026-12-21",
      receiptUrl: "https://drive.google.com/file/d/ctf-nota-router/view",
      description: "Antisipasi beban trafik 20 tim finalis di jaringan lokal.",
      status: "diajukan", reviewerId: null, reviewNote: "", updatedAt: "2026-12-21"
    },
    {
      id: "rb-08", projectId: "p5", requesterId: "u3",
      title: "Konsumsi rapat pembukaan debat", category: "Konsumsi",
      amount: 95000, txDate: "2026-12-14",
      receiptUrl: "https://drive.google.com/file/d/debat-nota-konsumsi/view",
      description: "Air mineral dan gorengan untuk 12 pengurus.",
      status: "cair", reviewerId: "u2", reviewNote: "Disetujui melalui eskalasi Bendahara Org.", updatedAt: "2026-12-16"
    }
  ],

  minutes: [
    {
      id: "min-1", projectId: "p1", date: "2026-12-20",
      title: "Rapat Koordinasi Mingguan #3 IFEST",
      attendees: "Raka Wijaya, Arka Pratama, Tania Larasati, Nadia Paramita, Dinda Kirana, Jonathan",
      summary: "Menyepakati penguncian draft rundown tanggal 24 Desember, penggunaan Auditorium Gedung B sebagai Plan Utama, serta pengecekan ulang kebutuhan kabel proyektor sebelum gladi kotor.",
      createdBy: "u3",
      actionItems: [
        { id: "ai-1", text: "Konfirmasi kabel HDMI cadangan 10 meter ke Gudang BEM", division: "Acara", suggestedAssigneeId: "u5", convertedTaskId: "t-if-04" },
        { id: "ai-2", text: "Buat daftar nomor telepon darurat satpam & teknisi listrik Gedung B", division: "Administrasi", suggestedAssigneeId: "u3", convertedTaskId: null },
        { id: "ai-3", text: "Kirim ulang foto nota banner backdrop yang lengkap ke Finance", division: "Acara", suggestedAssigneeId: "u6", convertedTaskId: null }
      ]
    },
    {
      id: "min-2", projectId: "p2", date: "2026-12-18",
      title: "Evaluasi Persiapan Pembicara Semnas I-Talk",
      attendees: "Bima Mahendra, Tania Larasati, Arka Pratama, Jonathan",
      summary: "Pembicara sesi 1 sudah terkonfirmasi hadir luring. Pembicara sesi 2 menunggu jadwal dinas hingga 23 Desember.",
      createdBy: "u3",
      actionItems: [
        { id: "ai-4", text: "Siapkan skenario tanya-jawab cadangan via Zoom", division: "Acara", suggestedAssigneeId: "u4", convertedTaskId: null }
      ]
    },
    {
      id: "min-3", projectId: "p4", date: "2026-12-19",
      title: "Rapat Darurat Kesiapan Teknis CTF",
      attendees: "Raka Wijaya, Dinda Kirana",
      summary: "Status perizinan Lab Jaringan masih tertahan di Kepala Lab. Wajib follow-up harian sampai tanggal 23 Desember agar stress-test dapat berjalan.",
      createdBy: "u6",
      actionItems: [
        { id: "ai-5", text: "Siapkan snapshot cloud cadangan untuk seluruh container soal", division: "Teknis", suggestedAssigneeId: "u7", convertedTaskId: null }
      ]
    }
  ],

  discussions: [
    {
      id: "disc-1", projectId: "p1", authorId: "u4",
      text: "@IFEST-Acara mohon cek ulang panjang kabel proyektor & status rundown sebelum gladi kotor minggu ini.",
      tags: ["@IFEST-Acara"], isUrgent: true, createdAt: "2026-12-22T08:40:00"
    },
    {
      id: "disc-2", projectId: "p1", authorId: "u3",
      text: "Catatan izin ruangan: surat Gedung B sudah masuk TU sejak 19 Des. Bila besok belum turun disposisi, saya akan telepon langsung pihak Sarpras.",
      tags: [], isUrgent: false, createdAt: "2026-12-21T19:12:00"
    },
    {
      id: "disc-3", projectId: "p1", authorId: "u2",
      text: "Pengingat singkat: seluruh nota pembelian di atas Rp50.000 wajib mencantumkan foto struk utuh di tab Keuangan ya.",
      tags: [], isUrgent: false, createdAt: "2026-12-21T11:30:00"
    },
    {
      id: "disc-4", projectId: "p4", authorId: "u7",
      text: "@CTF-Administrasi kita prioritaskan verifikasi KTM finalis dan follow-up izin Lab Jaringan hari ini.",
      tags: ["@CTF-Administrasi"], isUrgent: true, createdAt: "2026-12-22T07:50:00"
    },
    {
      id: "disc-5", projectId: "p2", authorId: "u1",
      text: "Seluruh update teknis harian tetap di WA grup Semnas; keputusan final TOR dan jadwal pembicara dicatat di sini.",
      tags: [], isUrgent: false, createdAt: "2026-12-20T16:10:00"
    }
  ],

  alerts: [
    {
      id: "al-org-1", level: "org", projectId: null, authorId: "u1",
      targetUserIds: ["u1", "u2", "u3", "u4", "u5", "u6", "u7"],
      mentionTag: "@Semua-Pengurus", severity: "urgent",
      title: "Pengumpulan Draft LPJ & Rekap Nota Akhir Tahun",
      message: "Seluruh proker wajib memperbarui status tugas H-1 dan merapikan bukti reimburse sebelum 28 Desember 2026 pukul 23:59 WIB.",
      readBy: [], createdAt: "2026-12-22T08:00:00"
    },
    {
      id: "al-m-1", level: "project", projectId: "p1", authorId: "u4",
      targetUserIds: ["u5", "u6"],
      mentionTag: "@IFEST-Acara", severity: "urgent",
      title: "Prioritas H-1 Pengecekan Kabel & Rundown",
      message: "Tolong cek kesiapan kabel proyektor (IF-04) hari ini dan segera tekan Ajukan Review begitu uji coba selesai.",
      readBy: [], createdAt: "2026-12-22T09:15:00"
    },
    {
      id: "al-m-2", level: "project", projectId: "p1", authorId: "u2",
      targetUserIds: ["u6", "u5"],
      mentionTag: "@Dinda", severity: "info",
      title: "Klarifikasi Foto Nota Banner Backdrop",
      message: "Halo @Dinda, tautan bukti reimburse banner Rp240.000 masih ke folder umum. Mohon lampirkan tautan foto struk asli ya.",
      readBy: [], createdAt: "2026-12-21T16:40:00"
    },
    {
      id: "al-m-3", level: "project", projectId: "p1", authorId: "u7",
      targetUserIds: ["u3"],
      mentionTag: "@IFEST-Administrasi", severity: "info",
      title: "Cek Status Disposisi Auditorium Gedung B",
      message: "Mohon catat perkembangan follow-up surat Gedung B (IF-09) pada kolom Status Eksternal sebelum rapat evaluasi.",
      readBy: [], createdAt: "2026-12-21T13:10:00"
    },
    {
      id: "al-m-4", level: "project", projectId: "p1", authorId: "u7",
      targetUserIds: ["u4", "u6", "u2", "u3"],
      mentionTag: "@Semua-Koor", severity: "info",
      title: "Rapat Evaluasi Proker Akhir Tahun Malam Ini",
      message: "Evaluasi lintas divisi dimulai pukul 19:30 WIB. Pastikan progres tiap divisi di tab Ringkasan sudah mutakhir.",
      readBy: [], createdAt: "2026-12-22T10:05:00"
    },
    {
      id: "al-m-5", level: "project", projectId: "p4", authorId: "u7",
      targetUserIds: ["u1", "u2", "u3", "u6"],
      mentionTag: "@BPH-Inti", severity: "urgent",
      title: "Risiko Keterlambatan Akses Lab CTF",
      message: "Progres CTF baru 14% dengan 2 tugas melewati tenggat. Mohon dukungan koordinasi izin Kepala Lab.",
      readBy: [], createdAt: "2026-12-22T07:55:00"
    }
  ],

  activityLogs: [
    { id: "lg-1", projectId: "p1", actorId: "u4", action: "Menyebut @IFEST-Acara dengan prioritas Urgent", targetLabel: "Diskusi IFEST", timestamp: "2026-12-22T09:15:00" },
    { id: "lg-2", projectId: "p1", actorId: "u5", action: "Menambahkan lampiran pada tugas IF-04", targetLabel: "Checklist Teknis Kabel Proyektor", timestamp: "2026-12-22T08:50:00" },
    { id: "lg-3", projectId: "p1", actorId: "u4", action: "Meminta revisi pada tugas IF-06", targetLabel: "Desain cue card MC", timestamp: "2026-12-21T20:15:00" },
    { id: "lg-4", projectId: "p1", actorId: "u6", action: "Mengajukan review untuk tugas IF-05", targetLabel: "Draft rundown pembukaan", timestamp: "2026-12-21T17:40:00" },
    { id: "lg-5", projectId: "p1", actorId: "u2", action: "Mengubah status reimburse menjadi Sedang Dicek", targetLabel: "Lakban kain & kabel ties", timestamp: "2026-12-21T15:10:00" },
    { id: "lg-6", projectId: "p1", actorId: "u3", action: "Memperbarui tanggal follow-up pihak eksternal IF-09", targetLabel: "Dekanat & Sarpras Kampus", timestamp: "2026-12-19T14:25:00" },
    { id: "lg-7", projectId: "p2", actorId: "u3", action: "Mengunggah TOR & Proposal Semnas I-Talk ke File Vault", targetLabel: "Semnas I-Talk", timestamp: "2026-12-12T11:20:00" },
    { id: "lg-8", projectId: "p3", actorId: "u2", action: "Menyetujui pencairan reimburse Rp360.000", targetLabel: "Cetak modul peserta", timestamp: "2026-12-18T16:00:00" },
    { id: "lg-9", projectId: "p4", actorId: "u6", action: "Mengajukan reimburse sewa router cadangan Rp180.000", targetLabel: "CTF Competition", timestamp: "2026-12-21T18:30:00" },
    { id: "lg-10", projectId: "p5", actorId: "u2", action: "Menyetujui reimburse via eskalasi Bendahara Org", targetLabel: "Konsumsi rapat pembukaan", timestamp: "2026-12-16T10:15:00" }
  ]
};
