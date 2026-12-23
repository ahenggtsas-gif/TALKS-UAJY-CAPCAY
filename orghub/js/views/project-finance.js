/* =========================================
   OrgHub Project Finance & Reimburse View (FR-12, Q4)
   Anti-self-approval + fallback eskalasi Bendahara Org
   ========================================= */
window.ProjectFinanceView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;
  var statusFilter = "";

  function render(container, project, perm, user, rerender) {
    var st = window.AppStore.getState();
    var hasProjBendahara = window.AppPerm.hasBendaharaProker(project.id, st.memberships);

    if (!hasProjBendahara) {
      container.appendChild(D.el("div", { className: "callout info mb-4" }, [
        D.icon("fa-solid fa-shield-halved"),
        D.el("div", null, [
          D.el("strong", { text: "Eskalasi Verifikasi Aktif: " }),
          D.el("span", { text: "Proker ini belum memiliki Bendahara Proker aktif, sehingga verifikasi nota dialihkan otomatis ke Bendahara Org (Nadia Paramita)." })
        ])
      ]));
    }

    if (!perm.canViewAllReimburse) {
      container.appendChild(D.el("div", { className: "callout mb-4" }, [
        D.icon("fa-solid fa-user-shield"),
        D.el("span", { text: "Menampilkan ringkasan dan riwayat pengajuan reimburse milik Anda sendiri (V-Own). Rekap penuh proker diakses oleh Bendahara, Ketua Proker, dan BPH Inti." })
      ]));
    }

    /* Ringkasan Angka Proker (scoped V-Own untuk non-Bendahara/non-Pimpinan) */
    var projReimb = st.reimbursements.filter(function (r) {
      if (r.projectId !== project.id) { return false; }
      return perm.canViewAllReimburse || r.requesterId === user.id;
    });
    var sumCair = projReimb.filter(function (r) { return r.status === "cair"; }).reduce(function (s, r) { return s + r.amount; }, 0);
    var sumProses = projReimb.filter(function (r) { return r.status === "diajukan" || r.status === "dicek"; }).reduce(function (s, r) { return s + r.amount; }, 0);
    var cntRevisi = projReimb.filter(function (r) { return r.status === "revisi"; }).length;

    container.appendChild(D.el("div", { className: "stats-grid" }, [
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number green", text: D.formatRupiah(sumCair) }),
        D.el("div", { className: "stat-label", text: "Disetujui / Cair" }),
        D.el("div", { className: "stat-sub", text: "Total nota selesai diverifikasi" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number yellow", text: D.formatRupiah(sumProses) }),
        D.el("div", { className: "stat-label", text: "Sedang Diproses" }),
        D.el("div", { className: "stat-sub", text: "Status Diajukan / Sedang Dicek" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number " + (cntRevisi > 0 ? "red" : "blue"), text: String(cntRevisi) }),
        D.el("div", { className: "stat-label", text: "Perlu Revisi Nota" }),
        D.el("div", { className: "stat-sub", text: "Lengkapi tautan foto struk asli" })
      ])
    ]));

    /* Form Pengajuan + SOP Upload Nota berdampingan */
    if (perm.canSubmitReimburse) {
      var titleIn = D.el("input", { type: "text", id: "rb-title", className: "form-control", placeholder: "Contoh: Nota kabel HDMI 10m & converter" });
      var catSel = D.el("select", { id: "rb-cat", className: "form-control" }, ["Perlengkapan", "Konsumsi", "Percetakan", "Teknis", "Administrasi", "Transport", "Lainnya"].map(function (c) {
        return D.el("option", { value: c, text: c });
      }));
      var amtIn = D.el("input", { type: "number", id: "rb-amount", className: "form-control", min: "1000", step: "500", placeholder: "85000" });
      var dateIn = D.el("input", { type: "date", id: "rb-date", className: "form-control", value: st.meta.demoToday });
      var urlIn = D.el("input", { type: "url", id: "rb-url", className: "form-control", placeholder: "https://drive.google.com/file/d/..." });
      var descIn = D.el("textarea", { id: "rb-desc", className: "form-control", rows: "2", placeholder: "Keterangan keperluan & item yang dibeli..." });
      var errEl = D.el("p", { className: "form-error is-hidden" });

      var formCard = D.el("form", {
        className: "card",
        onSubmit: function (e) {
          e.preventDefault();
          var title = titleIn.value.trim();
          var amount = Number(amtIn.value);
          var url = urlIn.value.trim();
          if (!title) {
            errEl.textContent = "Keperluan / judul nota wajib diisi.";
            errEl.classList.remove("is-hidden");
            return;
          }
          if (!amount || amount <= 0) {
            errEl.textContent = "Nominal reimburse harus lebih dari Rp0.";
            errEl.classList.remove("is-hidden");
            return;
          }
          if (!D.isValidHttpUrl(url)) {
            errEl.textContent = "Tautan bukti nota wajib berupa URL valid (diawali http:// atau https://).";
            errEl.classList.remove("is-hidden");
            return;
          }
          var newRb = {
            id: window.AppStore.uid("rb"),
            projectId: project.id,
            requesterId: user.id,
            title: title,
            category: catSel.value,
            amount: Math.round(amount),
            txDate: dateIn.value || st.meta.demoToday,
            receiptUrl: url,
            description: descIn.value.trim(),
            status: "diajukan",
            reviewerId: null,
            reviewNote: "",
            updatedAt: st.meta.demoToday
          };
          st.reimbursements.unshift(newRb);
          window.AppStore.logActivity(project.id, "Mengajukan reimburse " + D.formatRupiah(newRb.amount), title);

          /* Notif verifikator (bendahara_proker atau eskalasi bendahara_org/ketua_proker) */
          var targets = [];
          if (hasProjBendahara) {
            var meIsBendahara = perm.projectRoles.indexOf("bendahara_proker") !== -1;
            targets = st.memberships.filter(function (m) {
              return m.projectId === project.id &&
                m.userId !== user.id &&
                m.roles.indexOf(meIsBendahara ? "ketua_proker" : "bendahara_proker") !== -1;
            }).map(function (m) { return m.userId; });
          } else {
            targets = st.users.filter(function (u) { return u.orgRole === "bendahara_org" && u.id !== user.id; }).map(function (u) { return u.id; });
          }
          if (targets.length > 0) {
            window.AppStore.createAlert({
              level: "project",
              projectId: project.id,
              targetTab: "keuangan",
              targetTaskId: null,
              targetUserIds: targets,
              mentionTag: hasProjBendahara ? "@Keuangan" : "@BPH-Inti",
              severity: "info",
              title: "Pengajuan Reimburse Baru",
              message: user.name + " mengajukan " + D.formatRupiah(newRb.amount) + " untuk \"" + title + "\"."
            });
          }

          UI.toast("Pengajuan reimburse " + D.formatRupiah(newRb.amount) + " berhasil dikirim!", "success");
          rerender();
        }
      }, [
        D.el("h2", { className: "card-title mb-3", text: "Form Pengajuan Reimburse Baru" }),
        D.el("div", { className: "form-grid" }, [
          D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "rb-title", text: "Keperluan / Judul Nota *" }), titleIn]),
          D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "rb-cat", text: "Kategori" }), catSel]),
          D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "rb-amount", text: "Nominal (Rp) *" }), amtIn]),
          D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "rb-date", text: "Tanggal Transaksi" }), dateIn]),
          D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "rb-url", text: "Tautan Foto Nota / Drive (http:// atau https://) *" }), urlIn]),
          D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "rb-desc", text: "Catatan Rincian" }), descIn]),
          D.el("div", { className: "form-group full" }, [errEl])
        ]),
        D.el("button", { type: "submit", className: "btn btn-primary btn-sm mt-3" }, [
          D.icon("fa-solid fa-paper-plane"), "Kirim Pengajuan Reimburse"
        ])
      ]);

      /* SOP Pengumpulan Nota ringkas tepat di sebelah form */
      var sopCard = D.el("div", { className: "sop-box" }, [
        D.el("h3", { className: "card-title", style: { display: "flex", alignItems: "center", gap: "8px" } }, [
          D.icon("fa-solid fa-clipboard-list"),
          "SOP Pengumpulan Nota (Ringkas)"
        ]),
        D.el("ol", null, [
          D.el("li", { text: "Foto nota asli dalam posisi terang & tidak terpotong (tanggal, daftar barang, dan total wajib terbaca)." }),
          D.el("li", { text: "Unggah ke folder Google Drive proker lalu tempel tautan langsung file (bukan folder umum)." }),
          D.el("li", { text: "Format nama file yang disarankan: YYYYMMDD_Divisi_Keperluan_Nominal." }),
          D.el("li", { text: "Pengajuan mandiri Bendahara Proker otomatis dieskalasi ke Ketua Proker (anti-self-approval)." })
        ]),
        D.el("button", {
          type: "button",
          className: "btn btn-secondary btn-xs mt-3",
          text: "Lihat SOP Lengkap di Arsip & SOP",
          onClick: function () { window.App.navigate("#archive-sop"); }
        })
      ]);

      container.appendChild(D.el("div", { className: "two-col-grid mb-4" }, [formCard, sopCard]));
    }

    /* Filter Status */
    container.appendChild(D.el("div", { className: "toolbar" }, [
      D.el("h2", { style: { fontSize: "15.5px", fontWeight: "600" }, text: "Daftar Pengajuan & Verifikasi Nota" }),
      D.el("div", { className: "segmented" }, [
        ["", "Semua"], ["diajukan", "Diajukan"], ["dicek", "Dicek"], ["revisi", "Revisi"], ["cair", "Cair"]
      ].map(function (stOpt) {
        return D.el("button", {
          type: "button",
          className: "segmented-btn" + (statusFilter === stOpt[0] ? " active" : ""),
          text: stOpt[1],
          onClick: function () { statusFilter = stOpt[0]; rerender(); }
        });
      }))
    ]));

    var rowsData = projReimb.filter(function (r) { return !statusFilter || r.status === statusFilter; });
    if (rowsData.length === 0) {
      container.appendChild(D.el("div", { className: "empty-state" }, [
        D.icon("fa-solid fa-receipt"),
        D.el("p", { text: "Belum ada pengajuan reimburse pada filter ini." })
      ]));
      return;
    }

    var trs = rowsData.map(function (item) {
      var rp = window.AppPerm.forReimburse(perm, user, item, st.memberships);
      var reqUser = window.AppStore.getUser(item.requesterId);
      var revUser = item.reviewerId ? window.AppStore.getUser(item.reviewerId) : null;

      var actionNodes = [];
      if (rp.canVerify) {
        if (item.status === "diajukan") {
          actionNodes.push(D.el("button", {
            type: "button", className: "btn btn-blue btn-xs", text: "Sedang Dicek",
            onClick: function () {
              item.status = "dicek";
              item.reviewerId = user.id;
              item.updatedAt = st.meta.demoToday;
              window.AppStore.logActivity(project.id, "Menandai reimburse Sedang Dicek", item.title);
              UI.toast("Status diperbarui ke Sedang Dicek.", "info");
              rerender();
            }
          }));
        }
        actionNodes.push(D.el("button", {
          type: "button", className: "btn btn-warn btn-xs", text: "Minta Revisi",
          onClick: function () {
            UI.reasonDialog({
              title: "Minta Revisi Nota",
              description: "Jelaskan kekurangan nota agar pengaju dapat memperbaikinya.",
              label: "Alasan Revisi Wajib",
              placeholder: "Contoh: Tautan masih mengarah ke folder umum, mohon unggah foto struk utuh.",
              confirmLabel: "Kirim Revisi",
              onSubmit: function (reason) {
                item.status = "revisi";
                item.reviewerId = user.id;
                item.reviewNote = reason;
                item.updatedAt = st.meta.demoToday;
                window.AppStore.logActivity(project.id, "Meminta revisi reimburse", item.title + " — " + reason);
                window.AppStore.createAlert({
                  level: "project",
                  projectId: project.id,
                  targetTab: "keuangan",
                  targetTaskId: null,
                  targetUserIds: [item.requesterId],
                  mentionTag: "@" + ((reqUser ? reqUser.name : "Pengaju").split(" ")[0]),
                  severity: "urgent",
                  title: "Revisi Nota Reimburse: " + item.title,
                  message: reason
                });
                UI.toast("Nota dikembalikan ke pengaju dengan catatan revisi.", "warning");
                rerender();
              }
            });
          }
        }));
        actionNodes.push(D.el("button", {
          type: "button", className: "btn btn-success btn-xs", text: "Setujui / Cair",
          onClick: function () {
            UI.confirmDialog({
              title: "Setujui & Tandai Cair?",
              message: "Verifikasi " + D.formatRupiah(item.amount) + " untuk \"" + item.title + "\" sudah lengkap dan siap/telah dicairkan.",
              confirmLabel: "Ya, Setujui / Cair",
              onConfirm: function () {
                item.status = "cair";
                item.reviewerId = user.id;
                item.reviewNote = rp.verifierBadge ? "Disetujui melalui " + rp.verifierBadge + "." : "Nota lengkap dan disetujui.";
                item.updatedAt = st.meta.demoToday;
                window.AppStore.logActivity(project.id, "Menyetujui reimburse " + D.formatRupiah(item.amount), item.title);
                window.AppStore.createAlert({
                  level: "project",
                  projectId: project.id,
                  targetTab: "keuangan",
                  targetTaskId: null,
                  targetUserIds: [item.requesterId],
                  mentionTag: "@" + ((reqUser ? reqUser.name : "Pengaju").split(" ")[0]),
                  severity: "info",
                  title: "Reimburse Disetujui / Cair",
                  message: item.title + " (" + D.formatRupiah(item.amount) + ") telah disetujui oleh " + user.name + "."
                });
                UI.toast("Reimburse disetujui / cair!", "success");
                rerender();
              }
            });
          }
        }));
      }

      /* Pengaju boleh perbaiki tautan saat status Revisi */
      if (rp.isRequester && item.status === "revisi") {
        actionNodes.push(D.el("button", {
          type: "button", className: "btn btn-primary btn-xs", text: "Perbaiki Tautan",
          onClick: function () {
            var newUrlIn = D.el("input", { type: "url", className: "form-control", value: item.receiptUrl });
            var eMsg = D.el("p", { className: "form-error is-hidden" });
            UI.openModal({
              title: "Perbarui Tautan Nota — " + item.title,
              size: "sm",
              bodyNode: D.el("div", null, [
                D.el("p", { className: "text-warn mb-3", style: { fontSize: "12.5px" }, text: "Catatan revisi: " + (item.reviewNote || "-") }),
                D.el("div", { className: "form-group" }, [D.el("label", { text: "Tautan Foto Nota Terbaru (https://)" }), newUrlIn, eMsg])
              ]),
              footerNodes: [
                D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
                D.el("button", {
                  type: "button", className: "btn btn-primary", text: "Kirim Ulang",
                  onClick: function () {
                    var u = newUrlIn.value.trim();
                    if (!D.isValidHttpUrl(u)) {
                      eMsg.textContent = "Tautan harus diawali http:// atau https://.";
                      eMsg.classList.remove("is-hidden");
                      return;
                    }
                    item.receiptUrl = u;
                    item.status = "diajukan";
                    item.reviewNote = "";
                    item.reviewerId = null;
                    item.updatedAt = st.meta.demoToday;
                    window.AppStore.logActivity(project.id, "Mengirim ulang perbaikan nota reimburse", item.title);
                    UI.closeModal();
                    UI.toast("Nota perbaikan berhasil diajukan ulang.", "success");
                    rerender();
                  }
                })
              ]
            });
          }
        }));
      }

      return D.el("tr", null, [
        D.el("td", null, [
          D.el("strong", { text: item.title }),
          D.el("div", { className: "text-muted", style: { fontSize: "11.5px" }, text: item.category + " • " + D.formatDateShort(item.txDate) }),
          item.description ? D.el("div", { className: "text-secondary mt-2", style: { fontSize: "12px" }, text: item.description }) : null,
          D.el("div", { className: "mt-2" }, [
            D.el("a", {
              href: D.safeUrl(item.receiptUrl),
              target: "_blank",
              rel: "noopener noreferrer",
              style: { color: "var(--active-nav-text)", fontSize: "12px", fontWeight: "600" }
            }, [D.icon("fa-solid fa-arrow-up-right-from-square"), " Buka Bukti Nota"])
          ])
        ]),
        D.el("td", null, [D.el("div", { text: reqUser ? reqUser.name : "-" })]),
        D.el("td", null, [D.el("strong", { text: D.formatRupiah(item.amount) })]),
        D.el("td", null, [
          UI.badgeReimburseStatus(item.status),
          rp.verifierBadge ? D.el("div", { className: "mt-2" }, [D.el("span", { className: "badge purple-badge", text: rp.verifierBadge })]) : null,
          item.reviewNote ? D.el("div", { className: "text-secondary mt-2", style: { fontSize: "11.5px" }, text: (revUser ? revUser.name.split(" ")[0] + ": " : "") + item.reviewNote }) : null,
          !rp.canVerify && rp.verifierNote && item.status !== "cair"
            ? D.el("div", { className: "text-muted mt-2", style: { fontSize: "11px" }, text: rp.verifierNote })
            : null
        ]),
        D.el("td", null, [
          actionNodes.length > 0
            ? D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "5px" } }, actionNodes)
            : D.el("span", { className: "text-muted", style: { fontSize: "11.5px" }, text: "-" })
        ])
      ]);
    });

    container.appendChild(D.el("div", { className: "table-wrap" }, [
      D.el("table", { className: "data-table" }, [
        D.el("thead", null, [
          D.el("tr", null, [
            D.el("th", { text: "Keperluan & Bukti Nota" }),
            D.el("th", { text: "Pengaju" }),
            D.el("th", { text: "Nominal" }),
            D.el("th", { text: "Status & Catatan Verifikasi" }),
            D.el("th", { text: "Aksi" })
          ])
        ]),
        D.el("tbody", null, trs)
      ])
    ]));
  }

  return { render: render };
})();