# **BAGIAN 3 — SYSTEM DESIGN LENGKAP (UX & TEKNIS FRONTEND SPA `.html`) — REVISI FINAL v3**

## **3.1 *Information Architecture* (IA / *Sitemap*) — SPA 1 File `index.html` (2 Level)**

Aplikasi dibangun menggunakan **HTML5 murni (`index.html`), CSS modular (`css/`), dan JavaScript vanilla modular (`js/`)** dengan pola **Single-Page Application (SPA)** berbasis *hash route* (`#dashboard`, `#org-overview`, `#project/p1/tugas`, dll.) sehingga **100% kompatibel dengan GitHub Pages dan Vercel**.

```
[ index.html ] (Shell Tunggal: Sidebar + Topbar [Global Search Scoped RBAC, Tanggal Demo, Lonceng Notif Interaktif] + Area Konten + Modal Global + Toast Root)
│
├── #login  (view: #page-login)  --> Simulasi Masuk / Pilih 7 Profil Akun Demo
│                                    + Catatan Jujur Client-Side Storage
│
├── === LEVEL 1: RUANG KERJA GLOBAL ===
│   ├── #dashboard  (view: #page-dashboard — "Beranda Saya", Action-First)
│   │     ├── Banner Alert Mendesak Organisasi (dari ketua_org)
│   │     ├── Greeting + Tanggal Dinamis (meta.demoToday: "Selasa, 22 Desember 2026")
│   │     ├── Grid 3 Statistik Adaptif Peran:
│   │     │     • Non-Anggota: Tugas Selesai | Proker Aktif | Menunggu Review Saya
│   │     │     • Anggota    : Tugas Selesai | Proker Aktif | Menunggu Di-review Koor / Revisi
│   │     ├── Tugas Saya Lintas Proker (Urut Deadline Terdekat + Badge Proker & Peran)
│   │     ├── Jadwal 7 Hari & Tenggat Tugas ([TERLAMBAT]/[HARI INI]/[H-1]/[H-3]/[H-7]) & Ringkasan Reimburse Saya
│   │     └── Recent Mentions Interaktif (klik → tab spesifik / modal detail tugas) + Form Mention Cepat 1 Arah (scoped RBAC)
│   │
│   ├── #org-overview  (view: #page-org-overview — Hanya BPH Inti: orgRole != "reguler")
│   │     ├── Kartu Ringkasan 5 Proker (% Selesai, Tugas H-1, [Pantau / Buka])
│   │     ├── Ringkasan Keuangan/Reimburse Lintas Proker (seluruh BPH Inti — P)
│   │     ├── Daftar Anggota & Role Lintas Proker
│   │     ├── Manajemen Proker Baru & Penugasan Role (khusus ketua_org)
│   │     └── Form Kirim Pengumuman Urgent Organisasi + @tag (khusus ketua_org)
│   │
│   └── #archive-sop  (view: #page-archive-sop — Aktif di Opsi B: FR-14)
│         ├── Tab Filter: Templat & SOP | Arsip Referensi Lintas Periode (Read-Only)
│         └── Form Tambah/Perbarui Templat & SOP (eksklusif sekretaris_org)
│
├── === LEVEL 2: RUANG KERJA PROKER ===
│   └── #project/{projectId}/{tab}  (view: #page-project)
│         Header Tetap: Nama Proker | Badge Peran Aktif
│                       | Banner Mode Pantau (bila P — tetap izinkan masukan Diskusi/Komentar) | Lonceng Notif
│         6 Tab Kontekstual (Seluruhnya Aktif di Opsi B):
│         ├── tab=ringkasan   (Snapshot Lintas Divisi [non-Anggota/BPH], Info Proker,
│         │                    Daftar Anggota, Accordion Activity Log [FR-21])
│         ├── tab=tugas       (Papan Kanban & Daftar Tugas — Kartu 2 Lapis + Approval +
│         │                    Opsi C Anggota + Menunggu Eksternal [FR-17] + Dependency [FR-19] +
│         │                    Indikator Beban PJ [FR-24] + Cek Duplikasi [FR-23] + @tag Komentar)
│         ├── tab=kalender    (Kalender Bulanan, Timeline, Penanda Tenggat Dinamis,
│         │                    & Agenda Manual [FR-08])
│         ├── tab=vault       (File Vault Tautan Drive + Pencarian Cerdas + Validasi URL Inline +
│         │                    Cek Duplikasi [FR-23] + Tombol Arsipkan khusus sekretaris_org)
│         ├── tab=keuangan    (Pengajuan Nota & Tabel Verifikasi Reimburse + SOP Upload +
│         │                    Anti-Self-Approval & Eskalasi Bendahara Org)
│         └── tab=diskusi     (Notulensi Rapat & "+ Jadikan Tugas" [FR-15] +
│                              Diskusi Kontekstual Ringan [FR-16])
│
├── #access-denied  (view: #page-access-denied) --> Pesan "Akses Dibatasi" bila route ilegal
│
└── Sidebar Kiri Tetap (Desktop) / Drawer Hamburger (Mobile ≤ 768 px):
    • Tombol [+ Proker Baru]  (khusus ketua_org — selain itu disembunyikan!)
    • Beranda                 (#dashboard)
    • Pengawasan Org          (#org-overview — hanya BPH Inti)
    • Proker Saya             (daftar proker di memberships[] + label peran)
    • Mode Pantau             (hanya BPH Inti: proker yang tidak diikuti sebagai pelaksana)
    • Arsip & SOP             (#archive-sop)
    • Footer Akun: Profil Aktif | [? Panduan & Skenario SUS] | [Ganti Akun] | [Reset Data Demo]
```

## **3.2 *User Flows* Kritis (UF-01 s.d. UF-05)**

### **UF-01 — Delegasi Tugas → Konfirmasi → *Progressive Disclosure* → *Approval***

```
[Koor: Arka di p1/Acara] Klik "+ Buat Tugas" -> Isi judul (cek duplikasi halus),
   divisi, jobdesc, deadline, PJ (lihat indikator beban tugas PJ, pilih Jonathan [Acara])
   -> (Opsional) Tambah sub-tugas, checklist, dependency, flag menunggu eksternal
   -> Simpan -> Status: "Belum Dikerjakan" | Konfirmasi PJ: "Menunggu Konfirmasi"
   -> Notifikasi otomatis masuk ke PJ & tercatat di activityLogs
        |
        v
[Anggota: Jonathan] Buka #dashboard -> Klik tugas di urutan deadline terdekat
   -> Lihat Kartu Ringkas (tanpa form sub-tugas rumit)
   -> Klik "Sanggup" (atau "Ada Kendala" + alasan -> notif kembali ke Koor!)
   -> Mulai kerja -> Ubah status ke "Sedang Dikerjakan"
   -> Selesai -> Klik "Ajukan Review" -> Status: "Menunggu Review"
        |
        v
[Koor/Ketua] Buka tugas (validasi anti-self-approval; bila PJ=ketua_proker -> eskalasi ke ketua_org)
   ├── Klik "Setujui (Selesai)" -> Status: "Selesai" -> Progres lintas divisi diperbarui
   └── Klik "Minta Revisi"      -> Wajib isi alasan -> Status: "Revisi" -> Notif prioritas ke Anggota
```

### **UF-02 — Pengumpulan Nota & Verifikasi *Reimburse* Terpusat (dengan *Anti-Self-Approval*)**

```
[Anggota/PJ] Buka tab "Keuangan" -> Lihat SOP ringkas upload nota tepat di samping form
   -> Isi nominal, tanggal, kategori, deskripsi, & tautan bukti nota (validasi URL inline http(s)://)
   -> Klik "Ajukan Reimburse" -> Status: "Diajukan" (notif ke Bendahara Proker / Bendahara Org)
        |
        v
[Bendahara Proker] Buka tabel verifikasi (filter: Diajukan / Sedang Dicek / Revisi / Cair)
   -> Validasi anti-self-approval (bila pengaju == Bendahara Proker -> naik ke Ketua Proker / Bendahara Org)
   ├── Data lengkap & valid -> Klik "Setujui / Cair" -> Status: "Disetujui / Cair"
   └── Bukti kurang jelas   -> Klik "Minta Revisi" + catatan -> Notif kembali ke Pengaju
        |
        v
[BPH Inti] Pantau total rekap & status seluruh 5 proker di #org-overview
```

### **UF-03 — Perpindahan *Multi-Role*, *Mode Pantau*, & *Redirect* Ganti Akun**

```
[Bima/Nadia/Tania — BPH Inti] Login di #login -> Masuk #dashboard
   -> Buka "#org-overview" -> Klik proker yang tidak diikuti sebagai pelaksana
      ==> Seluruh tab proker terbuka dalam "Mode Pantau" (banner biru)
      ==> Khusus Tania (sekretaris_org): tombol "Arsipkan" tetap muncul di tab File Vault
      ==> Khusus Nadia (bendahara_org): verifikasi eskalasi reimburse muncul di p2, p4, p5

[Arka — reguler] Login -> Di sidebar hanya tampil p1, p2, p3 (p4 & p5 tersembunyi)
   -> Buka p1 (koordinator, Acara) ==> Kartu 2 lapis + "+ Buat Tugas" + "Approve" aktif
   -> Pindah ke p2 (anggota, Perkap) ==> UI berubah ringkas
   -> Coba paksa URL #project/p4 ==> Tampil view "#page-access-denied"
   -> Klik "Ganti Akun" ==> hash URL otomatis di-reset ke #dashboard
```

## **3.3 Skema Data *Client-Side* (Objek `localStorage`: `orgapp_state_v2`)**

Koleksi utama di `window.AppStore`:

* **`meta`**: `{ schemaVersion: 3, demoToday: "2026-12-22", appName, orgName }`  
* **`users[]`**: `id`, `name`, `nim`, `orgRole`, `cohort`, `initials`, `avatarColor`, `demoHint` (7 akun demo `u1`–`u7`, `u7` \= **Raka Wijaya**)  
* **`projects[]`**: `id`, `code`, `name`, `shortName`, `period`, `status`, `description`, `divisions[]`, `startDate`, `eventDate`, `dotColor` (5 proker `p1`–`p5`)  
* **`memberships[]`**: `id`, `userId`, `projectId`, `roles[]`, `division` (`u5` di `p1` \= `Acara`; `u3` di `p2` \= `["sekretaris_proker"]`)  
* **`tasks[]`**: `id`, `projectId`, `code`, `title`, `description`, `division`, `assigneeId`, `createdBy`, `status` (`todo | in_progress | review | revision | done`), `priority` (`normal | tinggi | urgent`), `dueDate`, `commitmentStatus` (`menunggu | sanggup | kendala`), `commitmentNote`, `dependsOnTaskId`, `externalWait` (`null` atau `{ party, lastFollowUp }`), `subtasks[]`, `attachments[]` (`{ id, title, url, uploadedBy, createdAt }`), `comments[]`  
* **`events[]`**: `id`, `projectId`, `date`, `title`, `tag` (`rapat | deadline | keuangan | event`), `createdBy`  
* **`minutes[]`** *(Notulensi `FR-15`)*: `id`, `projectId`, `date`, `title`, `attendees`, `summary`, `actionItems[]` (`{ id, text, division, suggestedAssigneeId, convertedTaskId }`), `createdBy`  
* **`approvals[]`**: `id`, `taskId`, `reviewerId`, `decision`, `note`, `timestamp`  
* **`documents[]`**: `id`, `projectId`, `uploadedBy`, `scope` (`aktif | templat_sop | arsip`), `category`, `title`, `driveUrl`, `tags[]`, `division`, `description`, `period`, `updatedAt`, `comments[]`, `isArchived`  
* **`reimbursements[]`**: `id`, `projectId`, `requesterId`, `title`, `category`, `amount`, `txDate`, `receiptUrl`, `status` (`diajukan | dicek | revisi | cair`), `reviewerId`, `reviewNote`, `updatedAt`  
* **`alerts[]`**: `id`, `level` (`org | project`), `projectId`, `targetTab` (`ringkasan | tugas | kalender | vault | keuangan | diskusi | null`), `targetTaskId` (`string | null`), `authorId`, `targetUserIds[]`, `mentionTag`, `severity` (`info | urgent`), `title`, `message`, `readBy[]`, `createdAt`  
* **`discussions[]`** *(Diskusi ringan `FR-16`)*: `id`, `projectId`, `authorId`, `text`, `tags[]`, `isUrgent`, `createdAt`  
* **`activityLogs[]`**: `id`, `projectId`, `actorId`, `action`, `targetLabel`, `timestamp`

## **3.4 Struktur Folder Paket `.zip` (Opsi A — Siap GitHub & Vercel)**

```
orghub/
├── index.html
├── README.md                    # Panduan deploy GitHub Pages / Vercel & ringkasan akun demo
├── css/
│   ├── tokens.css               # Design tokens Dark Mode & kontras WCAG AA
│   └── style.css                # Layout SPA, komponen, Kanban, kalender, responsif mobile
└── js/
    ├── dom.js                   # Helper createElement + textContent (tanpa innerHTML) + validasi URL
    ├── seed-data.js             # 7 akun, 5 proker, ±38 tugas, reimburse, notulensi, SOP & arsip 2025
    ├── store.js                 # Persistensi localStorage, logActivity, helper tanggal H-7/H-3/H-1
    ├── permissions.js           # RBAC 2 lapis, anti-self-approval tugas & reimburse, eskalasi
    ├── ui-shell.js              # Sidebar/drawer, topbar, lonceng notif, modal global, toast, ? Panduan
    ├── app.js                   # Router hash SPA, deep-link notifikasi/mention, & inisialisasi
    └── views/
        ├── login-view.js        # Pemilih 7 akun demo + catatan client-side storage
        ├── dashboard-view.js    # Beranda action-first, 3 statistik adaptif, mentions klik-langsung
        ├── org-view.js          # Pengawasan 5 proker, rekap keuangan, buat proker, atur peran, alert
        ├── archive-view.js      # Templat, SOP, & Arsip lintas periode terlingkup peran (FR-14)
        ├── project-tasks.js     # Tab Tugas: Daftar, Kanban 5 kolom, modal 2 lapis, FR-17/19/23/24
        ├── project-calendar.js  # Tab Kalender: grid bulanan, timeline, & agenda manual (FR-08)
        ├── project-vault.js     # Tab File Vault: tautan Drive, pencarian, duplikasi, Arsipkan
        ├── project-finance.js   # Tab Keuangan: reimburse V(O), SOP, anti-self-approval & eskalasi
        ├── project-discussion.js# Tab Diskusi & Notulensi (+ Jadikan Tugas)
        └── project-view.js      # Shell ruang kerja proker, header tetap, & tab Ringkasan (FR-13/21)
```

## **3.5 Skenario Tugas Uji SUS ≥ 68 (`T-01` s.d. `T-08` — Seluruhnya Aktif di Opsi B)**

| Kode Tugas | Akun / Peran Penguji | Skenario Tugas Nyata | FR yang Diuji |
| ----- | ----- | ----- | ----- |
| **T-01** | `u5` — **Jonathan** *(Anggota)* | Temukan tugas paling mendesak `[H-1]` (kabel proyektor) dari proker mana, lalu ajukan review. | `FR-02`, `FR-05`, `FR-06`, `FR-09` |
| **T-02** | `u5` — **Jonathan** *(Anggota)* | Gunakan *toggle* `Semua Tugas Proker (Hanya Lihat)`, cek peringatan *dependency*, lalu ajukan nota kabel **Rp85.000**. | `FR-04`, `FR-12`, `FR-19` |
| **T-03** | `u4` — **Arka** *(Multi-Role)* | Buat tugas baru dengan 2 sub-tugas untuk **Jonathan** (`Acara`) di IFEST sambil melihat indikator beban tugas PJ, cek status kesanggupan, lalu pindah ke Semnas I-Talk. | `FR-01`, `FR-03`, `FR-04`, `FR-05`, `FR-07`, `FR-24` |
| **T-04** | `u4` — **Arka** *(Koordinator)* | Setujui/minta revisi tugas yang menunggu review di IFEST, kirim `@tag` ke tim terkait, lalu buka `tab=kalender` untuk menambah 1 agenda rapat dan mengecek tampilan Timeline. | `FR-06`, `FR-08`, `FR-10` |
| **T-05** | `u3` — **Tania** *(Sekretaris Org)* | Daftarkan tautan surat baru di File Vault (cek peringatan duplikasi) & cari lewat tag/kategori, lalu tandai tugas administratif dengan *flag* **Menunggu Pihak Eksternal**. | `FR-11`, `FR-14`, `FR-17`, `FR-23` |
| **T-06** | `u3` — **Tania** *(Sekretaris)* | Catat poin rapat di **Notulensi**, konversi 1 *action item* menjadi tugas, cek *Activity Log*, dan verifikasi arsip tahun 2025 terkunci *read-only*. | `FR-14`, `FR-15`, `FR-21` |
| **T-07** | `u2` — **Nadia** *(Bendahara Org/Proker)* | Periksa pengajuan *reimburse* belum lengkap di IFEST, minta revisi \+ alasan, lalu cek total dana disetujui lintas 5 proker di `#org-overview`. | `FR-12`, `FR-13` |
| **T-08** | `u1` — **Bima** *(Ketua Org)* | Identifikasi proker paling rawan terlambat, buka dalam *Mode Pantau*, dan kirim 1 **Pengumuman Urgent Organisasi** (`@tag`). | `FR-03`, `FR-10`, `FR-13` |

