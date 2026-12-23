# **BAGIAN 2 — MATRIKS RBAC DUA LAPIS (*TWO-LAYER PROJECT-SCOPED RBAC*) — REVISI FINAL v3**

Sistem menerapkan **RBAC Dua Lapis**:

$\text{IzinEfektif}(u,p)=\text{IzinLapis1}({\text{orgRole}}_{u})\cup \bigcup\limits_{r\in {\text{projectRoles}}_{u,p}}^{}\text{IzinLapis2}(r)$

## **2.1 Legenda Hak Akses**

* **V** (*View*): Melihat data/halaman penuh dalam lingkup modul tersebut.  
* **P** (*Pantau / Read-Only Oversight*): Melihat ringkasan & data secara *read-only* tanpa tombol buat/edit/hapus/*approve* (*banner* **Mode Pantau** tampil).  
* **C** (*Create*): Menambah data baru.  
* **E** (*Edit*): Mengubah data yang sudah ada.  
* **D** (*Delete*): Menghapus data (hanya item aktif, bukan arsip *read-only*).  
* **A** (*Approve / Verify*): Menyetujui, menolak, atau meminta revisi tugas / pengajuan *reimburse*.  
* **(O)** (*Own / Assigned / Division Scope*): Dibatasi hanya pada item miliknya sendiri (`uploadedBy` / `createdBy` / `assigneeId`), yang ditugaskan padanya, atau divisinya saja (`perm.division === item.division`).  
* **—** (*No Access / Hidden*): Tidak ada akses; **menu/tombol disembunyikan dari UI** (*conditional rendering*).

  ## **2.2 Tabel RBAC Lapis 1 — Peran Tingkat Organisasi (`orgRole`)**

*(Berlaku di seluruh 5 proker sebagai fondasi pengawasan BPH Inti — **seluruh BPH Inti mendapat akses `P` (Mode Pantau Read-Only) di seluruh tab proker serta Rekap Keuangan Lintas Proker**, dengan tiga pengecualian operasional resmi: (1) BPH Inti tetap dapat memberi masukan melalui Diskusi, Komentar, & `@tag`; (2) tombol **`Arsipkan`** tetap tersedia bagi `sekretaris_org`; dan (3) eskalasi *anti-self-approval* tugas & *reimburse*.)*

| Modul / Aksi Tingkat Organisasi | `ketua_org` | `sekretaris_org` | `bendahara_org` | `reguler` | Catatan Visibilitas UI & Aturan |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **Daftar Seluruh 5 Proker (`#org-overview`)** | V, P | V, P | V, P | — | Menu *Pengawasan Org* hanya tampil untuk BPH Inti; `reguler` hanya melihat *Proker Saya*. |
| **Kelola Proker Baru (`+ Proker Baru`) & Penetapan Anggota/Role** | V, C, E | V | V *(lihat)* | — | Tombol `+ Proker Baru` & form penetapan `memberships[]` hanya tampil untuk `ketua_org`. |
| **Kirim Pengumuman *Urgent* Tingkat Organisasi** | V, C | V | V | V *(baca)* | Hanya `ketua_org` yang dapat memicu *banner alert* global/tertarget `@tag` (bersifat *append-only* tanpa edit/hapus pasca-terbit demi rekam jejak). |
| **Arsip Referensi Lintas Periode (*Read-Only*) (`FR-14`)** | V | V, C *(arsipkan)* | V *(keuangan)* | V *(bila relevan)* | **Eksklusif `sekretaris_org`** yang dapat menekan tombol **`Arsipkan`** pada berkas (termasuk saat *Mode Pantau*). Setelah berstatus *Arsip*, `E`/`D` terkunci untuk seluruh peran. |
| **Templat & SOP Organisasi (`FR-14`)** | V | V, C, E | V | V | **Eksklusif `sekretaris_org`** yang memperbarui SOP & templat organisasi lintas periode (`D` tidak tersedia). |
| **Rekap Keuangan Lintas Proker (`FR-12`)** | P, A *(eskalasi)*\* | P | V, P *(rekap)*, A *(eskalasi)*\* | — | \*`bendahara_org` memverifikasi *reimburse* jika proker belum punya `bendahara_proker` aktif; bila pengaju adalah `bendahara_org`, eskalasi *anti-self-approval* naik ke `ketua_org`. |
| **Akses *Mode Pantau* Seluruh Tab Proker** | P *(+ Diskusi/Komentar)*, A *(eskalasi)*\* | P *(+ Diskusi/Komentar, `Arsipkan`)*, A *(eskalasi)*\* | P *(+ Diskusi/Komentar)* | — | \*`ketua_org` menerima eskalasi *approval* tugas `ketua_proker`; jika `ketua_proker` tersebut sekaligus `ketua_org`, eskalasi dialihkan ke `sekretaris_org`. |

## **2.3 Tabel RBAC Lapis 2 — Peran Tingkat Proker (`projectRoles[]`)**

*(Berlaku di dalam tampilan `#project/{id}/{tab}` sesuai pasangan `(userId, projectId)`.)*

| Modul / Objek di Dalam Proker | `ketua_proker` | `bendahara_proker` | `sekretaris_proker` | `koordinator` | `anggota` | Aturan Khusus & Conditional Rendering UI |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| **1\. Beranda Proker & *Snapshot* Lintas Divisi (`FR-03`, `FR-13`)** | V *(penuh)* | V *(progres)* | V *(penuh)* | V *(penuh)* | — *(ringkas saja)* | Anggota tidak melihat tabel analitik lintas divisi penuh di `ringkasan`. |
| **2\. Kartu Tugas — Lihat & Buat/Ubah/Hapus (`FR-04`)** | V, C, E, D | V *(semua RO)* | **V, C, E, D (O)**\* | V, C (O), E (O), D (O) | V *(default: O, toggle semua RO)*, E (status) | \*`sekretaris_proker` memiliki hak **C, E, D** (bisa membuat, mengubah, serta **menghapus tugas lingkup `Administrasi` atau buatannya sendiri** selama belum `Selesai`). `bendahara_proker` melihat daftar tugas proker secara *read-only* untuk mendukung verifikasi relevansi pengeluaran. Default layar Anggota: **`Tugas Saya`**, dengan *toggle* **`Semua Tugas Proker (Hanya Lihat)`**. |
| **3\. Lapisan Detail Kartu: Sub-tugas & *Checklist* (`FR-05`)** | V, C, E, D | **V (O) *(Keuangan)*** | V, C (O), E (O) | V, C (O), E (O), D (O) | V (O) *(ringkas)* | *Progressive disclosure*: `bendahara_proker` **dapat melihat detail sub-tugas & *checklist* khusus divisi `Keuangan`**; form tambah sub-tugas tersembunyi di layar Anggota. |
| **4\. *Approval* Penyelesaian Tugas (`FR-06`)** | A *(semua)* | A (O) *(Keuangan)* | A (O) *(Administrasi)* | A (O) *(divisinya)* | — *(Ajukan saja)* | **Anti-*self-approval*:** `assignee` tidak dapat menyetujui tugasnya sendiri. Jika `assignee` adalah `ketua_proker`, eskalasi *approval* naik ke `ketua_org` (`u1` Bima). |
| **5\. Konfirmasi Kesanggupan PJ (`FR-07`)** | V, E (O) | V, E (O) | V, E (O) | V, E (O) | V (O), E (O) | Siapa pun yang menjadi `assigneeId` (PJ) menekan `Sanggup` atau `Ada Kendala` (+ alasan). |
| **6\. Status *"Menunggu Pihak Eksternal"* (`FR-17`)** | V, E | V, E (O) | V, E | V, E (O) | V (O) | Aktif di Opsi B. `(O)` sesuai divisi (`Keuangan` bagi Bendahara, divisi sendiri bagi Koordinator). |
| **7\. Kalender & *Timeline* (`FR-08`)** | V, C, D | **V, C (O) *(Keuangan/Deadline)*** | V, C | V, C (O) | V | **`bendahara_proker`** dapat menambah agenda manual bertag **`keuangan` / `deadline`**; `ketua_proker` dapat menghapus agenda manual (`D`). *(Slot Backup Plan dicabut ke `OOS-10`.)* |
| **8\. *Polling* Blok Waktu Rapat (`FR-20`)** | — *(Pasca-SUS)* | — | — | — | — | Ditunda pada Opsi B. |
| **9\. *File Vault* — Tautan Aktif & Lampiran Tugas (`FR-11`)** | V, C, E, D | V, C (O), E (O) | V, C, E, D | V, C (O), E (O) | **V, C, E (O), D (O)\*** | \*Anggota boleh menambah, **mengedit, dan menghapus lampiran tautan buatannya sendiri selama tugas belum berstatus `Selesai`**. Item `isArchived === true` selalu *read-only*. |
| **10\. Pengajuan Nota & Verifikasi *Reimburse* (`FR-12`)** | V *(rekap)*, C (O), A *(eskalasi)*\* | V, C (O), A | V (O), C (O) | V (O), C (O) | V (O), C (O) | **Anti-*self-approval* Reimburse:** jika pengaju adalah `bendahara_proker`, verifikasi naik ke `ketua_proker` (atau `bendahara_org` bila proker tanpa bendahara aktif; naik ke `ketua_org` bila pengaju `bendahara_org`). Rincian nota tidak diubah langsung oleh Bendahara demi integritas audit (perbaikan via status `Revisi`). |
| **11\. Notulensi Rapat & Konversi *Action Item* (`FR-15`)** | V, C | V | V, C | V, C *(divisi)* | V | Aktif di Opsi B \+ tombol `+ Jadikan Tugas` (notulensi bersifat *append-only* demi rekam jejak rapat). |
| **12\. Diskusi Kontekstual, Komentar, & `@tag` (`FR-10`, `FR-16`)** | V, C | V, C | V, C | V, C | V, C | **Semua anggota proker serta BPH Inti dalam Mode Pantau** boleh mengirim masukan via diskusi, komentar (termasuk `@tag` di komentar tugas), dan mention ringan (tanpa edit pasca-kirim). |
| **13\. *Activity Log* Perubahan Ringan (`FR-21`)** | V | V | V | V | — | Aktif di Opsi B dalam bentuk *accordion* tertutup default di `ringkasan` proker bagi seluruh peran manajerial & BPH Inti. |
| **14\. Ekspor Rekap CSV / *Print View* (`FR-25`)** | — *(Pasca-SUS)* | — | — | — | — | Ditunda pada Opsi B. |

## **2.4 Skenario Simulasi Multi-Role (5 Proker & 7 Akun Demo — Revisi Final v2)**

| Akun Demo | `orgRole` | `p1`: IFEST — Mobile UI/UX | `p2`: Semnas I-Talk | `p3`: Workshop IFEST | `p4`: CTF Competition | `p5`: Debat Community | Tujuan Pengujian Demo |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| **u1 — Bima Mahendra** *(Ketua Org)* | `ketua_org` | *(Mode Pantau — semua tab)* | **`ketua_proker`** *(SC/Aktif)* | *(Mode Pantau — semua tab)* | *(Mode Pantau — semua tab)* | *(Mode Pantau — semua tab)* | *Mode Pantau* vs `ketua_proker` aktif \+ *alert* organisasi \+ eskalasi *anti-self-approval* `u7`. |
| **u2 — Nadia Paramita** *(Bendahara Org)* | `bendahara_org` | **`bendahara_proker`** *(Keuangan)* | *(Mode Pantau \+ Eskalasi Reimburse)* | **`bendahara_proker`** *(Keuangan)* | *(Mode Pantau \+ Eskalasi Reimburse)* | *(Mode Pantau \+ Eskalasi Reimburse)* | Verifikasi *reimburse*, detail sub-tugas Keuangan, & eskalasi `bendahara_org` di proker tanpa bendahara aktif. |
| **u3 — Tania Larasati** *(Sekretaris Org)* | `sekretaris_org` | **`sekretaris_proker`** *(Administrasi)* | **`sekretaris_proker`** *(Administrasi — 1 Peran Saja)* | *(Mode Pantau \+ `Arsipkan`)* | *(Mode Pantau \+ `Arsipkan`)* | **`anggota`** *(Humas)* | Peran tunggal bersih di `p2`, hak C/E/D tugas Administrasi, arsip *read-only* di `Mode Pantau`, & pindah peran ke Anggota di `p5`. |
| **u4 — Arka Pratama** *(Koordinator)* | `reguler` | **`koordinator`** *(Acara)* | **`anggota`** *(Perkap)* | **`koordinator`** *(Acara)* | *(Ditolak — tak tampil)* | *(Ditolak — tak tampil)* | **Perpindahan UI Koordinator ↔ Anggota** \+ pasangan uji `T-03` satu divisi (`Acara`) dengan Jonathan. |
| **u5 — Jonathan** *(Anggota)* | `reguler` | **`anggota`** *(Acara)*\* | **`anggota`** *(Logistik)* | **`anggota`** *(Peserta)* | *(Ditolak)* | *(Ditolak)* | **Pengalaman *Action-First* murni Anggota** \+ valid dengan skenario `T-03` Arka (`Acara`). |
| **u6 — Dinda Kirana** *(Anggota/PH Proker)* | `reguler` | **`anggota`** *(Acara)* | *(Ditolak)* | *(Ditolak)* | **`sekretaris_proker`** *(Administrasi)* | **`koordinator`** *(Acara)* | Pengurus reguler yang menjadi PH/Koor di proker lain. |
| **u7 — Raka Wijaya** *(Ketua Proker)*\* | `reguler` | **`ketua_proker`** *(SC)* | *(Ditolak)* | **`ketua_proker`** *(SC)* | **`ketua_proker`** *(SC)* | **`ketua_proker`** *(SC)* | Nama diubah dari *Raka Pratama* menjadi **Raka Wijaya** agar tidak tertukar dengan *Arka Pratama* saat uji `@tag`. |

*(Catatan perubahan: `u5` Jonathan di `p1` disesuaikan ke divisi **`Acara`** agar skenario `T-03` valid; `u3` Tania di `p2` disederhanakan menjadi **1 peran saja** yakni `sekretaris_proker`; `u7` diubah menjadi **Raka Wijaya**.)*

**Aturan *Edge Cases* RBAC Wajib di Kode:**

1. **Anti-*Self-Approval* Tugas & Reimburse:** Jika `task.assigneeId === currentUser.id`, tombol `Setujui (Selesai)` dinonaktifkan; jika `task` dimiliki `ketua_proker`, eskalasi naik ke `ketua_org` (`u1` Bima) — dan bila `ketua_proker` tersebut sekaligus `ketua_org`, eskalasi dialihkan ke `sekretaris_org` (`u3` Tania). Untuk *reimburse*, `requesterId === currentUser.id` naik ke `ketua_proker`, atau ke `bendahara_org` bila proker belum memiliki `bendahara_proker` aktif, dan ke `ketua_org` bila pengaju adalah `bendahara_org`.  
2. **Akses Route Tanpa Izin:** Jika akun reguler membuka `#project/p4` secara manual, aplikasi menampilkan **`#page-access-denied` (Akses Dibatasi)** dengan tombol kembali ke `#dashboard`.  
3. **Imutabilitas Arsip & Templat:** Item *File Vault* dengan `isArchived === true` selalu mengembalikan `canEdit = false` dan `canDelete = false` di seluruh peran.  
4. **Redirect Saat Ganti Akun:** Saat pengguna berganti akun di `#login` atau footer sidebar, hash URL otomatis diarahkan ke `#dashboard` agar tidak terjebak di `#page-access-denied` milik sesi sebelumnya.
