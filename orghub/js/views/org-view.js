/* =========================================
   OrgHub Pengawasan Organisasi (#page-org-overview — BPH Inti)
   ========================================= */
window.OrgView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  function openCreateProjectModal() {
    var user = window.AppStore.getCurrentUser();
    if (!user || user.orgRole !== "ketua_org") { return; }

    var nameInput = D.el("input", { type: "text", id: "new-proj-name", className: "form-control", placeholder: "Contoh: Seminar Karier IT 2027" });
    var codeInput = D.el("input", { type: "text", id: "new-proj-code", className: "form-control", placeholder: "Contoh: SKIT" });
    var dateInput = D.el("input", { type: "date", id: "new-proj-date", className: "form-control", value: "2027-02-20" });
    var descInput = D.el("textarea", { id: "new-proj-desc", className: "form-control", rows: "3", placeholder: "Deskripsi singkat tujuan & cakupan proker..." });
    var colorSel = D.el("select", { id: "new-proj-color", className: "form-control" }, [
      D.el("option", { value: "purple", text: "Ungu" }),
      D.el("option", { value: "blue", text: "Biru" }),
      D.el("option", { value: "green", text: "Hijau" }),
      D.el("option", { value: "amber", text: "Kuning / Oranye" }),
      D.el("option", { value: "pink", text: "Merah Muda" })
    ]);
    var errEl = D.el("p", { className: "form-error is-hidden" });

    var form = D.el("div", { className: "form-grid" }, [
      D.el("div", { className: "form-group full" }, [
        D.el("label", { htmlFor: "new-proj-name", text: "Nama Proker" }),
        nameInput
      ]),
      D.el("div", { className: "form-group" }, [
        D.el("label", { htmlFor: "new-proj-code", text: "Kode Singkat (3-6 huruf)" }),
        codeInput
      ]),
      D.el("div", { className: "form-group" }, [
        D.el("label", { htmlFor: "new-proj-date", text: "Perkiraan Tanggal Acara" }),
        dateInput
      ]),
      D.el("div", { className: "form-group" }, [
        D.el("label", { htmlFor: "new-proj-color", text: "Warna Penanda" }),
        colorSel
      ]),
      D.el("div", { className: "form-group full" }, [
        D.el("label", { htmlFor: "new-proj-desc", text: "Deskripsi" }),
        descInput
      ]),
      D.el("div", { className: "form-group full" }, [errEl])
    ]);

    UI.openModal({
      title: "Buat Proker Baru",
      subtitle: "Eksklusif Ketua Org — proker otomatis tersedia di Pengawasan Org.",
      size: "md",
      bodyNode: form,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
        D.el("button", {
          type: "button",
          className: "btn btn-primary",
          text: "Simpan Proker",
          onClick: function () {
            var name = nameInput.value.trim();
            var code = codeInput.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
            if (!name || code.length < 2) {
              errEl.textContent = "Nama proker dan kode singkat (min. 2 huruf/angka) wajib diisi.";
              errEl.classList.remove("is-hidden");
              return;
            }
            var st = window.AppStore.getState();
            var newId = "p" + (st.projects.length + 1) + "-" + Date.now().toString(36).slice(-2);
            st.projects.push({
              id: newId,
              code: code.slice(0, 6),
              name: name,
              shortName: name.length > 20 ? name.slice(0, 18) + "…" : name,
              period: "2026/2027",
              status: "aktif",
              description: descInput.value.trim() || "Ruang kerja proker baru.",
              divisions: ["SC", "Administrasi", "Keuangan", "Acara", "Perkap", "Humas"],
              startDate: st.meta.demoToday,
              eventDate: dateInput.value || "2027-02-20",
              dotColor: colorSel.value
            });
            window.AppStore.logActivity(newId, "Membuat proker baru", name);
            UI.closeModal();
            UI.toast("Proker \"" + name + "\" berhasil dibuat.", "success");
            window.App.refresh();
          }
        })
      ]
    });
  }

  function openAssignRoleModal() {
    var st = window.AppStore.getState();
    var userSel = D.el("select", { id: "ar-user", className: "form-control" }, st.users.map(function (u) {
      return D.el("option", { value: u.id, text: u.name + " (" + D.roleLabel(u.orgRole) + ")" });
    }));
    var projSel = D.el("select", { id: "ar-proj", className: "form-control" }, st.projects.map(function (p) {
      return D.el("option", { value: p.id, text: p.name });
    }));
    var roleSel = D.el("select", { id: "ar-role", className: "form-control" }, [
      ["ketua_proker", "Ketua Proker"],
      ["sekretaris_proker", "Sekretaris Proker"],
      ["bendahara_proker", "Bendahara Proker"],
      ["koordinator", "Koordinator"],
      ["anggota", "Anggota"]
    ].map(function (r) { return D.el("option", { value: r[0], text: r[1] }); }));
    var divSel = D.el("select", { id: "ar-div", className: "form-control" });
    var modeSel = D.el("select", { id: "ar-mode", className: "form-control" }, [
      D.el("option", { value: "replace", text: "Tetapkan / Ganti Peran Utama" }),
      D.el("option", { value: "add", text: "Tambahkan sebagai Peran Rangkap" })
    ]);

    function populateDivs() {
      D.clear(divSel);
      var p = window.AppStore.getProject(projSel.value);
      (p ? p.divisions : ["SC"]).forEach(function (dv) {
        divSel.appendChild(D.el("option", { value: dv, text: dv }));
      });
    }
    projSel.addEventListener("change", populateDivs);
    populateDivs();

    var body = D.el("div", { className: "form-grid" }, [
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ar-user", text: "Pengurus" }), userSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ar-proj", text: "Proker" }), projSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ar-role", text: "Peran Proker" }), roleSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ar-div", text: "Divisi" }), divSel]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "ar-mode", text: "Mode Penetapan" }), modeSel])
    ]);

    UI.openModal({
      title: "Tetapkan / Perbarui Peran Proker",
      subtitle: "Menambah, mengganti, atau mencabut memberships[] untuk hak akses otomatis.",
      size: "md",
      bodyNode: body,
      footerNodes: [
        D.el("button", {
          type: "button",
          className: "btn btn-danger btn-sm",
          style: { marginRight: "auto" },
          text: "Hapus dari Proker",
          onClick: function () {
            var uid = userSel.value;
            var pid = projSel.value;
            var existing = window.AppStore.getMembership(uid, pid);
            if (!existing) {
              UI.toast("Pengurus tersebut belum terdaftar pada proker ini.", "warning");
              return;
            }
            var targetUser = window.AppStore.getUser(uid);
            var targetProj = window.AppStore.getProject(pid);
            st.memberships = st.memberships.filter(function (m) { return m.id !== existing.id; });
            window.AppStore.logActivity(pid, "Menghapus keanggotaan proker", targetUser ? targetUser.name : uid);
            UI.closeModal();
            UI.toast((targetUser ? targetUser.name : "Pengurus") + " dihapus dari " + (targetProj ? targetProj.shortName : "proker") + ".", "info");
            window.App.refresh();
          }
        }),
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
        D.el("button", {
          type: "button",
          className: "btn btn-primary",
          text: "Simpan Penetapan",
          onClick: function () {
            var uid = userSel.value;
            var pid = projSel.value;
            var role = roleSel.value;
            var div = divSel.value;
            var existing = window.AppStore.getMembership(uid, pid);
            if (existing) {
              if (modeSel.value === "replace") {
                existing.roles = [role];
              } else if (existing.roles.indexOf(role) === -1) {
                existing.roles.push(role);
              }
              existing.division = div;
            } else {
              st.memberships.push({
                id: window.AppStore.uid("m"),
                userId: uid,
                projectId: pid,
                roles: [role],
                division: div
              });
            }
            var targetUser = window.AppStore.getUser(uid);
            var targetProj = window.AppStore.getProject(pid);
            window.AppStore.logActivity(pid, "Menetapkan peran " + D.roleLabel(role) + " (" + div + ")", targetUser ? targetUser.name : uid);
            UI.closeModal();
            UI.toast("Peran " + (targetUser ? targetUser.name : "") + " di " + (targetProj ? targetProj.shortName : "") + " diperbarui.", "success");
            window.App.refresh();
          }
        })
      ]
    });
  }

  function render() {
    var root = document.getElementById("page-org-overview");
    if (!root) { return; }
    D.clear(root);

    var user = window.AppStore.getCurrentUser();
    if (!user || user.orgRole === "reguler") {
      root.appendChild(D.el("div", { className: "empty-state" }, [
        D.icon("fa-solid fa-lock"),
        D.el("p", { text: "Halaman Pengawasan Organisasi khusus BPH Inti (Ketua, Sekretaris, dan Bendahara Org)." })
      ]));
      return;
    }

    var st = window.AppStore.getState();
    var isKetuaOrg = user.orgRole === "ketua_org";
    var today = st.meta.demoToday;

    /* Header */
    root.appendChild(D.el("div", { className: "page-header" }, [
      D.el("div", null, [
        D.el("p", { className: "date-text", text: "PENGAWASAN ORGANISASI • " + D.roleLabel(user.orgRole) }),
        D.el("h1", { text: "Helicopter View — " + st.projects.length + " Program Kerja" }),
        D.el("p", {
          className: "subtitle",
          text: "Pantau progres seluruh proker, identifikasi risiko keterlambatan H-1, dan rekap keuangan lintas divisi."
        })
      ]),
      isKetuaOrg
        ? D.el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
            D.el("button", { type: "button", className: "btn btn-secondary", onClick: openAssignRoleModal }, [
              D.icon("fa-solid fa-user-plus"), "Atur Peran"
            ]),
            D.el("button", { type: "button", className: "btn btn-primary", onClick: openCreateProjectModal }, [
              D.icon("fa-solid fa-plus"), "Proker Baru"
            ])
          ])
        : null
    ]));

    /* Statistik Agregat */
    var totalTasks = st.tasks.length;
    var totalDone = st.tasks.filter(function (t) { return t.status === "done"; }).length;
    var totalRisk = st.tasks.filter(function (t) {
      if (t.status === "done") { return false; }
      return D.daysDiff(today, t.dueDate) <= 1;
    }).length;
    var totalCair = st.reimbursements.filter(function (r) { return r.status === "cair"; }).reduce(function (s, r) { return s + r.amount; }, 0);
    var totalPendingReimb = st.reimbursements.filter(function (r) { return r.status !== "cair"; }).length;

    root.appendChild(D.el("div", { className: "stats-grid-4" }, [
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number purple", text: String(st.projects.length) }),
        D.el("div", { className: "stat-label", text: "Total Proker Aktif" }),
        D.el("div", { className: "stat-sub", text: totalDone + "/" + totalTasks + " tugas selesai" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number " + (totalRisk > 0 ? "red" : "green"), text: String(totalRisk) }),
        D.el("div", { className: "stat-label", text: "Tugas Terlambat / H-1" }),
        D.el("div", { className: "stat-sub", text: "Perlu tindak lanjut segera" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number green", text: D.formatRupiah(totalCair) }),
        D.el("div", { className: "stat-label", text: "Total Reimburse Cair" }),
        D.el("div", { className: "stat-sub", text: "Lintas seluruh proker" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number yellow", text: String(totalPendingReimb) }),
        D.el("div", { className: "stat-label", text: "Nota Belum Cair" }),
        D.el("div", { className: "stat-sub", text: "Diajukan / Dicek / Revisi" })
      ])
    ]));

    /* Kartu Ringkasan 5 Proker — urutkan risiko tertinggi terlebih dulu agar T-08 langsung terlihat! */
    var sortedProjects = st.projects.slice().sort(function (a, b) {
      var sa = window.AppStore.getProjectStats(a.id);
      var sb = window.AppStore.getProjectStats(b.id);
      var ra = sa.overdue * 10 + sa.h1 * 5 - sa.pct * 0.1;
      var rb = sb.overdue * 10 + sb.h1 * 5 - sb.pct * 0.1;
      return rb - ra;
    });

    root.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-solid fa-layer-group"), "Status & Risiko 5 Program Kerja"])
    ]));
    var projGrid = D.el("div", { className: "cards-grid mb-4" });
    sortedProjects.forEach(function (p) {
      var stats = window.AppStore.getProjectStats(p.id);
      var isMember = Boolean(window.AppStore.getMembership(user.id, p.id));
      var riskBadge = null;
      if (stats.overdue > 0 || stats.pct < 30) {
        riskBadge = D.el("span", { className: "badge red-badge", text: "Rawan Terlambat" });
      } else if (stats.h1 > 0) {
        riskBadge = D.el("span", { className: "badge amber-badge", text: "Perlu Pantauan" });
      } else {
        riskBadge = D.el("span", { className: "badge green-badge", text: "Terkendali" });
      }

      var hasBendahara = window.AppPerm.hasBendaharaProker(p.id, st.memberships);
      projGrid.appendChild(D.el("div", { className: "card" }, [
        D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", marginBottom: "8px" } }, [
          UI.projectBadge(p),
          riskBadge
        ]),
        D.el("h3", { className: "card-title", text: p.name }),
        D.el("p", { className: "text-muted", style: { fontSize: "12px", marginBottom: "8px" }, text: "Hari-H: " + D.formatDateShort(p.eventDate) + " (" + D.daysDiff(today, p.eventDate) + " hari lagi)" }),
        D.el("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "12px", marginTop: "6px" } }, [
          D.el("span", { className: "text-secondary", text: "Progres: " + stats.done + "/" + stats.total + " tugas" }),
          D.el("strong", { text: stats.pct + "%" })
        ]),
        UI.progressBar(stats.pct, p.dotColor),
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" } }, [
          stats.overdue > 0 ? D.el("span", { className: "badge red-badge", text: stats.overdue + " terlambat" }) : null,
          stats.h1 > 0 ? D.el("span", { className: "badge amber-badge", text: stats.h1 + " H-1" }) : null,
          !hasBendahara ? D.el("span", { className: "badge blue-badge", text: "Tanpa Bendahara Proker" }) : null
        ]),
        D.el("div", { style: { marginTop: "12px", display: "flex", gap: "8px" } }, [
          D.el("button", {
            type: "button",
            className: "btn " + (isMember ? "btn-primary" : "btn-blue") + " btn-sm",
            onClick: function () { window.App.navigate("#project/" + p.id + "/ringkasan"); }
          }, [
            D.icon(isMember ? "fa-solid fa-arrow-up-right-from-square" : "fa-solid fa-eye"),
            isMember ? "Buka (Aktif)" : "Pantau (Read-Only)"
          ]),
          D.el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Keuangan",
            onClick: function () { window.App.navigate("#project/" + p.id + "/keuangan"); }
          })
        ])
      ]));
    });
    root.appendChild(projGrid);

    /* Form Pengumuman Urgent Organisasi (khusus ketua_org) */
    if (isKetuaOrg) {
      var alertTitle = D.el("input", { type: "text", id: "org-al-title", className: "form-control", placeholder: "Contoh: Percepatan Izin Ruangan & Rekap Nota" });
      var orgTagList = ["@Semua-Pengurus", "@Semua-Koor", "@BPH-Inti"];
      st.projects.forEach(function (p) {
        var tg = "@" + p.code + "-Semua";
        if (orgTagList.indexOf(tg) === -1) { orgTagList.push(tg); }
      });
      var alertTag = D.el("select", { id: "org-al-tag", className: "form-control" }, orgTagList.map(function (tg) {
        return D.el("option", { value: tg, text: tg });
      }));
      var alertSev = D.el("select", { id: "org-al-sev", className: "form-control" }, [
        D.el("option", { value: "urgent", text: "Urgent (Tampilkan Banner Atas Global)" }),
        D.el("option", { value: "info", text: "Biasa (Masuk Lonceng Notifikasi)" })
      ]);
      var alertMsg = D.el("textarea", { id: "org-al-msg", className: "form-control", rows: "2", placeholder: "Isi pengumuman mendesak untuk pengurus..." });

      root.appendChild(D.el("div", { className: "card mb-4" }, [
        D.el("h2", { className: "card-title mb-2", text: "Kirim Pengumuman Urgent Organisasi (+ @tag)" }),
        D.el("form", {
          onSubmit: function (e) {
            e.preventDefault();
            var t = alertTitle.value.trim();
            var m = alertMsg.value.trim();
            if (!t || !m) {
              UI.toast("Judul dan isi pengumuman wajib diisi.", "warning");
              return;
            }
            var targets = window.AppStore.resolveTagTargets(alertTag.value, null);
            window.AppStore.createAlert({
              level: "org",
              projectId: null,
              targetTab: null,
              targetTaskId: null,
              targetUserIds: targets,
              mentionTag: alertTag.value,
              severity: alertSev.value,
              title: t,
              message: m
            });
            window.AppStore.logActivity(null, "Menerbitkan pengumuman " + alertSev.value.toUpperCase() + " (" + alertTag.value + ")", t);
            UI.toast("Pengumuman berhasil dikirim ke " + alertTag.value + "!", "success");
            alertTitle.value = "";
            alertMsg.value = "";
            window.App.refresh();
          }
        }, [
          D.el("div", { className: "form-grid" }, [
            D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "org-al-title", text: "Judul Pengumuman" }), alertTitle]),
            D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "org-al-tag", text: "Target @tag" }), alertTag]),
            D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "org-al-sev", text: "Prioritas" }), alertSev]),
            D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "org-al-msg", text: "Pesan" }), alertMsg])
          ]),
          D.el("button", { type: "submit", className: "btn btn-danger btn-sm mt-3" }, [
            D.icon("fa-solid fa-bullhorn"), "Terbitkan Pengumuman"
          ])
        ])
      ]));
    }

    /* Rekap Keuangan Lintas 5 Proker */
    root.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-solid fa-wallet"), "Rekap Keuangan / Reimburse Lintas Proker"])
    ]));
    var finRows = st.projects.map(function (p) {
      var list = st.reimbursements.filter(function (r) { return r.projectId === p.id; });
      var cair = list.filter(function (r) { return r.status === "cair"; }).reduce(function (s, r) { return s + r.amount; }, 0);
      var pending = list.filter(function (r) { return r.status !== "cair"; }).reduce(function (s, r) { return s + r.amount; }, 0);
      var revisiCnt = list.filter(function (r) { return r.status === "revisi"; }).length;
      var hasB = window.AppPerm.hasBendaharaProker(p.id, st.memberships);
      return D.el("tr", null, [
        D.el("td", null, [D.el("strong", { text: p.name }), D.el("div", { className: "text-muted", style: { fontSize: "11px" }, text: hasB ? "Bendahara Proker aktif" : "Eskalasi Bendahara Org" })]),
        D.el("td", { text: String(list.length) + " nota" }),
        D.el("td", { className: "text-success", text: D.formatRupiah(cair) }),
        D.el("td", { className: "text-warn", text: D.formatRupiah(pending) }),
        D.el("td", null, [revisiCnt > 0 ? D.el("span", { className: "badge red-badge", text: revisiCnt + " revisi" }) : D.el("span", { className: "text-muted", text: "-" })]),
        D.el("td", null, [
          D.el("button", {
            type: "button",
            className: "btn btn-secondary btn-xs",
            text: "Lihat Detail",
            onClick: function () { window.App.navigate("#project/" + p.id + "/keuangan"); }
          })
        ])
      ]);
    });
    root.appendChild(D.el("div", { className: "table-wrap mb-4" }, [
      D.el("table", { className: "data-table" }, [
        D.el("thead", null, [
          D.el("tr", null, [
            D.el("th", { text: "Program Kerja" }),
            D.el("th", { text: "Jumlah Nota" }),
            D.el("th", { text: "Disetujui / Cair" }),
            D.el("th", { text: "Menunggu / Dicek" }),
            D.el("th", { text: "Revisi" }),
            D.el("th", { text: "Aksi" })
          ])
        ]),
        D.el("tbody", null, finRows)
      ])
    ]));

    /* Daftar Pengurus & Peran Multi-Role (pindahan dari Members kode teman) */
    root.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-solid fa-user-group"), "Daftar Pengurus & Konteks Multi-Role"])
    ]));
    var memberRows = st.users.map(function (u) {
      var up = window.AppStore.getUserProjects(u.id);
      var activeLoad = window.AppStore.getActiveTaskCount(u.id, null);
      return D.el("tr", null, [
        D.el("td", null, [
          D.el("div", { style: { display: "flex", alignItems: "center", gap: "10px" } }, [
            UI.avatar(u, "sm"),
            D.el("div", null, [
              D.el("strong", { text: u.name }),
              D.el("div", { className: "text-muted", style: { fontSize: "11px" }, text: "NIM " + u.nim + " • " + u.cohort })
            ])
          ])
        ]),
        D.el("td", null, [D.el("span", { className: "badge " + (u.orgRole !== "reguler" ? "purple-badge" : "neutral-badge"), text: D.roleLabel(u.orgRole) })]),
        D.el("td", null, [
          D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "5px" } },
            up.map(function (e) {
              return D.el("span", {
                className: "badge blue-badge",
                text: e.project.code + ": " + e.membership.roles.map(D.roleLabel).join(" & ") + " (" + e.membership.division + ")"
              });
            })
          )
        ]),
        D.el("td", null, [D.el("span", { className: activeLoad >= 4 ? "badge amber-badge" : "badge neutral-badge", text: activeLoad + " tugas aktif" })])
      ]);
    });
    root.appendChild(D.el("div", { className: "table-wrap" }, [
      D.el("table", { className: "data-table" }, [
        D.el("thead", null, [
          D.el("tr", null, [
            D.el("th", { text: "Pengurus" }),
            D.el("th", { text: "Peran Lapis 1 (Org)" }),
            D.el("th", { text: "Keanggotaan Proker (Lapis 2)" }),
            D.el("th", { text: "Beban Aktif" })
          ])
        ]),
        D.el("tbody", null, memberRows)
      ])
    ]));
  }

  return {
    render: render,
    openCreateProjectModal: openCreateProjectModal
  };
})();