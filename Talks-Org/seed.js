window.SEED_DATA = {
  activeOrgAlert: true,
  currentRole: "admin",
  notificationsRead: false,

  roles: {
    admin: {
      name: "Andi Pratama",
      firstName: "Andi",
      initial: "A",
      avatarClass: "bg-purple",
      roleLabel: "Admin / Project Lead",
      canEdit: true,
      showOversightBanner: false
    },
    oversight: {
      name: "Aheng",
      firstName: "Aheng",
      initial: "A",
      avatarClass: "bg-blue",
      roleLabel: "Sekretaris (Pantau)",
      canEdit: false,
      showOversightBanner: true
    }
  },

  projects: [
    {
      id: "proj-hmif",
      name: "HMIF Tech Week 2025",
      category: "Event",
      color: "purple",
      memberCount: 14,
      description: "Koordinasi publikasi, sponsorship, dan rundown acara tahunan.",
      tasks: [
        {
          id: "t-1",
          title: "Finalisasi Desain Poster Publikasi",
          due: "Hari ini, 17:00",
          assignee: "Andi Pratama",
          priority: "high",
          done: false,
          showOnDashboard: true
        },
        {
          id: "t-2",
          title: "Desain Feed Instagram Countdown H-7",
          due: "Besok, 12:00",
          assignee: "Rina Wulandari",
          priority: "high",
          done: true,
          showOnDashboard: false
        },
        {
          id: "t-3",
          title: "Konfirmasi Pembicara Utama",
          due: "Selesai",
          assignee: "Andi Pratama",
          priority: "medium",
          done: true,
          showOnDashboard: false
        },
        {
          id: "t-4",
          title: "Finalisasi Proposal Sponsorship",
          due: "Selesai",
          assignee: "Aheng",
          priority: "low",
          done: true,
          showOnDashboard: false
        }
      ]
    },
    {
      id: "proj-presensi",
      name: "Mobile App Presensi",
      category: "Development",
      color: "blue",
      memberCount: 6,
      description: "Pengembangan fitur scan QR Code dan integrasi database akademik.",
      tasks: [
        {
          id: "t-5",
          title: "Testing API Login Mahasiswa",
          due: "Besok",
          assignee: "Andi Pratama",
          priority: "medium",
          done: false,
          showOnDashboard: true
        },
        {
          id: "t-6",
          title: "Integrasi Kamera QR Scanner",
          due: "24 Des 2026",
          assignee: "Budi Santoso",
          priority: "medium",
          done: false,
          showOnDashboard: false
        },
        {
          id: "t-7",
          title: "Setup Skema Database Akademik",
          due: "Selesai",
          assignee: "Budi Santoso",
          priority: "low",
          done: true,
          showOnDashboard: false
        },
        {
          id: "t-8",
          title: "Review Wireframe Halaman Presensi",
          due: "Selesai",
          assignee: "Rina Wulandari",
          priority: "low",
          done: true,
          showOnDashboard: false
        }
      ]
    },
    {
      id: "proj-rekrutmen",
      name: "Rekrutmen Anggota Baru",
      category: "HR & Internal",
      color: "green",
      memberCount: 8,
      description: "Seleksi berkas, jadwal wawancara, dan pengumuman kelulusan.",
      tasks: [
        {
          id: "t-9",
          title: "Rapat Koordinasi Panitia Inti",
          due: "Selesai",
          assignee: "Andi Pratama",
          priority: "low",
          done: true,
          showOnDashboard: true
        },
        {
          id: "t-10",
          title: "Rekapitulasi Nilai Wawancara Gelombang 1",
          due: "Selesai",
          assignee: "Tim HR",
          priority: "medium",
          done: true,
          showOnDashboard: false
        },
        {
          id: "t-11",
          title: "Publikasi Pengumuman Kelulusan",
          due: "22 Des 2026",
          assignee: "Rina Wulandari",
          priority: "high",
          done: false,
          showOnDashboard: false
        }
      ]
    }
  ],

  mentions: [
    {
      author: "Rina Wulandari",
      initial: "R",
      avatarClass: "bg-blue",
      projectId: "proj-hmif",
      projectName: "HMIF Tech Week 2025",
      quote: '"@Andi tolong cek draft caption Instagram sebelum di-publish sore ini ya."',
      time: "25 menit yang lalu"
    },
    {
      author: "Budi Santoso",
      initial: "B",
      avatarClass: "bg-orange",
      projectId: "proj-presensi",
      projectName: "Mobile App Presensi",
      quote: '"@Andi endpoint login versi staging sudah siap diuji untuk sprint ini."',
      time: "2 jam yang lalu"
    }
  ],

  members: [
    {
      name: "Andi Pratama",
      initial: "A",
      avatarClass: "bg-purple",
      badge: "Admin",
      role: "Project Lead",
      email: "andi@publish.id"
    },
    {
      name: "Aheng",
      initial: "A",
      avatarClass: "bg-blue",
      badge: "Sekretaris",
      role: "Pengawas & Mode Pantau",
      email: "aheng@publish.id"
    },
    {
      name: "Rina Wulandari",
      initial: "R",
      avatarClass: "bg-blue",
      badge: "",
      role: "UI/UX & Social Media Specialist",
      email: "rina@publish.id"
    },
    {
      name: "Budi Santoso",
      initial: "B",
      avatarClass: "bg-orange",
      badge: "",
      role: "Frontend & Mobile Developer",
      email: "budi@publish.id"
    }
  ],

  templates: [
    {
      title: "Event & Seminar",
      category: "Event",
      color: "purple",
      description: "Checklist lengkap untuk kepanitiaan acara kampus, sponsorship, dan publikasi."
    },
    {
      title: "Software Sprint",
      category: "Development",
      color: "blue",
      description: "Board pengembangan aplikasi dari tahap desain, integrasi API, hingga rilis."
    },
    {
      title: "Social Media Campaign",
      category: "Publikasi",
      color: "green",
      description: "Kalender konten mingguan, penulisan caption, dan alur persetujuan desain."
    }
  ],

  calendarEvents: {
    "2026-12-14": [
      {
        title: "Publish Teaser Video Tech Week",
        time: "10:00 WIB • Instagram & TikTok",
        tag: "event"
      }
    ],
    "2026-12-18": [
      {
        title: "Sprint Review Mobile App Presensi",
        time: "19:30 WIB • Google Meet",
        tag: "rapat"
      }
    ],
    "2026-12-22": [
      {
        title: "Pengumuman Lolos Wawancara",
        time: "15:00 WIB • Website Resmi",
        tag: "deadline"
      },
      {
        title: "Evaluasi Proker Akhir Tahun",
        time: "19:00 WIB • Ruang Rapat",
        tag: "rapat"
      }
    ],
    "2026-12-28": [
      {
        title: "Batas Pengumpulan Draft LPJ",
        time: "23:59 WIB",
        tag: "deadline"
      }
    ]
  },

  notifications: [
    {
      title: "Rina Wulandari menyebut kamu",
      meta: "HMIF Tech Week 2025 • 25 menit yang lalu",
      targetProjectId: "proj-hmif"
    },
    {
      title: "Pengingat RAB Q4",
      meta: "Batas akhir pengumpulan laporan • Urgent",
      targetTab: "page-calendar"
    }
  ]
};
