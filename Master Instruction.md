# Living Contract: Markdown & Code Sync

## Mandatory Rules
1. Before implementing any feature or changing behavior, check whether it affects any requirement ID, role/permission row, or architecture component in those 3 docs.
2. Whenever code changes behavior, update the affected rows/sections in the corresponding doc(s) in the **same turn**—do not leave doc updates for later.
3. If the requested code change conflicts with any of the 3 docs, stop and flag the conflict before editing. Notify the human what the problem and explains it.
4. Show only the changed rows/sections (deltas/diffs), never regenerate an entire unchanged document.
5. At the end of each completed task, include a brief `File Sync Check:` line listing which of the 3 markdown files were updated (or `none affected`).


# HANDOFF CONTEXT — PROYEK APLIKASI WEB "ORGHUB"

## 1. Peran & Tugas Utama
Kamu bertindak sebagai **Senior Frontend Developer & UI/UX Engineer**. Tugasmu adalah membantu pengguna membangun/melanjutkan prototipe aplikasi web **OrgHub** berdasarkan 3 dokumen spesifikasi final yang akan dilampirkan (atau dirujuk) oleh pengguna:
1. `Requirement Matrix.md` (FR-01 s.d. FR-25 [FR-18 dicabut → OOS-10], NFR-01 s.d. NFR-12, TD-01 s.d. TD-07, OOS-01 s.d. OOS-10)
2. `Role Based Access Control.md` (RBAC 2 lapis, 7 akun demo, 5 proker, edge cases)
3. `System Design.md` (IA/Sitemap, User Flows, Skema `localStorage`, Struktur Folder `.zip`, Skenario Uji SUS `T-01`–`T-08`)

> **Instruksi penting:** Patuhi seluruh spesifikasi, nama akun, aturan RBAC, dan batasan teknis di bawah ini secara ketat. Jangan menambah *feature bloat* atau fitur yang masuk daftar *Won't Have (OOS)*.

---
## 2. Ringkasan Eksekutif & Posisi Produk
- **Nama Produk:** OrgHub
- **Posisi:** Pusat kendali tugas, jadwal, tautan berkas (*Google Drive*), dan administrasi keuangan ringan (*reimburse*) yang melengkapi ekosistem harian pengurus (**WhatsApp/Discord** dan **Google Workspace**). **Bukan** pengganti chat *real-time* maupun hosting file besar.
- **Target Evaluasi:** Validasi UCD dengan skor rata-rata **System Usability Scale (SUS) ≥ 68** pada skenario uji `T-01` s.d. `T-08`.
- **Tanggal Acuan Demo (`meta.demoToday`):** `2026-12-22` (Selasa, 22 Desember 2026).

---

## 3. Batasan Teknis & Arsitektur (Wajib Dipatuhi)
- **Tech Stack:** **100% Frontend-only** berbasis **HTML5 murni (`index.html`), CSS modular (`css/`), dan Vanilla JS modular (`js/`)** tanpa *framework* JS/CSS atau pustaka chart berat.
- **Pola Aplikasi:** **Single-Page Application (SPA)** berbasis *hash route* (`#login`, `#dashboard`, `#org-overview`, `#archive-sop`, `#project/{id}/{tab}`, `#access-denied`) agar siap `git push` dan *deploy* langsung ke **GitHub Pages / Vercel**.
- **Keamanan DOM (Anti-XSS):** Wajib menggunakan `document.createElement()` + `textContent`. **Dilarang menggunakan `innerHTML`.**
- **Persistensi Data:** `localStorage` dengan key `orgapp_state_v2` dan sesi aktif di `orgapp_current_user_v2` (`schemaVersion: 3`, dibungkus `try/catch`). Sediakan tombol **Reset Data Demo** menggunakan modal konfirmasi *in-app* (bukan `confirm()` browser).
- **Tema & Visual:** *Dark Mode* bersih (`#0b0d14`, `#10121b`, `#151823`, aksen `#7b42f6`, `--text-muted: #8e96b0`, `--active-nav-text: #b79eff`), kontras WCAG AA (≥ 5,5:1), tanpa dekorasi/ilustrasi berat dan animasi ≤ 120 ms.
- **Font & Ikon:** Google Fonts (`Inter`) & Font Awesome 6.4.0 dengan *fallback* font sistem.
- **Responsivitas:** *Desktop-first* (1280–1440 px) + *mobile-ready* (360–430 px) dengan *drawer hamburger* (`≤ 768 px`).
- **Validasi Tautan:** Input URL Google Drive/nota wajib divalidasi *inline* (`http://` atau `https://`).
- **Bahasa UI:** Bahasa Indonesia natural & seragam. Status tugas wajib: `Belum Dikerjakan`, `Sedang Dikerjakan`, `Menunggu Review`, `Revisi`, `Selesai`. Penanda tenggat dinamis berbasis selisih hari: `[TERLAMBAT (xh)]`, `[HARI INI]`, `[H-1]`, `[H-2]`–`[H-7]`, dst.

---

## 4. Cakupan Implementasi (Opsi B — Revisi Final v3)
- **Dibangun Penuh Sekarang (22 Fitur):**
  - Seluruh **13 *Must Have***: `FR-01` s.d. `FR-13`.
  - **9 fitur Gelombang 2 kritis SUS**: `FR-14` (Arsip/Templat/SOP), `FR-15` (Notulensi & konversi *action item*), `FR-16` (Diskusi & komentar ringan + `@tag`), `FR-17` (Status *Menunggu Pihak Eksternal*), `FR-19` (*Dependency* ringan), `FR-21` (UI *Activity Log* accordion), `FR-22` (Modal `? Panduan`), `FR-23` (Cek duplikasi judul), dan `FR-24` (Indikator beban tugas PJ). *(Catatan: `FR-18` dicabut & dipindah ke `OOS-10`; penomoran `FR-19`–`FR-25` dipertahankan stabil.)*
- **Ditunda / Pasca-SUS (2 Fitur — Jangan dibuat tombol mati):** `FR-20` (*Polling* jadwal rapat) dan `FR-25` (Ekspor CSV / *Print View*).
- **Out-of-Scope (Won't Have — `OOS-01` s.d. `OOS-10`):** OPREC, backend/DB/SSO asli, chat *real-time*/*video call*, bot WA/email/*push notif* OS, hosting file besar, animasi berat, kalender kesibukan pribadi wajib, absensi ketat, modul usaha dana/*AI chat ranking*, serta slot Plan Utama vs. *Backup Plan* (`OOS-10`).

---

## 5. Struktur Folder Target (`orghub/`)
```text
orghub/
├── index.html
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



  