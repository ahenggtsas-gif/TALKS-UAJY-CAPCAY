/* =========================================
   OrgHub Arsip Lintas Periode & Templat/SOP (#page-archive-sop — FR-14)
   ========================================= */
window.ArchiveView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;
  var activeSubTab = "templat_sop";
  var searchQuery = "";

  function openAddTemplateModal(editDoc) {
    var user = window.AppStore.getCurrentUser();
    if (!user || user.orgRole !== "sekretaris_org") { return; }

    var titleIn = D.el("input", { type: "text", id: "tpl-title", className: "form-control", value: editDoc ? editDoc.title : "", placeholder: "Contoh: SOP Perizinan Kampus 2027" });
    var catSel = D.el("select", { id: "tpl-cat", className: "form-control" }, ["SOP", "Templat", "Panduan", "Surat"].map(function (c) {
      return D.el("option", { value: c, selected: editDoc && editDoc.category === c, text: c });
    }));
    var divSel = D.el("select", { id: "tpl-div", className: "form-control" }, ["Administrasi", "Keuangan", "Acara", "Umum"].map(function (c) {
      return D.el("option", { value: c, selected: editDoc && editDoc.division === c, text: c });
    }));
    var urlIn = D.el("input", { type: "url", id: "tpl-url", className: "form-control", value: editDoc ? editDoc.driveUrl : "", placeholder: "https://drive.google.com/..." });
    var tagsIn = D.el("input", { type: "text", id: "tpl-tags", className: "form-control", value: editDoc ? (editDoc.tags || []).join(", ") : "", placeholder: "sop, terbaru, surat" });
    var descIn = D.el("textarea", { id: "tpl-desc", className: "form-control", rows: "3", value: editDoc ? editDoc.description : "", placeholder: "Ringkasan aturan atau cara menggunakan templat..." });
    var warnEl = D.el("div", { className: "form-warning is-hidden" });
    var errEl = D.el("p", { className: "form-error is-hidden" });

    /* FR-23 cek duplikasi judul */
    titleIn.addEventListener("input", function () {
      var titles = window.AppStore.getState().documents
        .filter(function (d) { return d.scope === "templat_sop" && (!editDoc || d.id !== editDoc.id); })
        .map(function (d) { return d.title; });
      var hits = D.findSimilarTitles(titleIn.value, titles);
      if (hits.length > 0) {
        warnEl.textContent = "Peringatan duplikasi/typo: mirip dengan \"" + hits[0].title + "\" (" + hits[0].reason + ").";
        warnEl.classList.remove("is-hidden");
      } else {
        warnEl.classList.add("is-hidden");
      }
    });

    var body = D.el("div", { className: "form-grid" }, [
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "tpl-title", text: "Judul Dokumen / SOP" }), titleIn, warnEl]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "tpl-cat", text: "Kategori" }), catSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "tpl-div", text: "Bidang" }), divSel]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "tpl-url", text: "Tautan Google Drive (http:// atau https://)" }), urlIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "tpl-tags", text: "Kata Kunci / Tag (pisah koma)" }), tagsIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "tpl-desc", text: "Deskripsi Ringkas" }), descIn]),
      D.el("div", { className: "form-group full" }, [errEl])
    ]);

    UI.openModal({
      title: editDoc ? "Perbarui Templat / SOP" : "Tambah Templat / SOP Baru",
      subtitle: "Dikelola eksklusif oleh Sekretaris Org.",
      size: "md",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
        D.el("button", {
          type: "button",
          className: "btn btn-primary",
          text: editDoc ? "Simpan Perubahan" : "Tambahkan",
          onClick: function () {
            var title = titleIn.value.trim();
            var url = urlIn.value.trim();
            if (!title) {
              errEl.textContent = "Judul wajib diisi.";
              errEl.classList.remove("is-hidden");
              return;
            }
            if (!D.isValidHttpUrl(url)) {
              errEl.textContent = "Masukkan URL valid diawali http:// atau https:// (contoh: https://drive.google.com/...).";
              errEl.classList.remove("is-hidden");
              return;
            }
            var st = window.AppStore.getState();
            var tags = tagsIn.value.split(",").map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
            if (editDoc) {
              editDoc.title = title;
              editDoc.category = catSel.value;
              editDoc.division = divSel.value;
              editDoc.driveUrl = url;
              editDoc.tags = tags;
              editDoc.description = descIn.value.trim();
              editDoc.updatedAt = st.meta.demoToday;
              window.AppStore.logActivity(null, "Memperbarui SOP/Templat", title);
              UI.toast("SOP/Templat berhasil diperbarui.", "success");
            } else {
              st.documents.unshift({
                id: window.AppStore.uid("doc"),
                projectId: null,
                uploadedBy: user.id,
                scope: "templat_sop",
                category: catSel.value,
                title: title,
                driveUrl: url,
                tags: tags,
                division: divSel.value,
                description: descIn.value.trim(),
                period: "2026/2027",
                updatedAt: st.meta.demoToday,
                isArchived: false,
                comments: []
              });
              window.AppStore.logActivity(null, "Menambah SOP/Templat baru", title);
              UI.toast("SOP/Templat baru berhasil ditambahkan.", "success");
            }
            UI.closeModal();
            render();
          }
        })
      ]
    });
  }

  function render() {
    var root = document.getElementById("page-archive-sop");
    if (!root) { return; }
    D.clear(root);

    var user = window.AppStore.getCurrentUser();
    if (!user) { return; }
    var st = window.AppStore.getState();
    var isSekreOrg = user.orgRole === "sekretaris_org";

    root.appendChild(D.el("div", { className: "page-header" }, [
      D.el("div", null, [
        D.el("p", { className: "date-text", text: "PENGETAHUAN & KEBERLANJUTAN ARSIP" }),
        D.el("h1", { text: "Templat, SOP, & Arsip Periode Lalu" }),
        D.el("p", {
          className: "subtitle",
          text: "Memisahkan ruang dokumen aktif dari SOP terbaru dan arsip referensi lintas periode (terkunci Read-Only)."
        })
      ]),
      isSekreOrg
        ? D.el("button", {
            type: "button",
            className: "btn btn-primary",
            onClick: function () { openAddTemplateModal(null); }
          }, [D.icon("fa-solid fa-plus"), "Tambah SOP / Templat"])
        : null
    ]));

    /* Sub-tab switcher */
    var tabs = D.el("div", { className: "toolbar" }, [
      D.el("div", { className: "segmented" }, [
        D.el("button", {
          type: "button",
          className: "segmented-btn" + (activeSubTab === "templat_sop" ? " active" : ""),
          text: "Templat & SOP Aktif",
          onClick: function () { activeSubTab = "templat_sop"; render(); }
        }),
        D.el("button", {
          type: "button",
          className: "segmented-btn" + (activeSubTab === "arsip" ? " active" : ""),
          text: "Arsip Periode Lalu (Read-Only)",
          onClick: function () { activeSubTab = "arsip"; render(); }
        })
      ]),
      D.el("input", {
        type: "search",
        className: "filter-input",
        style: { minWidth: "240px" },
        placeholder: "Cari judul, kategori, atau tag...",
        value: searchQuery,
        onInput: function (e) {
          searchQuery = e.target.value;
          var pos = e.target.selectionStart;
          render();
          var again = root.querySelector("input[type='search']");
          if (again) {
            again.focus();
            try { again.setSelectionRange(pos, pos); } catch (selErr) { /* abaikan */ }
          }
        }
      })
    ]);
    root.appendChild(tabs);

    if (activeSubTab === "arsip") {
      root.appendChild(D.el("div", { className: "callout info mb-4" }, [
        D.icon("fa-solid fa-lock"),
        D.el("div", null, [
          D.el("strong", { text: "Imutabilitas Arsip: " }),
          D.el("span", { text: "Seluruh berkas berstatus Arsip terkunci hanya-lihat (Read-Only) bagi seluruh peran termasuk Ketua Org dan Sekretaris Org untuk menjaga integritas rekam jejak." })
        ])
      ]));
    } else if (!isSekreOrg) {
      root.appendChild(D.el("div", { className: "callout mb-4" }, [
        D.icon("fa-solid fa-circle-info"),
        D.el("span", { text: "Pembaruan SOP & templat resmi organisasi dikelola eksklusif oleh Sekretaris Org (Tania Larasati)." })
      ]));
    }

    var accessibleIds = window.AppStore.getAccessibleProjects(user.id).map(function (p) { return p.id; });
    var q = searchQuery.trim().toLowerCase();
    var docs = st.documents.filter(function (d) {
      if (d.scope !== activeSubTab) { return false; }
      if (activeSubTab === "arsip") {
        if (user.orgRole === "reguler") {
          if (d.projectId && accessibleIds.indexOf(d.projectId) === -1) { return false; }
          if (!d.projectId && d.division === "Keuangan") { return false; }
        } else if (user.orgRole === "bendahara_org") {
          if (d.division !== "Keuangan") { return false; }
        }
      }
      if (!q) { return true; }
      var hay = [d.title, d.category, d.division, d.period, d.description || "", (d.tags || []).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (docs.length === 0) {
      root.appendChild(D.el("div", { className: "empty-state" }, [
        D.icon("fa-regular fa-folder-open"),
        D.el("p", { text: "Tidak ada dokumen yang cocok dengan pencarian Anda." })
      ]));
      return;
    }

    var grid = D.el("div", { className: "cards-grid" });
    docs.forEach(function (doc) {
      var proj = doc.projectId ? window.AppStore.getProject(doc.projectId) : null;
      var actions = [
        D.el("a", {
          href: D.safeUrl(doc.driveUrl),
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn-secondary btn-sm"
        }, [D.icon("fa-solid fa-arrow-up-right-from-square"), "Buka Drive"])
      ];

      if (!doc.isArchived && isSekreOrg) {
        actions.push(D.el("button", {
          type: "button",
          className: "btn btn-blue btn-sm",
          text: "Ubah",
          onClick: function () { openAddTemplateModal(doc); }
        }));
        actions.push(D.el("button", {
          type: "button",
          className: "btn btn-warn btn-sm",
          text: "Arsipkan",
          onClick: function () {
            UI.confirmDialog({
              title: "Arsipkan Dokumen?",
              message: "Setelah dipindahkan ke Arsip Periode Lalu, \"" + doc.title + "\" menjadi permanen Read-Only (tidak dapat diubah/dihapus).",
              confirmLabel: "Ya, Arsipkan",
              onConfirm: function () {
                doc.scope = "arsip";
                doc.isArchived = true;
                doc.updatedAt = st.meta.demoToday;
                window.AppStore.logActivity(doc.projectId, "Mengarsipkan dokumen (Read-Only)", doc.title);
                UI.toast("Dokumen diarsipkan dan dikunci Read-Only.", "success");
                render();
              }
            });
          }
        }));
      }

      grid.appendChild(D.el("div", { className: "card" }, [
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" } }, [
          D.el("span", { className: "badge " + (doc.isArchived ? "amber-badge" : "purple-badge"), text: doc.category }),
          D.el("span", { className: "badge neutral-badge", text: "Periode " + doc.period }),
          doc.isArchived ? D.el("span", { className: "badge red-badge" }, [D.icon("fa-solid fa-lock"), "Read-Only"]) : null,
          proj ? UI.projectBadge(proj) : null
        ]),
        D.el("h3", { className: "card-title", text: doc.title }),
        D.el("p", { className: "text-secondary", style: { fontSize: "12.5px", marginBottom: "10px" }, text: doc.description || "-" }),
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "12px" } },
          (doc.tags || []).map(function (tg) {
            return D.el("span", { className: "badge neutral-badge", text: "#" + tg });
          })
        ),
        D.el("div", { className: "text-muted mb-3", style: { fontSize: "11.5px" }, text: "Diperbarui: " + D.formatDateShort(doc.updatedAt) + " • Bidang " + doc.division }),
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" } }, actions)
      ]));
    });
    root.appendChild(grid);
  }

  return { render: render };
})();