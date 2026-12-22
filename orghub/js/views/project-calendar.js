/* =========================================
   OrgHub Project Calendar & Backup Plan View (FR-09, FR-18, Q7)
   Integrasi bersih kode teman ke AppStore & meta.demoToday
   ========================================= */
window.ProjectCalendarView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  var calMode = "grid"; /* "grid" | "timeline" */
  var viewYear = 2026;
  var viewMonth = 11; /* Desember (0-indexed) */
  var selectedDateKey = "2026-12-22";

  function render(container, project, perm, user, rerender) {
    var st = window.AppStore.getState();
    var today = st.meta.demoToday;
    var calPerm = window.AppPerm.forCalendar(perm);

    /* Pastikan default selected sesuai demoToday bila di luar konteks */
    if (!selectedDateKey) { selectedDateKey = today; }

    /* Panel Plan Utama vs. Backup Plan (FR-18) */
    var isBackupActive = project.activePlan === "backup";
    var planWrap = D.el("div", { className: "card mb-4" }, [
      D.el("div", { className: "section-header", style: { marginBottom: "10px" } }, [
        D.el("h2", null, [
          D.icon("fa-solid fa-code-branch"),
          "Rencana Pelaksanaan: Plan Utama vs. Backup Plan",
          D.el("span", {
            className: "badge " + (isBackupActive ? "amber-badge" : "green-badge"),
            text: isBackupActive ? "BACKUP PLAN AKTIF" : "PLAN UTAMA AKTIF"
          })
        ]),
        calPerm.canTogglePlan
          ? D.el("button", {
              type: "button",
              className: "btn " + (isBackupActive ? "btn-success" : "btn-warn") + " btn-sm",
              text: isBackupActive ? "Kembalikan ke Plan Utama" : "Aktifkan Backup Plan",
              onClick: function () {
                UI.confirmDialog({
                  title: isBackupActive ? "Kembalikan ke Plan Utama?" : "Aktifkan Backup Plan?",
                  message: isBackupActive
                    ? "Status pelaksanaan " + project.shortName + " akan kembali ke Plan Utama."
                    : "Seluruh panitia " + project.shortName + " akan menerima pemberitahuan bahwa Backup Plan diaktifkan.",
                  confirmLabel: isBackupActive ? "Ya, Plan Utama" : "Ya, Aktifkan Backup",
                  onConfirm: function () {
                    project.activePlan = isBackupActive ? "main" : "backup";
                    window.AppStore.logActivity(
                      project.id,
                      project.activePlan === "backup" ? "Mengaktifkan Backup Plan" : "Mengembalikan ke Plan Utama",
                      project.shortName
                    );
                    var memberIds = window.AppStore.getProjectMembers(project.id).map(function (m) { return m.user.id; });
                    if (memberIds.length > 0) {
                      window.AppStore.createAlert({
                        level: "project",
                        projectId: project.id,
                        targetUserIds: memberIds,
                        mentionTag: "@" + project.code + "-Semua",
                        severity: project.activePlan === "backup" ? "urgent" : "info",
                        title: project.activePlan === "backup" ? "BACKUP PLAN DIAKTIFKAN" : "Kembali ke Plan Utama",
                        message: project.activePlan === "backup" ? project.backupPlan : project.mainPlan
                      });
                    }
                    UI.toast(
                      project.activePlan === "backup"
                        ? "Backup Plan diaktifkan & notifikasi dikirim ke tim!"
                        : "Berhasil dikembalikan ke Plan Utama.",
                      project.activePlan === "backup" ? "warning" : "success"
                    );
                    rerender();
                  }
                });
              }
            })
          : null
      ]),
      D.el("div", { className: "two-col-even" }, [
        D.el("div", { className: "plan-card" + (!isBackupActive ? " active-plan" : "") }, [
          D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" } }, [
            D.el("strong", { text: "Plan Utama" }),
            !isBackupActive ? D.el("span", { className: "badge green-badge", text: "Sedang Digunakan" }) : null
          ]),
          D.el("p", { className: "text-secondary", style: { fontSize: "12.5px" }, text: project.mainPlan || "-" })
        ]),
        D.el("div", { className: "plan-card" + (isBackupActive ? " active-backup" : "") }, [
          D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" } }, [
            D.el("strong", { text: "Backup Plan (Kontinjensi)" }),
            isBackupActive ? D.el("span", { className: "badge amber-badge", text: "Sedang Digunakan" }) : null
          ]),
          D.el("p", { className: "text-secondary", style: { fontSize: "12.5px" }, text: project.backupPlan || "-" })
        ])
      ])
    ]);
    container.appendChild(planWrap);

    /* Kumpulkan seluruh item tanggal: event manual + tenggat tugas + hari-H proker */
    var dateItemsMap = {};
    function pushItem(key, obj) {
      if (!dateItemsMap[key]) { dateItemsMap[key] = []; }
      dateItemsMap[key].push(obj);
    }
    st.events.filter(function (ev) { return ev.projectId === project.id; }).forEach(function (ev) {
      pushItem(ev.date, { type: "event", id: ev.id, title: ev.title, tag: ev.tag, raw: ev });
    });
    st.tasks.filter(function (t) { return t.projectId === project.id && t.status !== "done"; }).forEach(function (t) {
      pushItem(t.dueDate, { type: "task", id: t.id, title: t.code + " — " + t.title, tag: "deadline", raw: t });
    });
    if (project.eventDate) {
      pushItem(project.eventDate, { type: "milestone", title: "HARI-H: " + project.name, tag: "event" });
    }

    /* Toolbar Mode Kalender */
    container.appendChild(D.el("div", { className: "toolbar" }, [
      D.el("div", { className: "toolbar-group" }, [
        D.el("div", { className: "segmented" }, [
          D.el("button", {
            type: "button",
            className: "segmented-btn" + (calMode === "grid" ? " active" : ""),
            text: "Kalender Bulanan",
            onClick: function () { calMode = "grid"; rerender(); }
          }),
          D.el("button", {
            type: "button",
            className: "segmented-btn" + (calMode === "timeline" ? " active" : ""),
            text: "Timeline Tenggat",
            onClick: function () { calMode = "timeline"; rerender(); }
          })
        ]),
        D.el("span", { className: "text-muted", style: { fontSize: "12px" }, text: "Acuan demo: " + D.formatDateShort(today) })
      ]),
      calMode === "grid"
        ? D.el("div", { className: "toolbar-group" }, [
            D.el("button", {
              type: "button", className: "btn btn-secondary btn-sm",
              onClick: function () {
                viewMonth -= 1;
                if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
                rerender();
              }
            }, [D.icon("fa-solid fa-chevron-left"), "Sebelumnya"]),
            D.el("strong", { style: { minWidth: "130px", textAlign: "center" }, text: D.getMonthName(viewMonth) + " " + viewYear }),
            D.el("button", {
              type: "button", className: "btn btn-secondary btn-sm",
              text: "Hari Ini",
              onClick: function () {
                var td = D.parseDate(today);
                viewYear = td.getUTCFullYear();
                viewMonth = td.getUTCMonth();
                selectedDateKey = today;
                rerender();
              }
            }),
            D.el("button", {
              type: "button", className: "btn btn-secondary btn-sm",
              onClick: function () {
                viewMonth += 1;
                if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
                rerender();
              }
            }, ["Berikutnya", D.icon("fa-solid fa-chevron-right")])
          ])
        : null
    ]));

    if (calMode === "timeline") {
      var keys = Object.keys(dateItemsMap).sort();
      if (keys.length === 0) {
        container.appendChild(D.el("div", { className: "empty-state" }, [
          D.icon("fa-regular fa-calendar"),
          D.el("p", { text: "Belum ada jadwal atau tenggat tercatat." })
        ]));
        return;
      }
      var tlList = D.el("div", { className: "task-list" });
      keys.forEach(function (k) {
        var dm = D.formatDateDayMonth(k);
        var diff = D.daysDiff(today, k);
        dateItemsMap[k].forEach(function (item) {
          tlList.appendChild(D.el("div", {
            className: "task-card" + (diff < 0 ? " is-overdue" : (diff <= 1 ? " is-h1" : ""))
          }, [
            D.el("div", { style: { display: "flex", gap: "12px", alignItems: "center", flex: "1" } }, [
              D.el("div", { className: "date-box" }, [
                D.el("strong", { text: dm.day }),
                D.el("span", { text: dm.mon })
              ]),
              D.el("div", null, [
                D.el("div", { className: "task-badges-row" }, [
                  D.el("span", { className: "badge " + (item.tag === "deadline" ? "red-badge" : (item.tag === "keuangan" ? "green-badge" : (item.tag === "rapat" ? "blue-badge" : "purple-badge"))), text: "[" + item.tag + "]" }),
                  D.el("span", { className: "badge neutral-badge", text: diff < 0 ? "TERLAMBAT " + Math.abs(diff) + "h" : (diff === 0 ? "HARI INI" : "H-" + diff) })
                ]),
                D.el("div", { className: "task-title", text: item.title }),
                D.el("div", { className: "task-meta", text: D.formatDateIndo(k, true) })
              ])
            ]),
            item.type === "task"
              ? D.el("button", {
                  type: "button", className: "btn btn-secondary btn-xs", text: "Buka Tugas",
                  onClick: function () { window.ProjectTasksView.openTaskModal(item.id, rerender); }
                })
              : null
          ]));
        });
      });
      container.appendChild(tlList);
      return;
    }

    /* Mode Grid Bulanan */
    var gridWrap = D.el("div", { className: "calendar-grid-wrap" }, [
      D.el("div", { className: "calendar-weekdays" }, ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(function (wd) {
        return D.el("div", { text: wd });
      }))
    ]);

    var daysEl = D.el("div", { className: "calendar-days" });
    var firstDay = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    var daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    for (var pad = 0; pad < firstDay; pad += 1) {
      daysEl.appendChild(D.el("div", { className: "cal-day is-muted" }));
    }

    for (var day = 1; day <= daysInMonth; day += 1) {
      (function (dNum) {
        var key = viewYear + "-" + D.pad2(viewMonth + 1) + "-" + D.pad2(dNum);
        var items = dateItemsMap[key] || [];
        var cls = "cal-day";
        if (key === today) { cls += " is-today"; }
        if (key === selectedDateKey) { cls += " is-selected"; }

        var dots = items.length > 0
          ? D.el("div", { className: "cal-dots" }, items.slice(0, 5).map(function (it) {
              return D.el("span", { className: "cal-dot " + it.tag, title: it.title });
            }))
          : null;

        daysEl.appendChild(D.el("button", {
          type: "button",
          className: cls,
          onClick: function () {
            selectedDateKey = key;
            rerender();
          }
        }, [
          D.el("span", { style: { fontWeight: key === today ? "700" : "500" }, text: String(dNum) }),
          dots
        ]));
      })(day);
    }
    gridWrap.appendChild(daysEl);

    /* Panel Kanan: Agenda Tanggal Terpilih + Form Tambah Agenda */
    var chosenItems = dateItemsMap[selectedDateKey] || [];
    var agendaList = D.el("div", { className: "calendar-event-list" });
    if (chosenItems.length === 0) {
      agendaList.appendChild(D.el("div", { className: "calendar-event-item text-muted", text: "Belum ada agenda atau tenggat pada tanggal ini." }));
    } else {
      chosenItems.forEach(function (it) {
        agendaList.appendChild(D.el("div", {
          className: "calendar-event-item " + it.tag,
          style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }
        }, [
          D.el("div", null, [
            D.el("div", { style: { fontSize: "10.5px", fontWeight: "700", textTransform: "uppercase", color: "var(--text-muted)" }, text: it.tag }),
            D.el("div", { text: it.title })
          ]),
          it.type === "task"
            ? D.el("button", {
                type: "button", className: "btn btn-secondary btn-xs", text: "Buka",
                onClick: function () { window.ProjectTasksView.openTaskModal(it.id, rerender); }
              })
            : null
        ]));
      });
    }

    var sideChildren = [
      D.el("h3", { className: "card-title", text: "Agenda " + D.formatDateShort(selectedDateKey) }),
      agendaList
    ];

    if (calPerm.canAddEvent) {
      var evTitle = D.el("input", { type: "text", id: "cal-ev-title", className: "form-control", placeholder: "Contoh: Gladi bersih teknis" });
      var evTag = D.el("select", { id: "cal-ev-tag", className: "form-control" }, calPerm.allowedTags.map(function (tg) {
        return D.el("option", { value: tg, text: tg.charAt(0).toUpperCase() + tg.slice(1) });
      }));
      sideChildren.push(D.el("form", {
        style: { borderTop: "1px solid var(--border-color)", paddingTop: "12px" },
        onSubmit: function (e) {
          e.preventDefault();
          var title = evTitle.value.trim();
          if (!title) {
            UI.toast("Judul agenda wajib diisi.", "warning");
            return;
          }
          st.events.push({
            id: window.AppStore.uid("ev"),
            projectId: project.id,
            date: selectedDateKey,
            title: title,
            tag: evTag.value,
            createdBy: user.id
          });
          window.AppStore.logActivity(project.id, "Menambah agenda [" + evTag.value + "] " + selectedDateKey, title);
          UI.toast("Agenda berhasil ditambahkan ke " + D.formatDateShort(selectedDateKey) + ".", "success");
          rerender();
        }
      }, [
        D.el("div", { className: "card-title mb-2", text: "Tambah Agenda Baru" }),
        D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "cal-ev-title", text: "Judul Agenda" }), evTitle]),
        D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "cal-ev-tag", text: "Kategori" }), evTag]),
        D.el("button", { type: "submit", className: "btn btn-primary btn-sm", text: "Simpan Agenda" })
      ]));
    } else {
      sideChildren.push(D.el("div", { className: "callout warn" }, [
        D.icon("fa-solid fa-lock"),
        D.el("span", { text: "Hanya Lihat: penambahan agenda dibuka bagi Ketua/Sekretaris/Koordinator/Bendahara Proker." })
      ]));
    }

    container.appendChild(D.el("div", { className: "calendar-layout" }, [
      gridWrap,
      D.el("div", { className: "calendar-sidebar" }, sideChildren)
    ]));
  }

  return { render: render };
})();
