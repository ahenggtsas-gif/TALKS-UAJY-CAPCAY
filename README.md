# OrgHub — Prototipe Frontend Produktivitas Organisasi Mahasiswa

Prototipe **100% frontend statis** (HTML5, CSS3, Vanilla JavaScript — tanpa framework dan tanpa build step) untuk pengujian usabilitas (**System Usability Scale / SUS**) dengan 5 peran organisasi mahasiswa (*Ketua, Sekretaris, Bendahara, Koordinator, Anggota*).

> **Catatan keamanan & arsitektur (NFR-12):** Aplikasi ini tidak memiliki backend maupun autentikasi Google SSO asli. Seluruh data & hak akses (RBAC 2 lapis) disimulasikan di sisi klien menggunakan `localStorage` browser (`orgapp_state_v2` dan `orgapp_current_user_v2`) sehingga pengujian SUS paralel oleh banyak responden di perangkat masing-masing tidak saling menimpa.

## Cakupan Fitur (Opsi B — Gelombang 1 + G2 Uji SUS)

- **FR-01 – FR-03:** Login pemilih akun demo (7 akun), RBAC 2 lapis (`Mode Pantau` untuk BPH Inti), dan Beranda Global *Action-First*.
- **FR-04 – FR-08:** Daftar tugas + **Kanban 5 Kolom** (tombol kontekstual & drag-and-drop aman), kartu detail 2 lapis (*Progressive Disclosure*), sub-tugas/checklist, konfirmasi kesanggupan (`Sanggup` / `Ada Kendala`), alur `Ajukan Review` → `Setujui (Selesai)` / `Minta Revisi` (alasan wajib), serta anti-self-approval + eskalasi.
- **FR-09 – FR-10:** Kalender bulanan interaktif & tampilan Timeline tenggat (`meta.demoToday = 2026-12-22`), pengingat otomatis berjenjang (`TERLAMBAT`, `H-1`, `H-3`, `H-7`), notifikasi `@tag` terarah, dan *Banner Urgent Organisasi*.
- **FR-11 – FR-13:** *File Vault* (hanya tautan Drive `https://`), modul Reimburse ringan (SOP di sebelah form, anti-self-approval, eskalasi otomatis ke `Bendahara Org` bila proker belum memiliki `Bendahara Proker`), dan status transparan.
- **FR-14 – FR-19:** Templat & SOP + Arsip Periode Lalu (*Read-Only* permanen), Notulensi Rapat dengan konversi **`+ Jadikan Tugas`**, Diskusi kontekstual ringan (pendamping WA/Discord), status *Menunggu Pihak Eksternal*, *Plan Utama vs. Backup Plan*, dan indikator *Dependency* tugas.
- **FR-21 – FR-24:** Accordion *Activity Log / Audit Log*, modal **Panduan (`?`)**, deteksi duplikasi/typo judul, dan indikator beban tugas aktif PJ.
- Di luar cakupan rilis uji SUS ini: `FR-20` (Polling Rapat) dan `FR-25` (Ekspor CSV / Print View).

## Struktur Folder

```text
orghub/
├── index.html
├── vercel.json
├── .gitignore
├── README.md
├── css/
│   ├── tokens.css
│   └── style.css
└── js/
    ├── dom.js
    ├── seed-data.js
    ├── store.js
    ├── permissions.js
    ├── ui-shell.js
    ├── app.js
    └── views/
        ├── login-view.js
        ├── dashboard-view.js
        ├── org-view.js
        ├── archive-view.js
        ├── project-tasks.js
        ├── project-calendar.js
        ├── project-vault.js
        ├── project-finance.js
        ├── project-discussion.js
        └── project-view.js
```

## Cara Menjalankan Secara Lokal

Cukup buka `index.html` di browser modern, atau jalankan static server ringan:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Deploy ke GitHub Pages / Vercel

1. Ekstrak folder ini ke repository Git Anda dan lakukan `git push`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: OrgHub frontend prototype"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
2. **GitHub Pages:** *Settings → Pages → Build and deployment → Deploy from branch `main` (`/root`)*.
3. **Vercel:** Impor repository di dashboard Vercel dengan preset **Other** (tanpa build command, Output Directory `.`). File `vercel.json` sudah disertakan.

## Daftar 7 Akun Demo

| Akun | Nama | Peran Organisasi (Lapis 1) | Keanggotaan Proker (Lapis 2) |
| :--- | :--- | :--- | :--- |
| `u1` | Bima Mahendra | Ketua Org | `SEMNAS`: Ketua Proker (`SC`) • *Mode Pantau 4 proker lain* |
| `u2` | Nadia Paramita | Bendahara Org | `IFEST` & `WKSP`: Bendahara Proker (`Keuangan`) • *Eskalasi Reimburse* |
| `u3` | Tania Larasati | Sekretaris Org | `IFEST` & `SEMNAS`: Sekretaris Proker (`Administrasi`), `DEBAT`: Anggota (`Humas`) |
| `u4` | Arka Pratama | Pengurus | `IFEST` & `WKSP`: Koordinator (`Acara`), `SEMNAS`: Anggota (`Perkap`) |
| `u5` | Jonathan | Pengurus | `IFEST`: Anggota (`Acara`), `SEMNAS`: Anggota (`Logistik`), `WKSP`: Anggota (`Peserta`) |
| `u6` | Dinda Kirana | Pengurus | `IFEST`: Anggota (`Acara`), `CTF`: Sekretaris Proker (`Administrasi`), `DEBAT`: Koordinator (`Acara`) |
| `u7` | Raka Wijaya | Pengurus | `IFEST`, `WKSP`, `CTF`, `DEBAT`: Ketua Proker (`SC`) |

## Skenario Uji SUS (`T-01` s.d. `T-08`)

Buka tombol **Panduan** di pojok kiri bawah sidebar untuk melihat ringkasan `T-01` s.d. `T-08` dan arti seluruh badge/status secara langsung di dalam aplikasi.
