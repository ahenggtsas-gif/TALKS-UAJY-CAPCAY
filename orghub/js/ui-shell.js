/* =========================================
   OrgHub Shared UI Shell (Sidebar, Topbar, Search, Notif, Modal, Toast, Guidebook)
   ========================================= */
window.AppUI = (function () {
  var D = window.AppDom;
  var activeSearchEl = null;
  var notifOpen = false;
  var searchOpen = false;
  var modalCleanup = null;

  function toast(message, type) {
    var root = document.getElementById("toast-root");
    if (!root) { return; }
    var kind = type || "info";
    var iconCls = "fa-solid fa-circle-info";
    if (kind === "success") { iconCls = "fa-solid fa-circle-check"; }
    else if (kind === "warning") { iconCls = "fa-solid fa-triangle-exclamation"; }
    else if (kind === "urgent") { iconCls = "fa-solid fa-bell"; }

    var node = D.el("div", { className: "toast " + kind, role: "status" }, [
      D.el("div", { style: { display: "flex", gap: "8px", alignItems: "flex-start" } }, [
        D.icon(iconCls),
        D.el("span", { text: message })
      ]),
      D.el("button", {
        type: "button",
        className: "toast-close",
        "aria-label": "Tutup notifikasi",
        onClick: function () {
          if (node.parentNode) { node.parentNode.removeChild(node); }
        }
      }, ["×"])
    ]);
    root.appendChild(node);
    window.setTimeout(function () {
      if (node.parentNode) { node.parentNode.removeChild(node); }
    }, kind === "urgent" ? 5500 : 3800);
  }

  function closeModal() {
    var root = document.getElementById("modal-root");
    if (!root) { return; }
    root.classList.add("is-hidden");
    D.clear(root);
    if (typeof modalCleanup === "function") {
      var fn = modalCleanup;
      modalCleanup = null;
      fn();
    }
  }

  function openModal(opts) {
    var root = document.getElementById("modal-root");
    if (!root) { return; }
    D.clear(root);
    modalCleanup = opts.onClose || null;

    var sizeClass = "modal-" + (opts.size || "md");
    var header = D.el("div", { className: "modal-header" }, [
      D.el("div", null, [
        D.el("h2", { className: "modal-title", text: opts.title || "Dialog" }),
        opts.subtitle ? D.el("p", { className: "modal-subtitle", text: opts.subtitle }) : null
      ]),
      D.el("button", {
        type: "button",
        className: "modal-close",
        "aria-label": "Tutup modal",
        onClick: closeModal
      }, [D.icon("fa-solid fa-xmark")])
    ]);

    var body = D.el("div", { className: "modal-body" }, opts.bodyNode ? [opts.bodyNode] : []);
    var footer = null;
    if (opts.footerNodes && opts.footerNodes.length > 0) {
      footer = D.el("div", { className: "modal-footer" }, opts.footerNodes);
    }

    var panel = D.el("div", {
      className: "modal-panel " + sizeClass,
      onClick: function (e) { e.stopPropagation(); }
    }, [header, body, footer]);

    root.appendChild(panel);
    root.onclick = function () { closeModal(); };
    root.classList.remove("is-hidden");
  }

  function confirmDialog(opts) {
    var body = D.el("p", {
      style: { color: "var(--text-secondary)", fontSize: "13.5px", lineHeight: "1.55" },
      text: opts.message || "Lanjutkan tindakan ini?"
    });
    openModal({
      title: opts.title || "Konfirmasi",
      size: "sm",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: closeModal }),
        D.el("button", {
          type: "button",
          className: "btn " + (opts.danger ? "btn-danger" : "btn-primary"),
          text: opts.confirmLabel || "Ya, Lanjutkan",
          onClick: function () {
            closeModal();
            if (typeof opts.onConfirm === "function") { opts.onConfirm(); }
          }
        })
      ]
    });
  }

  function reasonDialog(opts) {
    var input = D.el("textarea", {
      id: "reason-dialog-input",
      className: "form-control",
      rows: "3",
      placeholder: opts.placeholder || "Tuliskan alasan secara singkat dan jelas..."
    });
    var errEl = D.el("p", { className: "form-error is-hidden" });

    var body = D.el("div", null, [
      opts.description ? D.el("p", { className: "text-secondary mb-3", style: { fontSize: "13px" }, text: opts.description }) : null,
      D.el("div", { className: "form-group" }, [
        D.el("label", { htmlFor: "reason-dialog-input", text: opts.label || "Alasan Wajib" }),
        input,
        errEl
      ])
    ]);

    function submit() {
      var val = input.value.trim();
      if (!val) {
        errEl.textContent = "Alasan wajib diisi sebelum melanjutkan.";
        errEl.classList.remove("is-hidden");
        input.focus();
        return;
      }
      closeModal();
      if (typeof opts.onSubmit === "function") { opts.onSubmit(val); }
    }

    openModal({
      title: opts.title || "Masukkan Alasan",
      size: "sm",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: closeModal }),
        D.el("button", {
          type: "button",
          className: "btn " + (opts.danger ? "btn-danger" : "btn-warn"),
          text: opts.confirmLabel || "Kirim",
          onClick: submit
        })
      ]
    });
    window.setTimeout(function () { input.focus(); }, 30);
  }

  /* Badges Reusable */
  function badgeStatus(status) {
    var map = {
      todo: "neutral-badge",
      in_progress: "blue-badge",
      review: "purple-badge",
      revision: "amber-badge",
      done: "green-badge"
    };
    return D.el("span", {
      className: "badge " + (map[status] || "neutral-badge"),
      text: D.statusLabel(status)
    });
  }

  function badgePriority(priority) {
    if (priority === "urgent") {
      return D.el("span", { className: "badge red-badge", text: "[URGENT]" });
    }
    if (priority === "tinggi") {
      return D.el("span", { className: "badge amber-badge", text: "Tinggi" });
    }
    return D.el("span", { className: "badge neutral-badge", text: "Biasa" });
  }

  function badgeDeadline(dueDate, demoToday, status) {
    var info = D.deadlineInfo(dueDate, demoToday, status);
    var cls = "neutral-badge";
    if (info.severity === "overdue" || info.severity === "urgent") { cls = "red-badge"; }
    else if (info.severity === "high" || info.severity === "warn") { cls = "amber-badge"; }
    else if (info.severity === "done") { cls = "green-badge"; }
    return D.el("span", {
      className: "badge " + cls,
      title: "Tenggat: " + D.formatDateShort(dueDate),
      text: "[" + info.label + "]"
    });
  }

  function badgeCommitment(commitment) {
    if (commitment === "sanggup") {
      return D.el("span", { className: "badge green-badge", text: "Sanggup" });
    }
    if (commitment === "kendala") {
      return D.el("span", { className: "badge red-badge", text: "Ada Kendala" });
    }
    return D.el("span", { className: "badge amber-badge", text: "Menunggu Konfirmasi" });
  }

  function badgeReimburseStatus(status) {
    var map = {
      diajukan: "blue-badge",
      dicek: "amber-badge",
      revisi: "red-badge",
      cair: "green-badge"
    };
    return D.el("span", {
      className: "badge " + (map[status] || "neutral-badge"),
      text: D.reimburseStatusLabel(status)
    });
  }

  function avatar(user, size) {
    var sz = size || "sm";
    if (!user) {
      return D.el("div", { className: "avatar avatar-" + sz, text: "?" });
    }
    return D.el("div", {
      className: "avatar avatar-" + sz,
      style: { backgroundColor: user.avatarColor || "#6366f1" },
      title: user.name,
      text: user.initials || D.initials(user.name)
    });
  }

  function progressBar(pct, color) {
    var safePct = Math.max(0, Math.min(100, Number(pct) || 0));
    var fillCls = "progress-fill " + (color || "purple");
    if (safePct < 30 && color === "amber") {
      fillCls = "progress-fill red";
    }
    return D.el("div", {
      className: "progress-bar",
      role: "progressbar",
      "aria-valuenow": String(safePct),
      "aria-valuemin": "0",
      "aria-valuemax": "100"
    }, [
      D.el("div", {
        className: fillCls,
        style: { width: safePct + "%" }
      })
    ]);
  }

  function projectBadge(project) {
    if (!project) { return null; }
    var colorMap = {
      purple: "purple-badge",
      blue: "blue-badge",
      green: "green-badge",
      amber: "amber-badge",
      pink: "pink-badge"
    };
    return D.el("span", {
      className: "project-badge " + (colorMap[project.dotColor] || "purple-badge"),
      text: project.shortName
    });
  }

  /* Drawer Mobile Sidebar */
  function toggleDrawer(open) {
    var sb = document.getElementById("app-sidebar");
    var bd = document.getElementById("sidebar-backdrop");
    if (!sb || !bd) { return; }
    if (open) {
      sb.classList.add("is-open");
      bd.classList.remove("is-hidden");
    } else {
      sb.classList.remove("is-open");
      bd.classList.add("is-hidden");
    }
  }

  function renderSidebar(route) {
    var sb = document.getElementById("app-sidebar");
    var bd = document.getElementById("sidebar-backdrop");
    if (!sb) { return; }
    D.clear(sb);
    if (bd) {
      bd.onclick = function () { toggleDrawer(false); };
    }

    var user = window.AppStore.getCurrentUser();
    if (!user) { return; }
    var isBph = user.orgRole !== "reguler";
    var myProjects = window.AppStore.getUserProjects(user.id);
    var oversightProjects = window.AppStore.getOversightProjects(user.id);

    var top = D.el("div", { className: "sidebar-top" });

    /* Brand */
    top.appendChild(D.el("div", { className: "brand-row" }, [
      D.el("a", {
        href: "#dashboard",
        className: "brand",
        onClick: function () { toggleDrawer(false); }
      }, [
        D.el("div", { className: "brand-icon" }, [D.icon("fa-solid fa-layer-group")]),
        D.el("div", null, [
          D.el("span", { className: "brand-name", text: "OrgHub" }),
          D.el("span", { className: "brand-sub", text: "HIMAFORKA" })
        ])
      ]),
      D.el("button", {
        type: "button",
        className: "sidebar-close-btn",
        "aria-label": "Tutup menu",
        onClick: function () { toggleDrawer(false); }
      }, [D.icon("fa-solid fa-xmark")])
    ]));

    /* + Proker Baru hanya untuk ketua_org */
    if (user.orgRole === "ketua_org") {
      top.appendChild(D.el("button", {
        type: "button",
        className: "btn-create",
        onClick: function () {
          toggleDrawer(false);
          window.App.navigate("#org-overview");
          window.setTimeout(function () {
            if (window.OrgView && window.OrgView.openCreateProjectModal) {
              window.OrgView.openCreateProjectModal();
            }
          }, 40);
        }
      }, [D.icon("fa-solid fa-plus"), "Proker Baru"]));
    }

    /* Menu Utama */
    var mainItems = [
      D.el("li", null, [
        D.el("a", {
          href: "#dashboard",
          className: "menu-item" + (route.page === "dashboard" ? " active" : ""),
          onClick: function () { toggleDrawer(false); }
        }, [D.icon("fa-solid fa-border-all"), D.el("span", { text: "Beranda" })])
      ])
    ];

    if (isBph) {
      mainItems.push(D.el("li", null, [
        D.el("a", {
          href: "#org-overview",
          className: "menu-item" + (route.page === "org-overview" ? " active" : ""),
          onClick: function () { toggleDrawer(false); }
        }, [D.icon("fa-solid fa-building-columns"), D.el("span", { text: "Pengawasan Org" })])
      ]));
    }

    mainItems.push(D.el("li", null, [
      D.el("a", {
        href: "#archive-sop",
        className: "menu-item" + (route.page === "archive-sop" ? " active" : ""),
        onClick: function () { toggleDrawer(false); }
      }, [D.icon("fa-regular fa-folder-open"), D.el("span", { text: "Arsip & SOP" })])
    ]));

    top.appendChild(D.el("div", { className: "menu-section" }, [
      D.el("p", { className: "menu-title", text: "Menu Utama" }),
      D.el("ul", { className: "menu-list" }, mainItems)
    ]));

    /* Proker Saya */
    if (myProjects.length > 0) {
      var myLi = myProjects.map(function (entry) {
        var p = entry.project;
        var ms = entry.membership;
        var roleText = ms.roles.map(D.roleLabel).join(" & ") + " • " + ms.division;
        var isActive = route.page === "project" && route.projectId === p.id;
        return D.el("li", null, [
          D.el("a", {
            href: "#project/" + p.id + "/ringkasan",
            className: "project-item" + (isActive ? " active" : ""),
            onClick: function () { toggleDrawer(false); }
          }, [
            D.el("span", { className: "dot " + p.dotColor }),
            D.el("div", { className: "project-item-text" }, [
              D.el("span", { className: "project-item-name", text: p.shortName }),
              D.el("span", { className: "project-item-role", text: roleText })
            ])
          ])
        ]);
      });
      top.appendChild(D.el("div", { className: "menu-section" }, [
        D.el("p", { className: "menu-title", text: "Proker Saya" }),
        D.el("ul", { className: "project-list" }, myLi)
      ]));
    }

    /* Mode Pantau (BPH Inti non-pelaksana) */
    if (oversightProjects.length > 0) {
      var ovLi = oversightProjects.map(function (p) {
        var isActive = route.page === "project" && route.projectId === p.id;
        return D.el("li", null, [
          D.el("a", {
            href: "#project/" + p.id + "/ringkasan",
            className: "project-item" + (isActive ? " active" : ""),
            onClick: function () { toggleDrawer(false); }
          }, [
            D.el("span", { className: "dot " + p.dotColor }),
            D.el("div", { className: "project-item-text" }, [
              D.el("span", { className: "project-item-name", text: p.shortName }),
              D.el("span", { className: "project-item-role", text: "Mode Pantau (Read-Only)" })
            ])
          ])
        ]);
      });
      top.appendChild(D.el("div", { className: "menu-section" }, [
        D.el("p", { className: "menu-title", text: "Mode Pantau" }),
        D.el("ul", { className: "project-list" }, ovLi)
      ]));
    }

    /* Footer Akun */
    var footer = D.el("div", { className: "sidebar-footer" }, [
      D.el("div", { className: "user-profile" }, [
        avatar(user, "sm"),
        D.el("div", { className: "user-info" }, [
          D.el("span", { className: "user-name", text: user.name }),
          D.el("span", { className: "user-role", text: D.roleLabel(user.orgRole) + " • " + user.cohort })
        ])
      ]),
      D.el("div", { className: "sidebar-footer-actions" }, [
        D.el("button", {
          type: "button",
          className: "footer-btn",
          title: "Panduan penggunaan & skenario uji SUS",
          onClick: function () {
            toggleDrawer(false);
            openGuideModal();
          }
        }, [D.icon("fa-regular fa-circle-question"), D.el("span", { text: "Panduan" })]),
        D.el("button", {
          type: "button",
          className: "footer-btn",
          title: "Ganti akun demo",
          onClick: function () {
            toggleDrawer(false);
            window.App.logout();
          }
        }, [D.icon("fa-solid fa-right-left"), D.el("span", { text: "Ganti Akun" })]),
        D.el("button", {
          type: "button",
          className: "footer-btn danger",
          title: "Kembalikan seluruh data simulasi ke kondisi awal",
          onClick: function () {
            toggleDrawer(false);
            window.App.confirmResetDemo();
          }
        }, [D.icon("fa-solid fa-rotate-left"), D.el("span", { text: "Reset" })])
      ])
    ]);

    sb.appendChild(top);
    sb.appendChild(footer);
  }

  /* Pencarian Global Scoped (menghidupkan search-box dari kode teman) */
  function buildSearchResults(query, user) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) { return []; }
    var st = window.AppStore.getState();
    var allowedProjects = window.AppStore.getAccessibleProjects(user.id);
    var allowedIds = allowedProjects.map(function (p) { return p.id; });
    var results = [];

    /* Proker */
    allowedProjects.forEach(function (p) {
      if (p.name.toLowerCase().indexOf(q) !== -1 || p.code.toLowerCase().indexOf(q) !== -1) {
        results.push({
          type: "Proker",
          title: p.name,
          sub: "Buka ruang kerja proker",
          onClick: function () { window.App.navigate("#project/" + p.id + "/ringkasan"); }
        });
      }
    });

    /* Tugas */
    st.tasks.forEach(function (t) {
      if (allowedIds.indexOf(t.projectId) === -1) { return; }
      if (
        t.title.toLowerCase().indexOf(q) !== -1 ||
        t.code.toLowerCase().indexOf(q) !== -1 ||
        t.division.toLowerCase().indexOf(q) !== -1
      ) {
        var proj = window.AppStore.getProject(t.projectId);
        results.push({
          type: "Tugas",
          title: t.code + " — " + t.title,
          sub: (proj ? proj.shortName : "") + " • " + D.statusLabel(t.status),
          onClick: function () {
            window.App.navigate("#project/" + t.projectId + "/tugas");
            window.setTimeout(function () {
              window.ProjectTasksView.openTaskModal(t.id, function () { window.App.refresh(); });
            }, 40);
          }
        });
      }
    });

    /* Dokumen Vault / SOP / Arsip */
    st.documents.forEach(function (doc) {
      if (doc.projectId && allowedIds.indexOf(doc.projectId) === -1) { return; }
      var hay = [doc.title, doc.category, doc.description || "", (doc.tags || []).join(" ")].join(" ").toLowerCase();
      if (hay.indexOf(q) !== -1) {
        results.push({
          type: doc.scope === "arsip" ? "Arsip" : (doc.scope === "templat_sop" ? "SOP/Templat" : "Dokumen"),
          title: doc.title,
          sub: doc.category + " • " + doc.division,
          onClick: function () {
            if (doc.scope === "aktif" && doc.projectId) {
              window.App.navigate("#project/" + doc.projectId + "/vault");
            } else {
              window.App.navigate("#archive-sop");
            }
          }
        });
      }
    });

    /* Anggota */
    st.users.forEach(function (u) {
      if (u.name.toLowerCase().indexOf(q) !== -1 || u.nim.toLowerCase().indexOf(q) !== -1) {
        results.push({
          type: "Pengurus",
          title: u.name,
          sub: D.roleLabel(u.orgRole) + " • " + u.cohort,
          onClick: function () {
            if (user.orgRole !== "reguler") {
              window.App.navigate("#org-overview");
            } else {
              window.App.navigate("#dashboard");
            }
          }
        });
      }
    });

    return results.slice(0, 10);
  }

  function renderTopbar() {
    var header = document.getElementById("app-topbar");
    if (!header) { return; }
    D.clear(header);

    var user = window.AppStore.getCurrentUser();
    if (!user) { return; }
    var today = window.AppStore.getState().meta.demoToday;

    var searchResultsEl = D.el("div", { className: "search-results is-hidden" });
    var searchInput = D.el("input", {
      type: "search",
      placeholder: "Cari tugas, proker, dokumen, atau pengurus...",
      "aria-label": "Pencarian global"
    });
    activeSearchEl = searchInput;

    function updateSearch() {
      var val = searchInput.value;
      D.clear(searchResultsEl);
      if (!val.trim()) {
        searchResultsEl.classList.add("is-hidden");
        searchOpen = false;
        return;
      }
      var list = buildSearchResults(val, user);
      if (list.length === 0) {
        searchResultsEl.appendChild(D.el("div", { className: "search-empty", text: "Tidak ada hasil yang sesuai." }));
      } else {
        list.forEach(function (item) {
          searchResultsEl.appendChild(D.el("button", {
            type: "button",
            className: "search-result-item",
            onClick: function () {
              searchResultsEl.classList.add("is-hidden");
              searchOpen = false;
              searchInput.value = "";
              item.onClick();
            }
          }, [
            D.el("div", { style: { minWidth: "0" } }, [
              D.el("div", { className: "search-result-title", text: item.title }),
              D.el("div", { className: "search-result-sub", text: item.sub })
            ]),
            D.el("span", { className: "badge neutral-badge", text: item.type })
          ]));
        });
      }
      searchResultsEl.classList.remove("is-hidden");
      searchOpen = true;
    }

    searchInput.addEventListener("input", updateSearch);
    searchInput.addEventListener("focus", function () {
      if (searchInput.value.trim()) { updateSearch(); }
    });

    /* Notification Popover (Urgent vs Biasa + Auto Deadline) */
    var userAlerts = window.AppStore.getUserAlerts(user.id);
    var autoAlerts = window.AppStore.getAutoDeadlineAlerts(user);
    var unreadManual = userAlerts.filter(function (a) { return a.readBy.indexOf(user.id) === -1; });
    var urgentAuto = autoAlerts.filter(function (a) { return a.diff <= 1; });
    var totalBadge = unreadManual.length + urgentAuto.length;

    var notifPopover = D.el("div", { className: "notif-popover" + (notifOpen ? "" : " is-hidden") });

    function populateNotifPopover() {
      D.clear(notifPopover);
      notifPopover.appendChild(D.el("div", { className: "notif-popover-header" }, [
        D.el("h3", { text: "Pusat Notifikasi" }),
        unreadManual.length > 0
          ? D.el("button", {
              type: "button",
              className: "link-btn",
              text: "Tandai Dibaca",
              onClick: function () {
                window.AppStore.markAllAlertsRead(user.id);
                notifOpen = true;
                renderTopbar();
              }
            })
          : null
      ]));

      var body = D.el("div", { className: "notif-popover-body" });

      var urgentList = userAlerts.filter(function (a) { return a.severity === "urgent"; });
      var normalList = userAlerts.filter(function (a) { return a.severity !== "urgent"; });

      if (urgentList.length > 0 || urgentAuto.length > 0) {
        body.appendChild(D.el("div", { className: "notif-group-label text-danger", text: "Urgent / Prioritas" }));
        urgentList.forEach(function (a) {
          var isUnread = a.readBy.indexOf(user.id) === -1;
          body.appendChild(D.el("button", {
            type: "button",
            className: "notif-item urgent" + (isUnread ? " unread" : ""),
            onClick: function () {
              window.AppStore.markAlertRead(a.id, user.id);
              notifOpen = false;
              if (a.projectId) {
                window.App.navigate("#project/" + a.projectId + "/diskusi");
              } else {
                window.App.refresh();
              }
            }
          }, [
            D.el("div", { className: "notif-item-title" }, [
              D.el("span", { className: "badge red-badge", text: "[URGENT]" }),
              a.mentionTag ? D.el("span", { className: "badge purple-badge", text: a.mentionTag }) : null,
              D.el("span", { text: a.title })
            ]),
            D.el("div", { className: "notif-item-msg", text: a.message }),
            D.el("div", { className: "notif-item-meta", text: D.formatDateTimeShort(a.createdAt) })
          ]));
        });

        urgentAuto.slice(0, 6).forEach(function (r) {
          body.appendChild(D.el("button", {
            type: "button",
            className: "notif-item urgent",
            onClick: function () {
              notifOpen = false;
              window.App.navigate("#project/" + r.projectId + "/tugas");
              window.setTimeout(function () {
                window.ProjectTasksView.openTaskModal(r.taskId, function () { window.App.refresh(); });
              }, 40);
            }
          }, [
            D.el("div", { className: "notif-item-title" }, [
              D.el("span", { className: "badge red-badge", text: "[" + r.label + "]" }),
              D.el("span", { text: r.code + " — " + r.title })
            ]),
            D.el("div", {
              className: "notif-item-msg",
              text: "Pengingat otomatis • " + r.projectName + (r.isMine ? " (Tugas Anda)" : " (Pantauan Peran)")
            })
          ]));
        });
      }

      var normalAuto = autoAlerts.filter(function (a) { return a.diff > 1; }).slice(0, 5);
      if (normalList.length > 0 || normalAuto.length > 0) {
        body.appendChild(D.el("div", { className: "notif-group-label", text: "Biasa & Pengingat H-3 / H-7" }));
        normalList.slice(0, 6).forEach(function (a) {
          var isUnread = a.readBy.indexOf(user.id) === -1;
          body.appendChild(D.el("button", {
            type: "button",
            className: "notif-item" + (isUnread ? " unread" : ""),
            onClick: function () {
              window.AppStore.markAlertRead(a.id, user.id);
              notifOpen = false;
              if (a.projectId) {
                window.App.navigate("#project/" + a.projectId + "/ringkasan");
              } else {
                window.App.refresh();
              }
            }
          }, [
            D.el("div", { className: "notif-item-title" }, [
              a.mentionTag ? D.el("span", { className: "badge purple-badge", text: a.mentionTag }) : null,
              D.el("span", { text: a.title })
            ]),
            D.el("div", { className: "notif-item-msg", text: a.message }),
            D.el("div", { className: "notif-item-meta", text: D.formatDateTimeShort(a.createdAt) })
          ]));
        });
        normalAuto.forEach(function (r) {
          body.appendChild(D.el("button", {
            type: "button",
            className: "notif-item",
            onClick: function () {
              notifOpen = false;
              window.App.navigate("#project/" + r.projectId + "/tugas");
              window.setTimeout(function () {
                window.ProjectTasksView.openTaskModal(r.taskId, function () { window.App.refresh(); });
              }, 40);
            }
          }, [
            D.el("div", { className: "notif-item-title" }, [
              D.el("span", { className: "badge amber-badge", text: "[" + r.label + "]" }),
              D.el("span", { text: r.code + " — " + r.title })
            ]),
            D.el("div", { className: "notif-item-msg", text: r.projectName + " • Tenggat " + D.formatDateShort(r.dueDate) })
          ]));
        });
      }

      if (body.childNodes.length === 0) {
        body.appendChild(D.el("div", { className: "search-empty", text: "Semua beres! Tidak ada notifikasi baru." }));
      }
      notifPopover.appendChild(body);
    }

    if (notifOpen) { populateNotifPopover(); }

    var bellBtn = D.el("button", {
      type: "button",
      className: "btn-notification",
      "aria-label": "Notifikasi (" + totalBadge + " penting/belum dibaca)",
      title: "Notifikasi & Pengingat",
      onClick: function (e) {
        e.stopPropagation();
        notifOpen = !notifOpen;
        if (notifOpen) { populateNotifPopover(); }
        notifPopover.classList.toggle("is-hidden", !notifOpen);
      }
    }, [
      D.icon("fa-regular fa-bell"),
      totalBadge > 0 ? D.el("span", { className: "notif-count", text: totalBadge > 99 ? "99+" : String(totalBadge) }) : null
    ]);

    var topLeft = D.el("div", { className: "topbar-left" }, [
      D.el("button", {
        type: "button",
        className: "btn-hamburger",
        "aria-label": "Buka menu navigasi",
        onClick: function () { toggleDrawer(true); }
      }, [D.icon("fa-solid fa-bars")]),
      D.el("div", { className: "search-wrap" }, [
        D.el("div", { className: "search-box" }, [
          D.icon("fa-solid fa-magnifying-glass"),
          searchInput
        ]),
        searchResultsEl
      ])
    ]);

    var topRight = D.el("div", { className: "topbar-actions" }, [
      D.el("span", { className: "demo-date-pill", text: D.formatDateIndo(today, true) }),
      D.el("div", { className: "notif-wrap", onClick: function (e) { e.stopPropagation(); } }, [bellBtn, notifPopover]),
      avatar(user, "sm")
    ]);

    header.appendChild(topLeft);
    header.appendChild(topRight);
  }

  /* Klik di luar popover menutup notifikasi & hasil pencarian */
  document.addEventListener("click", function () {
    if (notifOpen) {
      notifOpen = false;
      var np = document.querySelector(".notif-popover");
      if (np) { np.classList.add("is-hidden"); }
    }
    if (searchOpen) {
      searchOpen = false;
      var sr = document.querySelector(".search-results");
      if (sr) { sr.classList.add("is-hidden"); }
    }
  });

  function renderBanners(route) {
    var urgentEl = document.getElementById("org-alert-banner");
    var oversightEl = document.getElementById("oversight-banner");
    var user = window.AppStore.getCurrentUser();
    if (!user || !urgentEl || !oversightEl) { return; }

    /* Banner Pengumuman Urgent Organisasi */
    D.clear(urgentEl);
    var orgAlert = window.AppStore.getActiveOrgBannerAlert(user.id);
    if (orgAlert) {
      urgentEl.appendChild(D.el("div", { className: "banner-content" }, [
        D.el("span", { className: "badge red-badge", text: "[URGENT ORG]" }),
        D.el("strong", { text: orgAlert.title + ":" }),
        D.el("span", { text: orgAlert.message })
      ]));
      urgentEl.appendChild(D.el("button", {
        type: "button",
        className: "banner-close",
        text: "Tutup",
        onClick: function () {
          window.AppStore.markAlertRead(orgAlert.id, user.id);
          renderBanners(route);
          renderTopbar();
        }
      }));
      urgentEl.classList.remove("is-hidden");
    } else {
      urgentEl.classList.add("is-hidden");
    }

    /* Banner Mode Pantau */
    D.clear(oversightEl);
    if (route.page === "project" && route.projectId) {
      var perm = window.AppPerm.resolve(user, route.projectId, window.AppStore.getState().memberships);
      if (perm.showOversightBanner) {
        var extra = "";
        if (user.orgRole === "sekretaris_org") {
          extra = " Pengecualian Sekretaris Org: tombol Arsipkan di File Vault tetap aktif.";
        } else if (user.orgRole === "bendahara_org" && !window.AppPerm.hasBendaharaProker(route.projectId, window.AppStore.getState().memberships)) {
          extra = " Pengecualian Bendahara Org: verifikasi reimburse aktif (proker belum punya Bendahara Proker).";
        }
        oversightEl.appendChild(D.el("div", { className: "banner-content" }, [
          D.icon("fa-solid fa-eye"),
          D.el("strong", { text: "Mode Pantau — Hanya Lihat:" }),
          D.el("span", {
            text: "Anda mengakses proker ini sebagai " + D.roleLabel(user.orgRole) + " (non-pelaksana). Tombol ubah tugas dikunci." + extra
          })
        ]));
        oversightEl.classList.remove("is-hidden");
        return;
      }
    }
    oversightEl.classList.add("is-hidden");
  }

  /* Helper pilih chip @tag */
  function createTagChipBar(inputEl, projectId) {
    var tags = window.AppStore.getAvailableTags(projectId).slice(0, 8);
    return D.el("div", { className: "tag-chips" }, tags.map(function (t) {
      return D.el("button", {
        type: "button",
        className: "tag-chip-btn",
        title: t.label,
        text: t.tag,
        onClick: function () {
          if (inputEl.tagName === "INPUT" || inputEl.tagName === "TEXTAREA") {
            var cur = inputEl.value;
            if (cur.indexOf(t.tag) === -1) {
              inputEl.value = (cur ? cur.trim() + " " : "") + t.tag + " ";
            }
            inputEl.focus();
          }
        }
      });
    }));
  }

  /* Modal Panduan Penggunaan & Skenario Uji SUS (FR-22) */
  function openGuideModal() {
    var user = window.AppStore.getCurrentUser();
    var roleKey = user ? user.orgRole : "reguler";
    var roleTitle = user ? (user.name + " (" + D.roleLabel(roleKey) + ")") : "Pengguna";

    var steps = [
      "Buka Beranda Saya untuk melihat tugas terdekat [H-1]/[TERLAMBAT] lintas proker.",
      "Klik tugas untuk mengonfirmasi Sanggup/Ada Kendala, lalu tekan Ajukan Review setelah selesai.",
      "Gunakan File Vault untuk mencari tautan Google Drive & Keuangan untuk mengajukan reimburse."
    ];
    if (roleKey === "ketua_org") {
      steps = [
        "Buka Pengawasan Org untuk melihat progres & risiko keterlambatan di seluruh 5 proker.",
        "Masuk ke proker mana pun dalam Mode Pantau (Read-Only) atau kelola proker baru & peran.",
        "Terbitkan Pengumuman Urgent Organisasi dari Pengawasan Org bila ada tenggat kritis."
      ];
    } else if (roleKey === "bendahara_org") {
      steps = [
        "Pantau Rekap Keuangan lintas 5 proker melalui menu Pengawasan Org.",
        "Buka tab Keuangan di proker untuk memeriksa bukti nota & meminta revisi atau menyetujui pencairan.",
        "Catatan: pengajuan mandiri Bendahara akan otomatis dieskalasi (anti-self-approval) ke Ketua Proker."
      ];
    } else if (roleKey === "sekretaris_org") {
      steps = [
        "Kelola SOP & templat organisasi melalui menu Arsip & SOP (arsip periode lalu terkunci Read-Only).",
        "Gunakan tab File Vault untuk mengarsipkan dokumen proker meski sedang dalam Mode Pantau.",
        "Catat hasil rapat di tab Diskusi & Notulensi lalu konversi poin tindak lanjut menjadi tugas (+ Jadikan Tugas)."
      ];
    }

    var body = D.el("div", null, [
      D.el("div", { className: "callout info mb-4" }, [
        D.icon("fa-solid fa-database"),
        D.el("div", null, [
          D.el("strong", { text: "Transparansi Simulasi Client-Side: " }),
          D.el("span", {
            text: "Seluruh perubahan disimpan di localStorage browser masing-masing (tidak tersinkronisasi antar perangkat). Ini aman untuk uji SUS paralel."
          })
        ])
      ]),
      D.el("h3", { className: "card-title", text: "3 Langkah Cepat untuk " + roleTitle }),
      D.el("ol", {
        style: { listStyle: "decimal", paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "13px", display: "flex", flexDirection: "column", gap: "6px", marginTop: "6px", marginBottom: "16px" }
      }, steps.map(function (s) { return D.el("li", { text: s }); })),
      D.el("hr", { className: "divider" }),
      D.el("h3", { className: "card-title mb-2", text: "Arti Label Status & Tenggat" }),
      D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" } }, [
        badgeStatus("todo"),
        badgeStatus("in_progress"),
        badgeStatus("review"),
        badgeStatus("revision"),
        badgeStatus("done"),
        D.el("span", { className: "badge red-badge", text: "[TERLAMBAT]" }),
        D.el("span", { className: "badge red-badge", text: "[H-1]" }),
        D.el("span", { className: "badge amber-badge", text: "[H-3] / [H-7]" })
      ]),
      D.el("hr", { className: "divider" }),
      D.el("h3", { className: "card-title mb-2", text: "Ringkasan Skenario Uji SUS (T-01 s.d. T-08)" }),
      D.el("div", { className: "table-wrap" }, [
        D.el("table", { className: "data-table", style: { minWidth: "520px" } }, [
          D.el("thead", null, [
            D.el("tr", null, [
              D.el("th", { text: "Kode" }),
              D.el("th", { text: "Akun" }),
              D.el("th", { text: "Tugas Uji Singkat" })
            ])
          ]),
          D.el("tbody", null, [
            ["T-01", "Jonathan (u5)", "Cari tugas [H-1] IF-04 di Beranda lalu tekan Ajukan Review."],
            ["T-02", "Jonathan (u5)", "Aktifkan toggle Semua Tugas (RO), cek peringatan dependency IF-03, lalu ajukan reimburse kabel Rp85.000."],
            ["T-03", "Arka (u4)", "Buat tugas baru + 2 sub-tugas untuk Jonathan di IFEST, lalu pindah ke Semnas & amati perubahan UI."],
            ["T-04", "Arka (u4)", "Approve/revisi IF-05, kirim @tag, lalu coba aktifkan Backup Plan di tab Kalender."],
            ["T-05", "Tania (u3)", "Tambah tautan surat di File Vault (cek peringatan duplikat) & cek status eksternal IF-09."],
            ["T-06", "Tania (u3)", "Konversi action item Notulensi menjadi tugas & pastikan arsip 2025 terkunci Read-Only."],
            ["T-07", "Nadia (u2)", "Minta revisi reimburse banner (rb-01) di IFEST & cek rekap lintas 5 proker di Pengawasan Org."],
            ["T-08", "Bima (u1)", "Identifikasi proker paling rawan (CTF), buka Mode Pantau, lalu kirim pengumuman urgent @tag."]
          ].map(function (row) {
            return D.el("tr", null, [
              D.el("td", null, [D.el("strong", { text: row[0] })]),
              D.el("td", { text: row[1] }),
              D.el("td", { text: row[2] })
            ]);
          }))
        ])
      ])
    ]);

    openModal({
      title: "Panduan Penggunaan OrgHub",
      subtitle: "Cakupan rilis uji SUS: Opsi B (FR-01 s.d. FR-19, FR-21 s.d. FR-24)",
      size: "lg",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-primary", text: "Mengerti", onClick: closeModal })
      ]
    });
  }

  return {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    reasonDialog: reasonDialog,
    badgeStatus: badgeStatus,
    badgePriority: badgePriority,
    badgeDeadline: badgeDeadline,
    badgeCommitment: badgeCommitment,
    badgeReimburseStatus: badgeReimburseStatus,
    avatar: avatar,
    progressBar: progressBar,
    projectBadge: projectBadge,
    toggleDrawer: toggleDrawer,
    renderSidebar: renderSidebar,
    renderTopbar: renderTopbar,
    renderBanners: renderBanners,
    createTagChipBar: createTagChipBar,
    openGuideModal: openGuideModal
  };
})();
