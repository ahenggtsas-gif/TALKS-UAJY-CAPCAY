/* =========================================
   OrgHub Beranda Global Action-First (#page-dashboard)
   ========================================= */
window.DashboardView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  function render() {
    var root = document.getElementById("page-dashboard");
    if (!root) { return; }
    D.clear(root);

    var user = window.AppStore.getCurrentUser();
    if (!user) { return; }
    var st = window.AppStore.getState();
    var today = st.meta.demoToday;
    var isBph = user.orgRole !== "reguler";

    /* Semua tugas milik user lintas proker */
    var myTasks = st.tasks.filter(function (t) { return t.assigneeId === user.id; });
    var myActiveTasks = myTasks.filter(function (t) { return t.status !== "done"; });
    myActiveTasks.sort(function (a, b) {
      return D.daysDiff(today, a.dueDate) - D.daysDiff(today, b.dueDate);
    });
    var myDoneCount = myTasks.filter(function (t) { return t.status === "done"; }).length;
    var myProjects = window.AppStore.getUserProjects(user.id);

    /* Tugas yang bisa di-approve user (review queue) */
    var pendingApprovals = st.tasks.filter(function (t) {
      if (t.status !== "review") { return false; }
      var perm = window.AppPerm.resolve(user, t.projectId, st.memberships);
      var tp = window.AppPerm.forTask(perm, user, t, st.memberships, st.users);
      return tp.canApprove;
    });

    /* Header Greeting */
    root.appendChild(D.el("div", { className: "page-header" }, [
      D.el("div", null, [
        D.el("p", { className: "date-text", text: D.formatDateIndo(today, true) + " • " + st.meta.orgName }),
        D.el("h1", { text: "Selamat datang, " + user.name + "!" }),
        D.el("p", {
          className: "subtitle",
          text: isBph
            ? "Ringkasan tugas pribadi, antrean persetujuan, serta akses cepat Pengawasan 5 Proker."
            : "Fokus kerja hari ini: tenggat terdekat, konfirmasi kesanggupan, dan pengajuan review cepat."
        })
      ]),
      isBph
        ? D.el("button", {
            type: "button",
            className: "btn btn-primary",
            onClick: function () { window.App.navigate("#org-overview"); }
          }, [D.icon("fa-solid fa-building-columns"), "Buka Pengawasan Org"])
        : null
    ]));

    /* 3 Statistik Dinamis (kartu ke-3 adaptif peran: Anggota vs Non-Anggota) */
    var hasReviewerRole = isBph || myProjects.some(function (entry) {
      return entry.membership.roles.some(function (r) {
        return r === "ketua_proker" || r === "koordinator" || r === "sekretaris_proker" || r === "bendahara_proker";
      });
    });
    var myReviewWaiting = myTasks.filter(function (t) { return t.status === "review" || t.status === "revision"; }).length;
    var thirdStatNumber = hasReviewerRole ? pendingApprovals.length : myReviewWaiting;
    var thirdStatLabel = hasReviewerRole ? "Menunggu Review Saya" : "Menunggu Di-review Koor / Revisi";
    var thirdStatSub = hasReviewerRole ? "Siap di-review / minta revisi" : "Status tugas yang Anda kerjakan";
    var thirdStatColor = thirdStatNumber > 0 ? "yellow" : "blue";

    var soonCount = myActiveTasks.filter(function (t) { return D.daysDiff(today, t.dueDate) <= 3; }).length;
    root.appendChild(D.el("div", { className: "stats-grid" }, [
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number green", text: String(myDoneCount) }),
        D.el("div", { className: "stat-label", text: "Tugas Selesai" }),
        D.el("div", { className: "stat-sub", text: myActiveTasks.length + " tugas aktif tersisa" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number purple", text: String(isBph ? st.projects.length : myProjects.length) }),
        D.el("div", { className: "stat-label", text: isBph ? "Proker Terpantau" : "Proker Aktif Saya" }),
        D.el("div", { className: "stat-sub", text: soonCount + " tugas saya ≤ H-3 / terlambat" })
      ]),
      D.el("div", { className: "stat-card" }, [
        D.el("span", { className: "stat-number " + thirdStatColor, text: String(thirdStatNumber) }),
        D.el("div", { className: "stat-label", text: thirdStatLabel }),
        D.el("div", { className: "stat-sub", text: thirdStatSub })
      ])
    ]));

    /* Layout 2 Kolom */
    var leftCol = D.el("div");
    var rightCol = D.el("div");

    /* Antrean Approval Cepat jika user memiliki hak approve */
    if (pendingApprovals.length > 0) {
      var appList = D.el("div", { className: "task-list mb-4" });
      pendingApprovals.forEach(function (t) {
        var proj = window.AppStore.getProject(t.projectId);
        var assignee = window.AppStore.getUser(t.assigneeId);
        appList.appendChild(D.el("div", { className: "task-card" }, [
          D.el("div", {
            className: "task-card-main",
            onClick: function () {
              window.ProjectTasksView.openTaskModal(t.id, function () { window.App.refresh(); });
            }
          }, [
            D.el("div", { className: "task-badges-row" }, [
              UI.projectBadge(proj),
              D.el("span", { className: "badge purple-badge", text: "Menunggu Review" }),
              UI.badgeDeadline(t.dueDate, today, t.status)
            ]),
            D.el("div", { className: "task-title", text: t.code + " — " + t.title }),
            D.el("div", { className: "task-meta" }, [
              D.el("span", { text: "PJ: " + (assignee ? assignee.name : "-") }),
              D.el("span", { text: "Divisi " + t.division })
            ])
          ]),
          D.el("div", { className: "task-card-actions" }, [
            D.el("button", {
              type: "button",
              className: "btn btn-secondary btn-sm",
              text: "Periksa",
              onClick: function () {
                window.ProjectTasksView.openTaskModal(t.id, function () { window.App.refresh(); });
              }
            })
          ])
        ]));
      });
      leftCol.appendChild(D.el("div", { className: "section-header" }, [
        D.el("h2", null, [
          D.icon("fa-solid fa-clipboard-check"),
          "Perlu Persetujuan Anda",
          D.el("span", { className: "badge-count", text: String(pendingApprovals.length) })
        ])
      ]));
      leftCol.appendChild(appList);
    }

    /* To-Do List Personal Lintas Proker */
    leftCol.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [
        D.icon("fa-solid fa-bolt"),
        "Tugas Saya — Urut Deadline Terdekat"
      ]),
      myProjects.length > 0
        ? D.el("button", {
            type: "button",
            className: "link-btn",
            text: "Buka Papan Tugas",
            onClick: function () {
              window.App.navigate("#project/" + myProjects[0].project.id + "/tugas");
            }
          })
        : null
    ]));

    if (myActiveTasks.length === 0) {
      leftCol.appendChild(D.el("div", { className: "empty-state mb-4" }, [
        D.icon("fa-regular fa-circle-check"),
        D.el("p", { text: "Tidak ada tugas aktif yang menunggu Anda saat ini." })
      ]));
    } else {
      var taskListEl = D.el("div", { className: "task-list mb-4" });
      myActiveTasks.forEach(function (t) {
        var proj = window.AppStore.getProject(t.projectId);
        var ms = window.AppStore.getMembership(user.id, t.projectId);
        var perm = window.AppPerm.resolve(user, t.projectId, st.memberships);
        var tp = window.AppPerm.forTask(perm, user, t, st.memberships, st.users);
        var dInfo = D.deadlineInfo(t.dueDate, today, t.status);

        var cardCls = "task-card";
        if (dInfo.isOverdue) { cardCls += " is-overdue"; }
        else if (dInfo.diff <= 1) { cardCls += " is-h1"; }

        var depWarn = null;
        if (t.dependsOnTaskId) {
          var upTask = window.AppStore.getTask(t.dependsOnTaskId);
          if (upTask && upTask.status !== "done") {
            var upInfo = D.deadlineInfo(upTask.dueDate, today, upTask.status);
            depWarn = D.el("span", {
              className: "badge " + (upInfo.isOverdue ? "red-badge" : "amber-badge"),
              title: "Menunggu tugas: " + upTask.title,
              text: "Tunggu " + upTask.code + (upInfo.isOverdue ? " [TERLAMBAT]" : "")
            });
          }
        }

        var actions = [];
        if (t.commitmentStatus === "menunggu" && tp.canCommit) {
          actions.push(D.el("button", {
            type: "button",
            className: "btn btn-success btn-xs",
            text: "Sanggup",
            onClick: function () {
              t.commitmentStatus = "sanggup";
              t.commitmentNote = "";
              window.AppStore.logActivity(t.projectId, "Konfirmasi Sanggup pada tugas " + t.code, t.title);
              UI.toast("Kesanggupan untuk " + t.code + " dicatat.", "success");
              window.App.refresh();
            }
          }));
        }
        if (tp.canStart) {
          actions.push(D.el("button", {
            type: "button",
            className: "btn btn-blue btn-xs",
            text: "Mulai",
            onClick: function () {
              t.status = "in_progress";
              window.AppStore.logActivity(t.projectId, "Mulai mengerjakan tugas " + t.code, t.title);
              UI.toast(t.code + " dipindahkan ke Sedang Dikerjakan.", "info");
              window.App.refresh();
            }
          }));
        }
        if (tp.canSubmitReview) {
          actions.push(D.el("button", {
            type: "button",
            className: "btn btn-primary btn-xs",
            text: "Ajukan Review",
            onClick: function () {
              t.status = "review";
              window.AppStore.logActivity(t.projectId, "Mengajukan review untuk tugas " + t.code, t.title);
              /* Kirim notif ke atasan/koor/sekre/bendahara terkait */
              var targets = st.memberships.filter(function (m) {
                return m.projectId === t.projectId &&
                  m.userId !== user.id &&
                  (m.roles.indexOf("ketua_proker") !== -1 ||
                   (m.roles.indexOf("koordinator") !== -1 && m.division === t.division) ||
                   (m.roles.indexOf("sekretaris_proker") !== -1 && t.division === "Administrasi") ||
                   (m.roles.indexOf("bendahara_proker") !== -1 && t.division === "Keuangan"));
              }).map(function (m) { return m.userId; });
              if (ms && ms.roles.indexOf("ketua_proker") !== -1) {
                var escRole = user.orgRole === "ketua_org" ? "sekretaris_org" : "ketua_org";
                st.users.forEach(function (u) {
                  if (u.orgRole === escRole && u.id !== user.id && targets.indexOf(u.id) === -1) {
                    targets.push(u.id);
                  }
                });
              }
              if (targets.length > 0) {
                window.AppStore.createAlert({
                  level: "project",
                  projectId: t.projectId,
                  targetTab: "tugas",
                  targetTaskId: t.id,
                  targetUserIds: targets,
                  mentionTag: "@" + (proj ? proj.code : "PROKER"),
                  severity: "info",
                  title: "Review Tugas " + t.code,
                  message: user.name + " mengajukan review untuk \"" + t.title + "\"."
                });
              }
              UI.toast(t.code + " berhasil diajukan untuk review!", "success");
              window.App.refresh();
            }
          }));
        }
        actions.push(D.el("button", {
          type: "button",
          className: "btn btn-secondary btn-xs",
          text: "Detail",
          onClick: function () {
            window.ProjectTasksView.openTaskModal(t.id, function () { window.App.refresh(); });
          }
        }));

        taskListEl.appendChild(D.el("div", { className: cardCls }, [
          D.el("div", {
            className: "task-card-main",
            onClick: function () {
              window.ProjectTasksView.openTaskModal(t.id, function () { window.App.refresh(); });
            }
          }, [
            D.el("div", { className: "task-badges-row" }, [
              UI.projectBadge(proj),
              ms ? D.el("span", { className: "badge neutral-badge", text: ms.roles.map(D.roleLabel).join(" & ") }) : null,
              UI.badgeDeadline(t.dueDate, today, t.status),
              UI.badgeStatus(t.status),
              t.priority === "urgent" ? UI.badgePriority(t.priority) : null,
              depWarn
            ]),
            D.el("div", { className: "task-title", text: t.code + " — " + t.title }),
            D.el("div", { className: "task-meta" }, [
              D.el("span", { text: "Tenggat " + D.formatDateShort(t.dueDate) }),
              D.el("span", { text: "Kesanggupan: " + D.commitmentLabel(t.commitmentStatus) })
            ])
          ]),
          D.el("div", { className: "task-card-actions" }, actions)
        ]));
      });
      leftCol.appendChild(taskListEl);
    }

    /* Ringkasan Jadwal 7 Hari ke Depan & Tenggat Tugas Terdekat/Terlambat */
    var upcomingItems = [];
    var accessibleIds = window.AppStore.getAccessibleProjects(user.id).map(function (p) { return p.id; });
    st.events.forEach(function (ev) {
      if (accessibleIds.indexOf(ev.projectId) === -1) { return; }
      var diff = D.daysDiff(today, ev.date);
      if (diff >= 0 && diff <= 7) {
        upcomingItems.push({ kind: "event", date: ev.date, title: ev.title, tag: ev.tag, projectId: ev.projectId, diff: diff });
      }
    });
    myActiveTasks.forEach(function (t) {
      var diff = D.daysDiff(today, t.dueDate);
      if (diff <= 7) {
        upcomingItems.push({ kind: "task", taskId: t.id, date: t.dueDate, title: t.code + " — " + t.title, tag: "deadline", projectId: t.projectId, diff: diff, status: t.status });
      }
    });
    upcomingItems.sort(function (a, b) { return a.diff - b.diff; });

    rightCol.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-regular fa-calendar"), "Jadwal 7 Hari & Tenggat"])
    ]));
    var schedBox = D.el("div", { className: "card mb-4" });
    if (upcomingItems.length === 0) {
      schedBox.appendChild(D.el("p", { className: "text-muted", style: { fontSize: "12.5px" }, text: "Belum ada agenda atau tenggat dalam 7 hari ke depan." }));
    } else {
      var list = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } });
      upcomingItems.slice(0, 6).forEach(function (item) {
        var dm = D.formatDateDayMonth(item.date);
        var proj = window.AppStore.getProject(item.projectId);
        list.appendChild(D.el("div", {
          style: { display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" },
          onClick: function () {
            if (item.kind === "task") {
              window.App.navigate("#project/" + item.projectId + "/tugas", { openTaskId: item.taskId });
            } else {
              window.App.navigate("#project/" + item.projectId + "/kalender");
            }
          }
        }, [
          D.el("div", { className: "date-box" }, [
            D.el("strong", { text: dm.day }),
            D.el("span", { text: dm.mon })
          ]),
          D.el("div", { style: { minWidth: "0", flex: "1" } }, [
            D.el("div", { style: { fontSize: "13px", fontWeight: "600" }, text: item.title }),
            D.el("div", { className: "text-muted", style: { fontSize: "11.5px" }, text: (proj ? proj.shortName : "") + " • [" + item.tag + "]" })
          ]),
          UI.badgeDeadline(item.date, today, item.kind === "task" ? item.status : "in_progress")
        ]));
      });
      schedBox.appendChild(list);
    }
    rightCol.appendChild(schedBox);

    /* Ringkasan Reimburse Saya */
    var myReimb = st.reimbursements.filter(function (r) { return r.requesterId === user.id; });
    rightCol.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-solid fa-receipt"), "Reimburse Saya"]),
      myProjects.length > 0
        ? D.el("button", {
            type: "button",
            className: "link-btn",
            text: "Ajukan / Cek",
            onClick: function () { window.App.navigate("#project/" + myProjects[0].project.id + "/keuangan"); }
          })
        : null
    ]));
    var reimbCard = D.el("div", { className: "card mb-4" });
    if (myReimb.length === 0) {
      reimbCard.appendChild(D.el("p", { className: "text-muted", style: { fontSize: "12.5px" }, text: "Belum ada pengajuan nota atas nama Anda." }));
    } else {
      var rList = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } });
      myReimb.forEach(function (r) {
        var proj = window.AppStore.getProject(r.projectId);
        rList.appendChild(D.el("div", {
          style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", paddingBottom: "8px", borderBottom: "1px solid var(--border-color)", cursor: "pointer" },
          onClick: function () { window.App.navigate("#project/" + r.projectId + "/keuangan"); }
        }, [
          D.el("div", null, [
            D.el("div", { style: { fontSize: "12.5px", fontWeight: "600" }, text: r.title }),
            D.el("div", { className: "text-muted", style: { fontSize: "11.5px" }, text: (proj ? proj.shortName : "") + " • " + D.formatRupiah(r.amount) })
          ]),
          UI.badgeReimburseStatus(r.status)
        ]));
      });
      reimbCard.appendChild(rList);
    }
    rightCol.appendChild(reimbCard);

    /* Recent Mentions (@tag) + Form Mention Cepat 1 Arah (FR-10, Q7) */
    var mentions = window.AppStore.getUserAlerts(user.id).filter(function (a) { return a.level !== "org"; }).slice(0, 5);
    rightCol.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [
        D.el("span", { style: { color: "var(--active-nav-text)", fontWeight: "700" }, text: "@" }),
        "Recent Mentions",
        D.el("span", { className: "badge-count", text: String(mentions.length) })
      ])
    ]));

    var mList = D.el("div", { className: "mention-list mb-3" });
    if (mentions.length === 0) {
      mList.appendChild(D.el("div", { className: "card card-compact text-muted", style: { fontSize: "12.5px" }, text: "Belum ada mention @tag untuk peran Anda." }));
    } else {
      mentions.forEach(function (m) {
        var author = window.AppStore.getUser(m.authorId);
        var proj = m.projectId ? window.AppStore.getProject(m.projectId) : null;
        var isUnread = m.readBy.indexOf(user.id) === -1;
        var destLabel = window.App.getAlertDestinationLabel(m, user);
        var cardCls = "mention-card is-clickable";
        if (m.severity === "urgent") { cardCls += " urgent"; }
        if (isUnread) { cardCls += " unread"; }

        mList.appendChild(D.el("div", {
          className: cardCls,
          role: "button",
          tabindex: "0",
          title: destLabel,
          onClick: function () { window.App.openAlertTarget(m); },
          onKeydown: function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              window.App.openAlertTarget(m);
            }
          }
        }, [
          UI.avatar(author, "sm"),
          D.el("div", { style: { minWidth: "0", flex: "1" } }, [
            D.el("div", { className: "mention-author" }, [
              D.el("span", { text: author ? author.name : "Pengurus" }),
              m.mentionTag ? D.el("span", { className: "badge purple-badge", text: m.mentionTag }) : null,
              m.severity === "urgent" ? D.el("span", { className: "badge red-badge", text: "[URGENT]" }) : null,
              isUnread ? D.el("span", { className: "badge blue-badge", text: "Baru" }) : null
            ]),
            proj
              ? D.el("div", { className: "mention-context", text: "di " + proj.shortName + " • " + m.title })
              : D.el("div", { className: "mention-context", text: m.title }),
            D.el("div", { className: "mention-quote", text: m.message }),
            D.el("div", { className: "mention-footer" }, [
              D.el("span", { className: "mention-time", text: D.formatDateTimeShort(m.createdAt) }),
              D.el("span", { className: "mention-cta", text: destLabel + " →" })
            ])
          ])
        ]));
      });
    }
    rightCol.appendChild(mList);

    /* Form Kirim Mention Cepat 1 Arah (scoped ke proker yang dapat diakses user) */
    var availableTags = window.AppStore.getAvailableTags(null, user.id);
    var tagSelect = D.el("select", { id: "quick-mention-tag", className: "form-control" }, availableTags.map(function (t) {
      return D.el("option", { value: t.tag, text: t.tag + " — " + t.label });
    }));
    var msgInput = D.el("textarea", {
      id: "quick-mention-msg",
      className: "form-control",
      rows: "2",
      placeholder: "Tulis pesan pengingat satu arah (bukan chat real-time)..."
    });
    var mentionForm = D.el("form", {
      className: "card card-compact",
      onSubmit: function (e) {
        e.preventDefault();
        var tagVal = tagSelect.value;
        var text = msgInput.value.trim();
        if (!text) {
          UI.toast("Isi pesan mention terlebih dahulu.", "warning");
          return;
        }
        var tagMeta = window.AppStore.resolveTagMeta(tagVal, null, user.id);
        if (!tagMeta || tagMeta.targetUserIds.length === 0) {
          UI.toast("Tag penerima tidak ditemukan.", "warning");
          return;
        }
        var linkedProjectId = tagMeta.projectId || null;
        var linkedTab = linkedProjectId ? "diskusi" : null;

        /* Bila tag terikat ke proker tertentu, catat juga di Diskusi proker agar terlihat saat diklik */
        if (linkedProjectId) {
          st.discussions.unshift({
            id: window.AppStore.uid("disc"),
            projectId: linkedProjectId,
            authorId: user.id,
            text: tagVal + " " + text,
            tags: [tagVal],
            isUrgent: false,
            createdAt: window.AppStore.nowIso()
          });
        }

        window.AppStore.createAlert({
          level: "project",
          projectId: linkedProjectId,
          targetTab: linkedTab,
          targetTaskId: null,
          targetUserIds: tagMeta.targetUserIds,
          mentionTag: tagVal,
          severity: "info",
          title: "Mention Cepat dari " + user.name.split(" ")[0],
          message: text
        });
        window.AppStore.logActivity(linkedProjectId, "Mengirim mention cepat ke " + tagVal, text.slice(0, 40));
        UI.toast("Notifikasi @tag dikirim khusus ke " + tagMeta.targetUserIds.length + " penerima (" + tagVal + ").", "success");
        msgInput.value = "";
        window.App.refresh();
      }
    }, [
      D.el("div", { className: "card-title mb-2", text: "Kirim Mention Cepat (@tag 1 Arah)" }),
      D.el("div", { className: "form-group" }, [
        D.el("label", { htmlFor: "quick-mention-tag", text: "Target Peran / Orang" }),
        tagSelect
      ]),
      D.el("div", { className: "form-group" }, [
        D.el("label", { htmlFor: "quick-mention-msg", text: "Pesan Singkat" }),
        msgInput
      ]),
      D.el("button", { type: "submit", className: "btn btn-secondary btn-sm" }, [
        D.icon("fa-solid fa-paper-plane"),
        "Kirim Notifikasi @tag"
      ])
    ]);
    rightCol.appendChild(mentionForm);

    root.appendChild(D.el("div", { className: "two-col-grid" }, [leftCol, rightCol]));
  }

  return { render: render };
})();