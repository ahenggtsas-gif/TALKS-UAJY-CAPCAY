/* =========================================
   OrgHub Project Workspace Shell (#project/{id}/{tab})
   ========================================= */
window.ProjectView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  var TABS = [
    { key: "ringkasan", label: "Ringkasan", icon: "fa-solid fa-chart-pie" },
    { key: "tugas", label: "Tugas", icon: "fa-solid fa-list-check" },
    { key: "kalender", label: "Kalender", icon: "fa-regular fa-calendar" },
    { key: "vault", label: "File Vault", icon: "fa-regular fa-folder-open" },
    { key: "keuangan", label: "Keuangan", icon: "fa-solid fa-receipt" },
    { key: "diskusi", label: "Diskusi & Notulensi", icon: "fa-regular fa-comments" }
  ];

  function renderRingkasan(container, project, perm, user, rerender) {
    var st = window.AppStore.getState();
    var today = st.meta.demoToday;
    var stats = window.AppStore.getProjectStats(project.id);
    var members = window.AppStore.getProjectMembers(project.id);

    /* Statistik Ringkas Proker */
    container.appendChild(D.el("div", { className: "stats-grid-4" }, [
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number green", text: stats.pct + "%" }),
        D.el("div", { className: "stat-label", text: "Progres Selesai" }),
        D.el("div", { className: "stat-sub", text: stats.done + " dari " + stats.total + " tugas" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number blue", text: String(stats.inProgress) }),
        D.el("div", { className: "stat-label", text: "Sedang Dikerjakan" }),
        D.el("div", { className: "stat-sub", text: stats.review + " menunggu review" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number " + (stats.overdue + stats.h1 > 0 ? "red" : "green"), text: String(stats.overdue + stats.h1) }),
        D.el("div", { className: "stat-label", text: "Terlambat / H-1" }),
        D.el("div", { className: "stat-sub", text: stats.overdue + " terlambat, " + stats.h1 + " H-1" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number purple", text: String(D.daysDiff(today, project.eventDate)) + "h" }),
        D.el("div", { className: "stat-label", text: "Menuju Hari-H" }),
        D.el("div", { className: "stat-sub", text: D.formatDateShort(project.eventDate) })
      ])
    ]));

    var leftCol = D.el("div");
    var rightCol = D.el("div");

    /* Info Proker */
    leftCol.appendChild(D.el("div", { className: "card mb-4" }, [
      D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "8px", flexWrap: "wrap" } }, [
        D.el("h2", { className: "card-title", style: { marginBottom: "0" }, text: "Tentang Program Kerja" }),
        D.el("span", { className: "badge neutral-badge", text: "Hari-H: " + D.formatDateShort(project.eventDate) })
      ]),
      D.el("p", { className: "text-secondary mb-3", style: { fontSize: "13px" }, text: project.description }),
      D.el("button", {
        type: "button", className: "link-btn", text: "Lihat Jadwal & Timeline di Tab Kalender →",
        onClick: function () { window.App.navigate("#project/" + project.id + "/kalender"); }
      })
    ]));

    /* Progres Lintas Divisi (FR-13 — Disembunyikan dari Anggota-only sesuai RBAC!) */
    if (perm.canViewCrossDivProgress) {
      var divBox = D.el("div", { className: "card mb-4" }, [
        D.el("h2", { className: "card-title mb-3", text: "Progres Lintas Divisi (Snapshot)" })
      ]);
      var pTasks = st.tasks.filter(function (t) { return t.projectId === project.id; });
      var pDocs = st.documents.filter(function (d) { return d.projectId === project.id && !d.isArchived; });
      project.divisions.forEach(function (dv) {
        var dt = pTasks.filter(function (t) { return t.division === dv; });
        if (dt.length === 0) { return; }
        var dd = dt.filter(function (t) { return t.status === "done"; }).length;
        var ip = dt.filter(function (t) { return t.status === "in_progress"; }).length;
        var risk = dt.filter(function (t) {
          return t.status !== "done" && D.daysDiff(today, t.dueDate) <= 1;
        }).length;
        var pct = Math.round((dd / dt.length) * 100);
        var mainDoc = null;
        for (var di = 0; di < pDocs.length; di += 1) {
          if (pDocs[di].division === dv) { mainDoc = pDocs[di]; break; }
        }
        divBox.appendChild(D.el("div", { style: { marginBottom: "14px", paddingBottom: "10px", borderBottom: "1px solid var(--border-color)" } }, [
          D.el("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "12.5px", gap: "8px", flexWrap: "wrap" } }, [
            D.el("strong", { text: "Divisi " + dv }),
            D.el("span", { className: "text-secondary", text: dd + "/" + dt.length + " selesai (" + pct + "%)" })
          ]),
          UI.progressBar(pct, project.dotColor),
          D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "7px", alignItems: "center", fontSize: "11.5px" } }, [
            D.el("span", { className: "badge blue-badge", text: ip + " berjalan" }),
            risk > 0
              ? D.el("span", { className: "badge red-badge", text: risk + " terlambat/H-1" })
              : D.el("span", { className: "badge green-badge", text: "Terkendali" }),
            mainDoc
              ? D.el("a", {
                  href: D.safeUrl(mainDoc.driveUrl),
                  target: "_blank",
                  rel: "noopener noreferrer",
                  style: { color: "var(--active-nav-text)", fontWeight: "600", marginLeft: "auto" }
                }, [D.icon("fa-solid fa-link"), " " + mainDoc.title])
              : null
          ])
        ]));
      });
      leftCol.appendChild(divBox);
    }

    /* Daftar Tim Panitia Proker */
    var teamCard = D.el("div", { className: "card mb-4" }, [
      D.el("h2", { className: "card-title mb-3", text: "Susunan Tim (" + members.length + " pengurus)" })
    ]);
    var mWrap = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } });
    members.forEach(function (m) {
      var activeLoad = window.AppStore.getActiveTaskCount(m.user.id, project.id);
      mWrap.appendChild(D.el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" } }, [
        D.el("div", { style: { display: "flex", alignItems: "center", gap: "10px", minWidth: "0" } }, [
          UI.avatar(m.user, "sm"),
          D.el("div", { style: { minWidth: "0" } }, [
            D.el("div", { style: { fontSize: "13px", fontWeight: "600" }, text: m.user.name }),
            D.el("div", { className: "text-muted", style: { fontSize: "11.5px" }, text: m.membership.roles.map(D.roleLabel).join(" & ") + " • " + m.membership.division })
          ])
        ]),
        D.el("span", { className: "badge neutral-badge", text: activeLoad + " aktif" })
      ]));
    });
    teamCard.appendChild(mWrap);
    rightCol.appendChild(teamCard);

    /* FR-21: Activity Log Accordion (hanya untuk peran manajerial & BPH Inti) */
    if (perm.canViewActivityLog) {
      var logs = st.activityLogs.filter(function (l) { return l.projectId === project.id; }).slice(0, 15);
      var isOpen = false;
      var bodyEl = D.el("div", { className: "accordion-body is-hidden" });
      var chevIcon = D.icon("fa-solid fa-chevron-down");

      if (logs.length === 0) {
        bodyEl.appendChild(D.el("p", { className: "text-muted mt-3", style: { fontSize: "12.5px" }, text: "Belum ada aktivitas tercatat." }));
      } else {
        logs.forEach(function (lg) {
          var ac = window.AppStore.getUser(lg.actorId);
          bodyEl.appendChild(D.el("div", { style: { padding: "9px 0", borderBottom: "1px solid var(--border-color)", fontSize: "12px" } }, [
            D.el("div", null, [
              D.el("strong", { text: ac ? ac.name : "Sistem" }),
              D.el("span", { className: "text-secondary", text: " — " + lg.action + " " }),
              D.el("span", { className: "badge neutral-badge", text: lg.targetLabel })
            ]),
            D.el("div", { className: "text-muted", style: { fontSize: "11px", marginTop: "2px" }, text: D.formatDateTimeShort(lg.timestamp) })
          ]));
        });
      }

      rightCol.appendChild(D.el("div", { className: "accordion" }, [
        D.el("button", {
          type: "button",
          className: "accordion-trigger",
          onClick: function () {
            isOpen = !isOpen;
            bodyEl.classList.toggle("is-hidden", !isOpen);
            chevIcon.className = isOpen ? "fa-solid fa-chevron-up" : "fa-solid fa-chevron-down";
          }
        }, [
          D.el("span", null, [D.icon("fa-solid fa-clock-rotate-left"), " Riwayat Aktivitas / Audit Log (" + logs.length + ")"]),
          chevIcon
        ]),
        bodyEl
      ]));
    }

    container.appendChild(D.el("div", { className: "two-col-grid" }, [leftCol, rightCol]));
  }

  function render(projectId, tabKey) {
    var root = document.getElementById("page-project");
    if (!root) { return; }
    D.clear(root);

    var user = window.AppStore.getCurrentUser();
    var st = window.AppStore.getState();
    var project = window.AppStore.getProject(projectId);
    if (!user || !project) { return; }

    var perm = window.AppPerm.resolve(user, project.id, st.memberships);
    var activeTab = tabKey || "ringkasan";
    if (!TABS.some(function (t) { return t.key === activeTab; })) {
      activeTab = "ringkasan";
    }

    var roleBadges = [];
    if (perm.isMember) {
      perm.projectRoles.forEach(function (r) {
        roleBadges.push(D.el("span", { className: "badge purple-badge", text: D.roleLabel(r) + " • " + perm.division }));
      });
    } else if (perm.showOversightBanner) {
      roleBadges.push(D.el("span", { className: "badge blue-badge", text: "Mode Pantau (" + D.roleLabel(user.orgRole) + ")" }));
    }

    root.appendChild(D.el("div", { className: "page-header" }, [
      D.el("div", null, [
        D.el("p", { className: "date-text", text: "RUANG KERJA PROKER • KODE " + project.code + " • PERIODE " + project.period }),
        D.el("h1", null, [
          D.el("span", { className: "dot-inline", style: { backgroundColor: project.dotColor === "purple" ? "#8b5cf6" : (project.dotColor === "blue" ? "#0ea5e9" : (project.dotColor === "green" ? "#10b981" : (project.dotColor === "amber" ? "#f59e0b" : "#ec4899"))) } }),
          D.el("span", { text: project.name })
        ]),
        D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "6px" } }, roleBadges)
      ]),
      D.el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
        perm.canCreateTask && activeTab !== "tugas"
          ? D.el("button", {
              type: "button", className: "btn btn-primary btn-sm",
              onClick: function () {
                window.ProjectTasksView.openCreateTaskModal(project, null, function () {
                  window.App.refresh();
                });
              }
            }, [D.icon("fa-solid fa-plus"), "Buat Tugas"])
          : null,
        D.el("button", {
          type: "button", className: "btn btn-secondary btn-sm",
          onClick: function () { UI.openGuideModal(); }
        }, [D.icon("fa-regular fa-circle-question"), "Panduan"])
      ])
    ]));

    /* Sub-tabs Navigation */
    root.appendChild(D.el("nav", { className: "project-tabs", "aria-label": "Tab Proker" }, TABS.map(function (tb) {
      return D.el("button", {
        type: "button",
        className: "project-tab-btn" + (activeTab === tb.key ? " active" : ""),
        onClick: function () {
          window.App.navigate("#project/" + project.id + "/" + tb.key);
        }
      }, [D.icon(tb.icon), D.el("span", { text: tb.label })]);
    })));

    var tabBody = D.el("div", { className: "project-tab-body" });
    root.appendChild(tabBody);

    function rerender() {
      window.App.refresh();
    }

    if (activeTab === "ringkasan") {
      renderRingkasan(tabBody, project, perm, user, rerender);
    } else if (activeTab === "tugas") {
      window.ProjectTasksView.render(tabBody, project, perm, user, rerender);
    } else if (activeTab === "kalender") {
      window.ProjectCalendarView.render(tabBody, project, perm, user, rerender);
    } else if (activeTab === "vault") {
      window.ProjectVaultView.render(tabBody, project, perm, user, rerender);
    } else if (activeTab === "keuangan") {
      window.ProjectFinanceView.render(tabBody, project, perm, user, rerender);
    } else if (activeTab === "diskusi") {
      window.ProjectDiscussionView.render(tabBody, project, perm, user, rerender);
    }
  }

  return { render: render };
})();
