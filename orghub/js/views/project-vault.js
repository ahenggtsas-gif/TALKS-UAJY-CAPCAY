/* =========================================
   OrgHub File Vault (FR-11, FR-14, FR-16, FR-23, Q5)
   ========================================= */
window.ProjectVaultView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  var searchQuery = "";
  var catFilter = "";
  var scopeFilter = "aktif"; /* "aktif" | "arsip" */

  function openDocModal(project, editDoc, rerender) {
    var user = window.AppStore.getCurrentUser();
    var st = window.AppStore.getState();

    var titleIn = D.el("input", { type: "text", id: "vd-title", className: "form-control", value: editDoc ? editDoc.title : "", placeholder: "Contoh: Proposal IFEST 2027" });
    var catSel = D.el("select", { id: "vd-cat", className: "form-control" }, ["Proposal", "RAB", "Rundown", "Surat", "Publikasi", "Materi", "LPJ", "Lainnya"].map(function (c) {
      return D.el("option", { value: c, selected: editDoc && editDoc.category === c, text: c });
    }));
    var perm = window.AppPerm.resolve(user, project.id, st.memberships);
    var allowedDivs = window.AppPerm.getAllowedDocDivisions(perm, project);
    if (editDoc && allowedDivs.indexOf(editDoc.division) === -1) { allowedDivs.unshift(editDoc.division); }
    var divSel = D.el("select", { id: "vd-div", className: "form-control" }, allowedDivs.map(function (dv) {
      return D.el("option", { value: dv, selected: editDoc && editDoc.division === dv, text: dv });
    }));
    var urlIn = D.el("input", { type: "url", id: "vd-url", className: "form-control", value: editDoc ? editDoc.driveUrl : "", placeholder: "https://drive.google.com/..." });
    var tagsIn = D.el("input", { type: "text", id: "vd-tags", className: "form-control", value: editDoc ? (editDoc.tags || []).join(", ") : "", placeholder: "proposal, resmi, fakultas" });
    var descIn = D.el("textarea", { id: "vd-desc", className: "form-control", rows: "2", value: editDoc ? editDoc.description : "", placeholder: "Ringkasan isi atau catatan versi dokumen..." });
    var warnEl = D.el("div", { className: "form-warning is-hidden" });
    var errEl = D.el("p", { className: "form-error is-hidden" });

    /* FR-23 Deteksi duplikasi/typo judul */
    titleIn.addEventListener("input", function () {
      var titles = st.documents
        .filter(function (d) { return d.projectId === project.id && (!editDoc || d.id !== editDoc.id); })
        .map(function (d) { return d.title; });
      var hits = D.findSimilarTitles(titleIn.value, titles);
      if (hits.length > 0) {
        warnEl.textContent = "Peringatan duplikasi/typo: mirip dengan \"" + hits[0].title + "\" (" + hits[0].reason + "). Pastikan tidak menggandakan tautan yang sama.";
        warnEl.classList.remove("is-hidden");
      } else {
        warnEl.classList.add("is-hidden");
      }
    });

    var body = D.el("div", { className: "form-grid" }, [
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "vd-title", text: "Judul Dokumen *" }), titleIn, warnEl]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "vd-cat", text: "Kategori" }), catSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "vd-div", text: "Divisi" }), divSel]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "vd-url", text: "Tautan Google Drive / Dokumen (http:// atau https://) *" }), urlIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "vd-tags", text: "Tag Pencarian (pisah koma)" }), tagsIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "vd-desc", text: "Deskripsi Ringkas" }), descIn]),
      D.el("div", { className: "form-group full" }, [errEl])
    ]);

    UI.openModal({
      title: editDoc ? "Edit Tautan Dokumen" : "Tambah Tautan ke File Vault",
      subtitle: project.name + " • Hanya menyimpan tautan aman (tanpa upload biner).",
      size: "md",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
        D.el("button", {
          type: "button",
          className: "btn btn-primary",
          text: editDoc ? "Simpan Perubahan" : "Simpan Tautan",
          onClick: function () {
            var title = titleIn.value.trim();
            var url = urlIn.value.trim();
            if (!title) {
              errEl.textContent = "Judul dokumen wajib diisi.";
              errEl.classList.remove("is-hidden");
              return;
            }
            if (!D.isValidHttpUrl(url)) {
              errEl.textContent = "Masukkan tautan valid yang diawali http:// atau https://.";
              errEl.classList.remove("is-hidden");
              return;
            }
            var tags = tagsIn.value.split(",").map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
            if (editDoc) {
              editDoc.title = title;
              editDoc.category = catSel.value;
              editDoc.division = divSel.value;
              editDoc.driveUrl = url;
              editDoc.tags = tags;
              editDoc.description = descIn.value.trim();
              editDoc.updatedAt = st.meta.demoToday;
              window.AppStore.logActivity(project.id, "Memperbarui tautan dokumen", title);
              UI.toast("Tautan dokumen berhasil diperbarui.", "success");
            } else {
              st.documents.unshift({
                id: window.AppStore.uid("doc"),
                projectId: project.id,
                uploadedBy: user.id,
                scope: "aktif",
                category: catSel.value,
                title: title,
                driveUrl: url,
                tags: tags,
                division: divSel.value,
                description: descIn.value.trim(),
                period: project.period || "2026/2027",
                updatedAt: st.meta.demoToday,
                isArchived: false,
                comments: []
              });
              window.AppStore.logActivity(project.id, "Menambah tautan ke File Vault", title);
              UI.toast("Tautan \"" + title + "\" ditambahkan ke File Vault.", "success");
            }
            UI.closeModal();
            rerender();
          }
        })
      ]
    });
  }

  function openDocCommentsModal(doc, project, user, perm, rerender) {
    var wrap = D.el("div");
    wrap.appendChild(D.el("div", { className: "mb-3" }, [
      D.el("a", {
        href: D.safeUrl(doc.driveUrl),
        target: "_blank",
        rel: "noopener noreferrer",
        className: "btn btn-primary btn-sm"
      }, [D.icon("fa-solid fa-arrow-up-right-from-square"), "Buka Tautan Drive"])
    ]));
    wrap.appendChild(D.el("p", { className: "text-secondary mb-3", style: { fontSize: "13px" }, text: doc.description || "-" }));
    wrap.appendChild(D.el("h3", { className: "card-title mb-2", text: "Catatan / Diskusi Dokumen (FR-16)" }));

    var listEl = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" } });
    if (!doc.comments || doc.comments.length === 0) {
      listEl.appendChild(D.el("p", { className: "text-muted", style: { fontSize: "12.5px" }, text: "Belum ada catatan pada dokumen ini." }));
    } else {
      doc.comments.forEach(function (c) {
        var au = window.AppStore.getUser(c.authorId);
        listEl.appendChild(D.el("div", { style: { backgroundColor: "var(--bg-input)", border: "1px solid var(--border-color)", borderRadius: "8px", padding: "9px 11px" } }, [
          D.el("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "11.5px", marginBottom: "2px" } }, [
            D.el("strong", { text: au ? au.name : "Pengurus" }),
            D.el("span", { className: "text-muted", text: D.formatDateTimeShort(c.createdAt) })
          ]),
          D.el("div", { style: { fontSize: "12.5px", color: "var(--text-secondary)" }, text: c.text })
        ]));
      });
    }
    wrap.appendChild(listEl);

    if (!doc.isArchived && (perm.isMember || perm.isBphInti)) {
      var input = D.el("textarea", { className: "form-control", rows: "2", placeholder: "Tambahkan catatan revisi atau klarifikasi tautan..." });
      wrap.appendChild(input);
      wrap.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm mt-2",
        text: "Kirim Catatan",
        onClick: function () {
          var v = input.value.trim();
          if (!v) { return; }
          if (!Array.isArray(doc.comments)) { doc.comments = []; }
          doc.comments.push({ id: window.AppStore.uid("dc"), authorId: user.id, text: v, createdAt: window.AppStore.nowIso() });
          window.AppStore.save();
          if (typeof rerender === "function") { rerender(); }
          openDocCommentsModal(doc, project, user, perm, rerender);
        }
      }));
    }

    UI.openModal({
      title: doc.title,
      subtitle: doc.category + " • Divisi " + doc.division + (doc.isArchived ? " • Arsip Read-Only" : ""),
      size: "md",
      bodyNode: wrap,
      footerNodes: [D.el("button", { type: "button", className: "btn btn-secondary", text: "Tutup", onClick: UI.closeModal })]
    });
  }

  function render(container, project, perm, user, rerender) {
    var st = window.AppStore.getState();

    container.appendChild(D.el("div", { className: "toolbar" }, [
      D.el("div", { className: "toolbar-group" }, [
        D.el("div", { className: "segmented" }, [
          D.el("button", {
            type: "button",
            className: "segmented-btn" + (scopeFilter === "aktif" ? " active" : ""),
            text: "Dokumen Aktif",
            onClick: function () { scopeFilter = "aktif"; rerender(); }
          }),
          D.el("button", {
            type: "button",
            className: "segmented-btn" + (scopeFilter === "arsip" ? " active" : ""),
            text: "Arsip Proker (Read-Only)",
            onClick: function () { scopeFilter = "arsip"; rerender(); }
          })
        ]),
        D.el("select", {
          className: "filter-select",
          "aria-label": "Filter kategori",
          onChange: function (e) { catFilter = e.target.value; rerender(); }
        }, [D.el("option", { value: "", text: "Semua Kategori" })].concat(
          ["Proposal", "RAB", "Rundown", "Surat", "Publikasi", "Materi", "LPJ", "Lainnya"].map(function (c) {
            return D.el("option", { value: c, selected: catFilter === c, text: c });
          })
        ))
      ]),
      D.el("div", { className: "toolbar-group" }, [
        D.el("input", {
          type: "search",
          id: "vault-search-input",
          className: "filter-input",
          style: { minWidth: "220px" },
          placeholder: "Cari judul, tag, kategori, deskripsi...",
          value: searchQuery,
          onInput: function (e) {
            searchQuery = e.target.value;
            var pos = e.target.selectionStart;
            rerender();
            var inp = document.getElementById("vault-search-input");
            if (inp) {
              inp.focus();
              try { inp.setSelectionRange(pos, pos); } catch (selErr) { /* abaikan */ }
            }
          }
        }),
        perm.canManageProjectDocs && scopeFilter === "aktif"
          ? D.el("button", {
              type: "button",
              className: "btn btn-primary btn-sm",
              onClick: function () { openDocModal(project, null, rerender); }
            }, [D.icon("fa-solid fa-plus"), "Tambah Tautan"])
          : null
      ])
    ]));

    var q = searchQuery.trim().toLowerCase();
    var docs = st.documents.filter(function (d) {
      if (d.projectId !== project.id) { return false; }
      if (scopeFilter === "aktif" && d.isArchived) { return false; }
      if (scopeFilter === "arsip" && !d.isArchived) { return false; }
      if (catFilter && d.category !== catFilter) { return false; }
      if (!q) { return true; }
      var hay = [d.title, d.category, d.division, d.description || "", (d.tags || []).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (docs.length === 0) {
      container.appendChild(D.el("div", { className: "empty-state" }, [
        D.icon("fa-regular fa-folder"),
        D.el("p", { text: scopeFilter === "arsip" ? "Belum ada dokumen arsip pada proker ini." : "Tidak ada tautan dokumen yang sesuai pencarian." })
      ]));
      return;
    }

    var grid = D.el("div", { className: "cards-grid" });
    docs.forEach(function (doc) {
      var dp = window.AppPerm.forDocument(perm, user, doc);
      var uploader = window.AppStore.getUser(doc.uploadedBy);
      var btns = [
        D.el("a", {
          href: D.safeUrl(doc.driveUrl),
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn-primary btn-xs"
        }, [D.icon("fa-solid fa-arrow-up-right-from-square"), "Buka Drive"]),
        D.el("button", {
          type: "button",
          className: "btn btn-secondary btn-xs",
          text: "Catatan (" + (doc.comments ? doc.comments.length : 0) + ")",
          onClick: function () { openDocCommentsModal(doc, project, user, perm, rerender); }
        })
      ];

      if (dp.canEdit) {
        btns.push(D.el("button", {
          type: "button", className: "btn btn-blue btn-xs", text: "Ubah",
          onClick: function () { openDocModal(project, doc, rerender); }
        }));
      }
      /* Q5: Sekretaris Org tetap melihat tombol Arsipkan walau dalam Mode Pantau */
      if (dp.canArchive) {
        btns.push(D.el("button", {
          type: "button", className: "btn btn-warn btn-xs",
          title: perm.showOversightBanner ? "Aksi Lapis 1 Sekretaris Org (diizinkan pada Mode Pantau)" : "Kunci ke Arsip Read-Only",
          text: "Arsipkan",
          onClick: function () {
            UI.confirmDialog({
              title: "Arsipkan Dokumen Proker?",
              message: "\"" + doc.title + "\" akan dipindahkan ke Arsip (Read-Only permanen).",
              confirmLabel: "Ya, Arsipkan",
              onConfirm: function () {
                doc.scope = "arsip";
                doc.isArchived = true;
                doc.updatedAt = st.meta.demoToday;
                window.AppStore.logActivity(project.id, "Mengarsipkan dokumen (Read-Only)", doc.title);
                UI.toast("Dokumen berhasil diarsipkan.", "success");
                rerender();
              }
            });
          }
        }));
      }
      if (dp.canDelete) {
        btns.push(D.el("button", {
          type: "button", className: "btn btn-danger btn-xs", text: "Hapus",
          onClick: function () {
            UI.confirmDialog({
              title: "Hapus Tautan?",
              message: "Hapus tautan \"" + doc.title + "\" dari File Vault? (Berkas asli di Google Drive tidak ikut terhapus.)",
              confirmLabel: "Ya, Hapus",
              danger: true,
              onConfirm: function () {
                st.documents = st.documents.filter(function (x) { return x.id !== doc.id; });
                window.AppStore.logActivity(project.id, "Menghapus tautan dari File Vault", doc.title);
                UI.toast("Tautan dihapus dari File Vault.", "info");
                rerender();
              }
            });
          }
        }));
      }

      grid.appendChild(D.el("div", { className: "card" }, [
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" } }, [
          D.el("span", { className: "badge purple-badge", text: doc.category }),
          D.el("span", { className: "badge neutral-badge", text: doc.division }),
          doc.isArchived ? D.el("span", { className: "badge red-badge" }, [D.icon("fa-solid fa-lock"), "Arsip Read-Only"]) : null
        ]),
        D.el("h3", { className: "card-title", text: doc.title }),
        D.el("p", { className: "text-secondary", style: { fontSize: "12.5px", marginBottom: "8px" }, text: doc.description || "-" }),
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "10px" } },
          (doc.tags || []).map(function (tg) {
            return D.el("span", { className: "badge neutral-badge", text: "#" + tg });
          })
        ),
        D.el("div", { className: "text-muted mb-3", style: { fontSize: "11.5px" }, text: "Diunggah " + (uploader ? uploader.name : "-") + " • " + D.formatDateShort(doc.updatedAt) }),
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" } }, btns)
      ]));
    });
    container.appendChild(grid);
  }

  return { render: render };
})();