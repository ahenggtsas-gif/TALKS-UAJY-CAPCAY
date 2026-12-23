/* =========================================
   OrgHub Project Tasks View (Daftar + Kanban 5 Kolom + Modal 2 Lapis)
   FR-04, FR-05, FR-06, FR-07, FR-08, FR-16, FR-17, FR-19, FR-23, FR-24
   ========================================= */
window.ProjectTasksView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  var viewMode = "list"; /* "list" | "kanban" */
  var anggotaScope = "mine"; /* "mine" | "all" (Opsi C) */
  var filterDiv = "";
  var filterStatus = "";
  var searchQuery = "";
  var dragTaskId = null;

  var COLUMNS = [
    { key: "todo", label: "Belum Dikerjakan" },
    { key: "in_progress", label: "Sedang Dikerjakan" },
    { key: "review", label: "Menunggu Review" },
    { key: "revision", label: "Revisi" },
    { key: "done", label: "Selesai" }
  ];

  function executeStatusAction(task, action, user, reasonText, onDone) {
    var st = window.AppStore.getState();
    var proj = window.AppStore.getProject(task.projectId);
    if (action === "start") {
      task.status = "in_progress";
      window.AppStore.logActivity(task.projectId, "Memulai tugas " + task.code, task.title);
      UI.toast(task.code + " dipindahkan ke Sedang Dikerjakan.", "info");
    } else if (action === "submit_review") {
      task.status = "review";
      window.AppStore.logActivity(task.projectId, "Mengajukan review tugas " + task.code, task.title);
      var targets = st.memberships.filter(function (m) {
        return m.projectId === task.projectId &&
          m.userId !== user.id &&
          (m.roles.indexOf("ketua_proker") !== -1 ||
           (m.roles.indexOf("koordinator") !== -1 && m.division === task.division) ||
           (m.roles.indexOf("sekretaris_proker") !== -1 && task.division === "Administrasi") ||
           (m.roles.indexOf("bendahara_proker") !== -1 && task.division === "Keuangan"));
      }).map(function (m) { return m.userId; });
      var assigneeMs = window.AppStore.getMembership(task.assigneeId, task.projectId);
      if (assigneeMs && assigneeMs.roles.indexOf("ketua_proker") !== -1) {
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
          projectId: task.projectId,
          targetTab: "tugas",
          targetTaskId: task.id,
          targetUserIds: targets,
          mentionTag: "@" + (proj ? proj.code : "PROKER"),
          severity: "info",
          title: "Review Tugas " + task.code,
          message: user.name + " mengajukan review untuk \"" + task.title + "\"."
        });
      }
      UI.toast(task.code + " diajukan untuk review.", "success");
    } else if (action === "approve") {
      task.status = "done";
      st.approvals.unshift({
        id: window.AppStore.uid("ap"),
        taskId: task.id,
        reviewerId: user.id,
        decision: "done",
        note: "Disetujui.",
        timestamp: window.AppStore.nowIso()
      });
      window.AppStore.logActivity(task.projectId, "Menyetujui tugas " + task.code + " (Selesai)", task.title);
      if (task.assigneeId !== user.id) {
        window.AppStore.createAlert({
          level: "project",
          projectId: task.projectId,
          targetTab: "tugas",
          targetTaskId: task.id,
          targetUserIds: [task.assigneeId],
          mentionTag: "@" + ((window.AppStore.getUser(task.assigneeId) || { name: "PJ" }).name.split(" ")[0]),
          severity: "info",
          title: "Tugas " + task.code + " Disetujui",
          message: user.name + " menyetujui \"" + task.title + "\" sebagai Selesai."
        });
      }
      UI.toast(task.code + " disetujui sebagai Selesai!", "success");
    } else if (action === "request_revision") {
      task.status = "revision";
      var note = reasonText || "Perlu perbaikan.";
      task.comments.push({
        id: window.AppStore.uid("cm"),
        authorId: user.id,
        text: "[REVISI] " + note,
        createdAt: window.AppStore.nowIso()
      });
      st.approvals.unshift({
        id: window.AppStore.uid("ap"),
        taskId: task.id,
        reviewerId: user.id,
        decision: "revision",
        note: note,
        timestamp: window.AppStore.nowIso()
      });
      window.AppStore.logActivity(task.projectId, "Meminta revisi tugas " + task.code, note);
      window.AppStore.createAlert({
        level: "project",
        projectId: task.projectId,
        targetTab: "tugas",
        targetTaskId: task.id,
        targetUserIds: [task.assigneeId],
        mentionTag: "@" + ((window.AppStore.getUser(task.assigneeId) || { name: "PJ" }).name.split(" ")[0]),
        severity: "urgent",
        title: "Revisi Diminta: " + task.code,
        message: note
      });
      UI.toast(task.code + " dikembalikan ke status Revisi.", "warning");
    } else if (action === "set_todo") {
      task.status = "todo";
      window.AppStore.logActivity(task.projectId, "Mengembalikan tugas " + task.code + " ke Belum Dikerjakan", task.title);
      UI.toast(task.code + " dikembalikan ke Belum Dikerjakan.", "info");
    }
    window.AppStore.save();
    if (typeof onDone === "function") { onDone(); }
  }

  /* Modal Buat Tugas Baru (+ sub-tugas, FR-23 duplikat, FR-24 beban PJ, FR-19 dependency) */
  function openCreateTaskModal(project, prefill, onCreated) {
    var user = window.AppStore.getCurrentUser();
    var st = window.AppStore.getState();
    var perm = window.AppPerm.resolve(user, project.id, st.memberships);
    var creatableDivs = window.AppPerm.getCreatableDivisions(perm, project);
    if (creatableDivs.length === 0) {
      UI.toast("Peran Anda di proker ini tidak dapat membuat tugas baru.", "warning");
      return;
    }

    var pf = prefill || {};
    var titleIn = D.el("input", { type: "text", id: "ct-title", className: "form-control", value: pf.title || "", placeholder: "Contoh: Cek kesiapan sound system panggung" });
    var descIn = D.el("textarea", { id: "ct-desc", className: "form-control", rows: "2", value: pf.description || "", placeholder: "Detail instruksi atau kriteria selesai..." });
    var divSel = D.el("select", { id: "ct-div", className: "form-control" }, creatableDivs.map(function (dv) {
      return D.el("option", { value: dv, selected: pf.division === dv, text: dv });
    }));
    var prioSel = D.el("select", { id: "ct-prio", className: "form-control" }, [
      D.el("option", { value: "normal", text: "Biasa" }),
      D.el("option", { value: "tinggi", text: "Tinggi" }),
      D.el("option", { value: "urgent", text: "Urgent" })
    ]);
    var dueIn = D.el("input", { type: "date", id: "ct-due", className: "form-control", value: pf.dueDate || "2026-12-27" });
    var assigneeSel = D.el("select", { id: "ct-assignee", className: "form-control" });
    var depSel = D.el("select", { id: "ct-dep", className: "form-control" });
    var extIn = D.el("input", { type: "text", id: "ct-ext", className: "form-control", placeholder: "Opsional: mis. Dekanat / Vendor Cetak" });
    var warnEl = D.el("div", { className: "form-warning is-hidden" });
    var errEl = D.el("p", { className: "form-error is-hidden" });

    var projectMembers = window.AppStore.getProjectMembers(project.id);
    function populateAssignees() {
      D.clear(assigneeSel);
      var targetDiv = divSel.value;
      var sameDiv = projectMembers.filter(function (pm) { return pm.membership.division === targetDiv; });
      var others = projectMembers.filter(function (pm) { return pm.membership.division !== targetDiv; });
      var ordered = sameDiv.concat(others);
      ordered.forEach(function (pm) {
        var load = window.AppStore.getActiveTaskCount(pm.user.id, null);
        var projLoad = window.AppStore.getActiveTaskCount(pm.user.id, project.id);
        var label = pm.user.name + " • " + pm.membership.division + " (" + load + " tugas aktif lintas proker, " + projLoad + " di sini)";
        if (load >= 4) { label += " [Beban Tinggi]"; }
        assigneeSel.appendChild(D.el("option", {
          value: pm.user.id,
          selected: pf.assigneeId === pm.user.id,
          text: label
        }));
      });
    }
    divSel.addEventListener("change", populateAssignees);
    populateAssignees();

    depSel.appendChild(D.el("option", { value: "", text: "— Tidak ada ketergantungan —" }));
    st.tasks.filter(function (t) { return t.projectId === project.id && t.status !== "done"; }).forEach(function (t) {
      depSel.appendChild(D.el("option", { value: t.id, text: t.code + " — " + t.title }));
    });

    /* FR-23 cek duplikasi */
    titleIn.addEventListener("input", function () {
      var titles = st.tasks.filter(function (t) { return t.projectId === project.id; }).map(function (t) { return t.title; });
      var hits = D.findSimilarTitles(titleIn.value, titles);
      if (hits.length > 0) {
        warnEl.textContent = "Peringatan duplikasi: mirip dengan \"" + hits[0].title + "\" (" + hits[0].reason + ").";
        warnEl.classList.remove("is-hidden");
      } else {
        warnEl.classList.add("is-hidden");
      }
    });

    /* Dynamic sub-task draft inputs */
    var draftSubs = [];
    var subListWrap = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "6px", marginTop: "6px" } });
    var subInput = D.el("input", { type: "text", className: "form-control", placeholder: "Tambahkan judul sub-tugas..." });

    function renderDraftSubs() {
      D.clear(subListWrap);
      draftSubs.forEach(function (txt, idx) {
        subListWrap.appendChild(D.el("div", { className: "subtask-item" }, [
          D.el("span", { text: (idx + 1) + ". " + txt }),
          D.el("button", {
            type: "button",
            className: "btn btn-danger btn-xs",
            text: "Hapus",
            onClick: function () {
              draftSubs.splice(idx, 1);
              renderDraftSubs();
            }
          })
        ]));
      });
    }

    var addSubBtn = D.el("button", {
      type: "button",
      className: "btn btn-secondary btn-sm",
      text: "+ Sub-tugas",
      onClick: function () {
        var val = subInput.value.trim();
        if (!val) { return; }
        draftSubs.push(val);
        subInput.value = "";
        renderDraftSubs();
        subInput.focus();
      }
    });

    var body = D.el("div", { className: "form-grid" }, [
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "ct-title", text: "Judul Tugas *" }), titleIn, warnEl]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ct-div", text: "Divisi *" }), divSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ct-prio", text: "Prioritas" }), prioSel]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "ct-due", text: "Tenggat Waktu *" }), dueIn]),
      D.el("div", { className: "form-group full" }, [
        D.el("label", { htmlFor: "ct-assignee", text: "Penanggung Jawab (PJ) — disertai indikator beban (FR-24)" }),
        assigneeSel
      ]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "ct-dep", text: "Bergantung pada Tugas (Opsional — FR-19)" }), depSel]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "ct-ext", text: "Menunggu Pihak Eksternal (Opsional — FR-17)" }), extIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "ct-desc", text: "Deskripsi / Kriteria Selesai" }), descIn]),
      D.el("div", { className: "form-group full" }, [
        D.el("label", { text: "Sub-tugas / Checklist (Opsional — boleh tambah lebih dari 1)" }),
        D.el("div", { style: { display: "flex", gap: "8px" } }, [subInput, addSubBtn]),
        subListWrap
      ]),
      D.el("div", { className: "form-group full" }, [errEl])
    ]);

    UI.openModal({
      title: "Buat Tugas Baru — " + project.shortName,
      subtitle: "Pengurus yang dipilih otomatis melihat tugas ini di Beranda Saya.",
      size: "md",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
        D.el("button", {
          type: "button",
          className: "btn btn-primary",
          text: "Simpan Tugas",
          onClick: function () {
            var title = titleIn.value.trim();
            if (!title) {
              errEl.textContent = "Judul tugas wajib diisi.";
              errEl.classList.remove("is-hidden");
              return;
            }
            if (!dueIn.value) {
              errEl.textContent = "Tanggal tenggat wajib dipilih.";
              errEl.classList.remove("is-hidden");
              return;
            }
            /* Jika user mengetik sub-tugas tapi lupa klik + Sub-tugas */
            if (subInput.value.trim()) {
              draftSubs.push(subInput.value.trim());
            }
            var newTask = {
              id: window.AppStore.uid("t"),
              projectId: project.id,
              code: window.AppStore.nextTaskCode(project.id),
              title: title,
              description: descIn.value.trim(),
              division: divSel.value,
              assigneeId: assigneeSel.value,
              createdBy: user.id,
              status: "todo",
              priority: prioSel.value,
              dueDate: dueIn.value,
              commitmentStatus: "menunggu",
              commitmentNote: "",
              dependsOnTaskId: depSel.value || null,
              externalWait: extIn.value.trim() ? { party: extIn.value.trim(), lastFollowUp: st.meta.demoToday } : null,
              subtasks: draftSubs.map(function (stTitle) {
                return { id: window.AppStore.uid("st"), title: stTitle, done: false };
              }),
              attachments: [],
              comments: []
            };
            st.tasks.unshift(newTask);
            window.AppStore.logActivity(project.id, "Membuat tugas baru " + newTask.code, newTask.title);
            window.AppStore.createAlert({
              level: "project",
              projectId: project.id,
              targetTab: "tugas",
              targetTaskId: newTask.id,
              targetUserIds: [newTask.assigneeId],
              mentionTag: "@" + ((window.AppStore.getUser(newTask.assigneeId) || { name: "PJ" }).name.split(" ")[0]),
              severity: newTask.priority === "urgent" ? "urgent" : "info",
              title: "Tugas Baru: " + newTask.code,
              message: user.name + " menugaskan \"" + newTask.title + "\" (tenggat " + D.formatDateShort(newTask.dueDate) + ")."
            });
            UI.closeModal();
            UI.toast("Tugas " + newTask.code + " berhasil dibuat.", "success");
            if (typeof onCreated === "function") { onCreated(newTask); }
          }
        })
      ]
    });
  }

  /* Modal Detail Tugas 2 Lapis (Progressive Disclosure) */
  function openTaskModal(taskId, onChanged) {
    var task = window.AppStore.getTask(taskId);
    if (!task) { return; }
    var user = window.AppStore.getCurrentUser();
    var st = window.AppStore.getState();
    var project = window.AppStore.getProject(task.projectId);
    var perm = window.AppPerm.resolve(user, task.projectId, st.memberships);
    var tp = window.AppPerm.forTask(perm, user, task, st.memberships, st.users);
    var assignee = window.AppStore.getUser(task.assigneeId);
    var today = st.meta.demoToday;

    function reopen() {
      if (typeof onChanged === "function") { onChanged(); }
      openTaskModal(taskId, onChanged);
    }

    var wrap = D.el("div");

    /* Baris Status & Badge */
    wrap.appendChild(D.el("div", { className: "task-badges-row mb-3" }, [
      UI.projectBadge(project),
      D.el("span", { className: "badge neutral-badge", text: "Divisi " + task.division }),
      UI.badgeStatus(task.status),
      UI.badgePriority(task.priority),
      UI.badgeDeadline(task.dueDate, today, task.status),
      UI.badgeCommitment(task.commitmentStatus)
    ]));

    /* Peringatan Anti-Self-Approval / Eskalasi */
    if (tp.approvalNote) {
      wrap.appendChild(D.el("div", { className: "callout warn mb-3" }, [
        D.icon("fa-solid fa-shield-halved"),
        D.el("span", { text: tp.approvalNote })
      ]));
    }

    /* FR-19: Dependency Warning */
    if (task.dependsOnTaskId) {
      var upTask = window.AppStore.getTask(task.dependsOnTaskId);
      if (upTask) {
        var upDone = upTask.status === "done";
        var upInfo = D.deadlineInfo(upTask.dueDate, today, upTask.status);
        wrap.appendChild(D.el("div", {
          className: "callout " + (upDone ? "success" : (upInfo.isOverdue ? "danger" : "warn")) + " mb-3"
        }, [
          D.icon(upDone ? "fa-solid fa-link" : "fa-solid fa-triangle-exclamation"),
          D.el("div", null, [
            D.el("strong", { text: "Ketergantungan Tugas (FR-19): " }),
            D.el("span", {
              text: upDone
                ? upTask.code + " (\"" + upTask.title + "\") sudah Selesai."
                : "Menunggu " + upTask.code + " (\"" + upTask.title + "\") — status: " + D.statusLabel(upTask.status) + ", tenggat " + D.formatDateShort(upTask.dueDate) + (upInfo.isOverdue ? " [TERLAMBAT!]" : "")
            })
          ])
        ]));
      }
    }

    /* FR-17: Menunggu Pihak Eksternal */
    if (task.externalWait) {
      var extAge = D.daysDiff(task.externalWait.lastFollowUp, today);
      wrap.appendChild(D.el("div", { className: "callout info mb-3" }, [
        D.icon("fa-solid fa-hourglass-half"),
        D.el("div", { style: { flex: "1" } }, [
          D.el("strong", { text: "Menunggu Pihak Eksternal: " + task.externalWait.party }),
          D.el("div", {
            style: { fontSize: "12px", marginTop: "2px" },
            text: "Follow-up terakhir: " + D.formatDateShort(task.externalWait.lastFollowUp) + " (" + extAge + " hari lalu)"
          })
        ]),
        tp.canEditExternalWait
          ? D.el("button", {
              type: "button",
              className: "btn btn-blue btn-xs",
              text: "Tandai Follow-Up Hari Ini",
              onClick: function () {
                task.externalWait.lastFollowUp = today;
                window.AppStore.logActivity(task.projectId, "Follow-up eksternal " + task.code, task.externalWait.party);
                UI.toast("Tanggal follow-up diperbarui ke hari ini.", "success");
                reopen();
              }
            })
          : null
      ]));
    }

    /* Meta Grid */
    wrap.appendChild(D.el("div", { className: "card card-compact mb-3" }, [
      D.el("div", { className: "form-grid" }, [
        D.el("div", null, [
          D.el("div", { className: "text-muted", style: { fontSize: "11px" }, text: "Penanggung Jawab (PJ)" }),
          D.el("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" } }, [
            UI.avatar(assignee, "xs"),
            D.el("strong", { text: assignee ? assignee.name : "-" })
          ])
        ]),
        D.el("div", null, [
          D.el("div", { className: "text-muted", style: { fontSize: "11px" }, text: "Tenggat Waktu" }),
          D.el("div", { style: { fontWeight: "600", marginTop: "3px" }, text: D.formatDateIndo(task.dueDate, true) })
        ])
      ]),
      task.description
        ? D.el("p", { className: "text-secondary mt-3", style: { fontSize: "13px", lineHeight: "1.5" }, text: task.description })
        : null,
      task.commitmentNote
        ? D.el("div", { className: "callout warn mt-3" }, [
            D.icon("fa-solid fa-comment-dots"),
            D.el("span", { text: "Catatan kendala PJ: " + task.commitmentNote })
          ])
        : null
    ]));

    /* Tombol Aksi Utama (Konfirmasi Kesanggupan + Status Flow) */
    var actionRow = D.el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" } });
    if (tp.canCommit && task.commitmentStatus !== "sanggup") {
      actionRow.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-success btn-sm",
        onClick: function () {
          task.commitmentStatus = "sanggup";
          task.commitmentNote = "";
          window.AppStore.logActivity(task.projectId, "Konfirmasi Sanggup " + task.code, task.title);
          UI.toast("Kesanggupan berhasil dicatat.", "success");
          reopen();
        }
      }, [D.icon("fa-solid fa-thumbs-up"), "Sanggup"]));
    }
    if (tp.canCommit) {
      actionRow.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-warn btn-sm",
        onClick: function () {
          UI.reasonDialog({
            title: "Laporkan Kendala — " + task.code,
            description: "Catatan kendala akan dikirimkan ke Koordinator/Ketua Proker terkait.",
            label: "Kendala yang dihadapi",
            confirmLabel: "Kirim Kendala",
            onSubmit: function (reason) {
              task.commitmentStatus = "kendala";
              task.commitmentNote = reason;
              window.AppStore.logActivity(task.projectId, "Melaporkan kendala " + task.code, reason);
              var leaders = st.memberships.filter(function (m) {
                return m.projectId === task.projectId &&
                  m.userId !== user.id &&
                  (m.roles.indexOf("ketua_proker") !== -1 || (m.roles.indexOf("koordinator") !== -1 && m.division === task.division));
              }).map(function (m) { return m.userId; });
              if (leaders.length > 0) {
                window.AppStore.createAlert({
                  level: "project",
                  projectId: task.projectId,
                  targetTab: "tugas",
                  targetTaskId: task.id,
                  targetUserIds: leaders,
                  mentionTag: "@" + (project ? project.code : "PROKER"),
                  severity: "urgent",
                  title: "Kendala PJ pada " + task.code,
                  message: user.name + ": " + reason
                });
              }
              UI.toast("Kendala telah dilaporkan ke pimpinan proker.", "warning");
              reopen();
            }
          });
        }
      }, [D.icon("fa-solid fa-triangle-exclamation"), "Ada Kendala"]));
    }
    if (tp.canStart) {
      actionRow.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-blue btn-sm",
        onClick: function () { executeStatusAction(task, "start", user, null, reopen); }
      }, [D.icon("fa-solid fa-play"), "Mulai Kerjakan"]));
    }
    if (tp.canSubmitReview) {
      actionRow.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-primary btn-sm",
        onClick: function () { executeStatusAction(task, "submit_review", user, null, reopen); }
      }, [D.icon("fa-solid fa-paper-plane"), "Ajukan Review"]));
    }
    if (tp.canApprove) {
      actionRow.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-success btn-sm",
        onClick: function () { executeStatusAction(task, "approve", user, null, reopen); }
      }, [D.icon("fa-solid fa-check"), "Setujui (Selesai)"]));
      actionRow.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-danger btn-sm",
        onClick: function () {
          UI.reasonDialog({
            title: "Minta Revisi — " + task.code,
            description: "Catatan revisi wajib diisi agar PJ mengetahui bagian mana yang perlu diperbaiki.",
            label: "Catatan Revisi Wajib",
            confirmLabel: "Kirim Revisi",
            danger: true,
            onSubmit: function (reason) {
              executeStatusAction(task, "request_revision", user, reason, reopen);
            }
          });
        }
      }, [D.icon("fa-solid fa-rotate-left"), "Minta Revisi"]));
    }
    if (actionRow.childNodes.length > 0) { wrap.appendChild(actionRow); }

    /* LAPIS 2: Sub-tugas / Checklist (Progressive Disclosure FR-05: hanya peran manajerial & Bendahara Keuangan) */
    if (tp.canViewDetail) {
      var doneSubs = (task.subtasks || []).filter(function (s) { return s.done; }).length;
      var totalSubs = (task.subtasks || []).length;
      var subBox = D.el("div", { className: "card card-compact mb-3" }, [
        D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } }, [
          D.el("h3", { className: "card-title", style: { marginBottom: "0" }, text: "Sub-tugas / Checklist (" + doneSubs + "/" + totalSubs + ")" }),
          tp.canViewDetail && !tp.canEditDetail
            ? D.el("span", { className: "badge neutral-badge", text: "Hanya Lihat" })
            : null
        ])
      ]);
      if (totalSubs === 0) {
        subBox.appendChild(D.el("p", { className: "text-muted", style: { fontSize: "12px" }, text: "Belum ada sub-tugas." }));
      } else {
        var subList = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } });
        task.subtasks.forEach(function (stItem, idx) {
          var chk = D.el("input", {
            type: "checkbox",
            checked: stItem.done,
            disabled: !tp.canToggleSubtask,
            onChange: function () {
              stItem.done = chk.checked;
              window.AppStore.save();
              reopen();
            }
          });
          subList.appendChild(D.el("div", { className: "subtask-item" + (stItem.done ? " done" : "") }, [
            D.el("label", { className: "checkbox-row", style: { flex: "1" } }, [
              chk,
              D.el("span", { className: "subtask-title", text: stItem.title })
            ]),
            tp.canEditDetail && task.status !== "done"
              ? D.el("button", {
                  type: "button",
                  className: "btn btn-danger btn-xs",
                  text: "Hapus",
                  onClick: function () {
                    task.subtasks.splice(idx, 1);
                    window.AppStore.save();
                    reopen();
                  }
                })
              : null
          ]));
        });
        subBox.appendChild(subList);
      }

      if (tp.canEditDetail && task.status !== "done") {
        var newSubIn = D.el("input", { type: "text", className: "form-control", placeholder: "Tambah sub-tugas baru..." });
        subBox.appendChild(D.el("div", { style: { display: "flex", gap: "8px", marginTop: "10px" } }, [
          newSubIn,
          D.el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Tambah",
            onClick: function () {
              var val = newSubIn.value.trim();
              if (!val) { return; }
              task.subtasks.push({ id: window.AppStore.uid("st"), title: val, done: false });
              window.AppStore.logActivity(task.projectId, "Menambah sub-tugas di " + task.code, val);
              reopen();
            }
          })
        ]));
      }
      wrap.appendChild(subBox);
    }

    /* Editor Khusus FR-17 (untuk Sekretaris Proker lintas divisi & Bendahara Proker divisi Keuangan) */
    if (tp.canEditExternalWait && !tp.canEditDetail) {
      var extOnlyIn = D.el("input", {
        type: "text",
        className: "form-control",
        placeholder: "Nama pihak eksternal (kosongkan untuk hapus)",
        value: task.externalWait ? task.externalWait.party : ""
      });
      wrap.appendChild(D.el("div", { className: "card card-compact mb-3" }, [
        D.el("h3", { className: "card-title mb-2", text: "Status Menunggu Pihak Eksternal (FR-17)" }),
        D.el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
          extOnlyIn,
          D.el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Simpan Status Eksternal",
            onClick: function () {
              var pty = extOnlyIn.value.trim();
              if (pty) {
                task.externalWait = {
                  party: pty,
                  lastFollowUp: task.externalWait ? task.externalWait.lastFollowUp : today
                };
              } else {
                task.externalWait = null;
              }
              window.AppStore.logActivity(task.projectId, "Memperbarui status eksternal " + task.code, pty || "Dihapus");
              UI.toast("Status pihak eksternal diperbarui.", "success");
              reopen();
            }
          })
        ])
      ]));
    }

    /* Kelola Detail Tugas, Status Eksternal, & Dependency (untuk Editor) */
    if (tp.canEditDetail) {
      var titleEdit = D.el("input", { type: "text", className: "form-control", value: task.title });
      var descEdit = D.el("textarea", { className: "form-control", rows: "2", value: task.description || "" });
      var editDivs = window.AppPerm.getCreatableDivisions(perm, project);
      if (editDivs.indexOf(task.division) === -1) { editDivs.unshift(task.division); }
      var divEdit = D.el("select", { className: "form-control" }, editDivs.map(function (dv) {
        return D.el("option", { value: dv, selected: task.division === dv, text: dv });
      }));
      var membersForEdit = window.AppStore.getProjectMembers(project.id);
      var pjEdit = D.el("select", { className: "form-control" }, membersForEdit.map(function (pm) {
        var load = window.AppStore.getActiveTaskCount(pm.user.id, null);
        return D.el("option", {
          value: pm.user.id,
          selected: task.assigneeId === pm.user.id,
          text: pm.user.name + " • " + pm.membership.division + " (" + load + " tugas aktif)"
        });
      }));
      var extPartyIn = D.el("input", {
        type: "text",
        className: "form-control",
        placeholder: "Contoh: Dekanat / Vendor Cetak (kosongkan untuk hapus)",
        value: task.externalWait ? task.externalWait.party : ""
      });
      var depSelect = D.el("select", { className: "form-control" }, [
        D.el("option", { value: "", text: "— Tanpa ketergantungan —" })
      ]);
      st.tasks.filter(function (x) { return x.projectId === task.projectId && x.id !== task.id; }).forEach(function (x) {
        depSelect.appendChild(D.el("option", {
          value: x.id,
          selected: task.dependsOnTaskId === x.id,
          text: x.code + " — " + x.title
        }));
      });
      var dueEdit = D.el("input", { type: "date", className: "form-control", value: task.dueDate });
      var prioEdit = D.el("select", { className: "form-control" }, [
        ["normal", "Biasa"], ["tinggi", "Tinggi"], ["urgent", "Urgent"]
      ].map(function (p) { return D.el("option", { value: p[0], selected: task.priority === p[0], text: p[1] }); }));

      wrap.appendChild(D.el("div", { className: "card card-compact mb-3" }, [
        D.el("h3", { className: "card-title mb-2", text: "Pengaturan Manajerial Tugas" }),
        D.el("div", { className: "form-grid" }, [
          D.el("div", { className: "form-group full" }, [D.el("label", { text: "Judul Tugas" }), titleEdit]),
          D.el("div", { className: "form-group full" }, [D.el("label", { text: "Deskripsi" }), descEdit]),
          D.el("div", { className: "form-group" }, [D.el("label", { text: "Divisi" }), divEdit]),
          D.el("div", { className: "form-group" }, [D.el("label", { text: "Penanggung Jawab (PJ)" }), pjEdit]),
          D.el("div", { className: "form-group" }, [D.el("label", { text: "Tenggat" }), dueEdit]),
          D.el("div", { className: "form-group" }, [D.el("label", { text: "Prioritas" }), prioEdit]),
          D.el("div", { className: "form-group full" }, [D.el("label", { text: "Menunggu Pihak Eksternal (FR-17)" }), extPartyIn]),
          D.el("div", { className: "form-group full" }, [D.el("label", { text: "Dependency Tugas (FR-19)" }), depSelect])
        ]),
        D.el("button", {
          type: "button",
          className: "btn btn-secondary btn-sm mt-3",
          text: "Simpan Pengaturan",
          onClick: function () {
            var newTitle = titleEdit.value.trim();
            if (newTitle) { task.title = newTitle; }
            task.description = descEdit.value.trim();
            task.division = divEdit.value;
            if (pjEdit.value !== task.assigneeId) {
              task.assigneeId = pjEdit.value;
              task.commitmentStatus = "menunggu";
              task.commitmentNote = "";
            }
            task.dueDate = dueEdit.value || task.dueDate;
            task.priority = prioEdit.value;
            task.dependsOnTaskId = depSelect.value || null;
            var pty = extPartyIn.value.trim();
            if (pty) {
              task.externalWait = {
                party: pty,
                lastFollowUp: task.externalWait ? task.externalWait.lastFollowUp : today
              };
            } else {
              task.externalWait = null;
            }
            window.AppStore.logActivity(task.projectId, "Memperbarui detail tugas " + task.code, task.title);
            UI.toast("Pengaturan tugas disimpan.", "success");
            reopen();
          }
        })
      ]));
    }

    /* Lampiran Tautan (Q6: Anggota dapat edit/hapus lampiran miliknya selama tugas != done) */
    var attBox = D.el("div", { className: "card card-compact mb-3" }, [
      D.el("h3", { className: "card-title mb-2", text: "Lampiran Tautan Tugas" })
    ]);
    if (!task.attachments || task.attachments.length === 0) {
      attBox.appendChild(D.el("p", { className: "text-muted mb-2", style: { fontSize: "12px" }, text: "Belum ada tautan terlampir." }));
    } else {
      var attList = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "6px", marginBottom: "10px" } });
      task.attachments.forEach(function (att, idx) {
        var uploader = window.AppStore.getUser(att.uploadedBy);
        var canManage = tp.canManageAttachment(att);
        attList.appendChild(D.el("div", { className: "subtask-item" }, [
          D.el("div", { style: { minWidth: "0", flex: "1" } }, [
            D.el("a", {
              href: D.safeUrl(att.url),
              target: "_blank",
              rel: "noopener noreferrer",
              style: { color: "var(--active-nav-text)", fontWeight: "600" },
              text: att.title
            }),
            D.el("div", { className: "text-muted", style: { fontSize: "11px" }, text: "Oleh " + (uploader ? uploader.name : "-") + " • " + D.formatDateShort(att.createdAt) })
          ]),
          canManage
            ? D.el("div", { style: { display: "flex", gap: "5px" } }, [
                D.el("button", {
                  type: "button",
                  className: "btn btn-blue btn-xs",
                  text: "Ubah",
                  onClick: function () {
                    var eTitle = D.el("input", { type: "text", className: "form-control", value: att.title });
                    var eUrl = D.el("input", { type: "url", className: "form-control", value: att.url });
                    var eErr = D.el("p", { className: "form-error is-hidden" });
                    UI.openModal({
                      title: "Ubah Lampiran — " + task.code,
                      size: "sm",
                      bodyNode: D.el("div", null, [
                        D.el("div", { className: "form-group" }, [D.el("label", { text: "Judul Lampiran" }), eTitle]),
                        D.el("div", { className: "form-group" }, [D.el("label", { text: "Tautan (https://)" }), eUrl]),
                        eErr
                      ]),
                      footerNodes: [
                        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: function () { reopen(); } }),
                        D.el("button", {
                          type: "button",
                          className: "btn btn-primary",
                          text: "Simpan",
                          onClick: function () {
                            var nt = eTitle.value.trim();
                            var nu = eUrl.value.trim();
                            if (!nt || !D.isValidHttpUrl(nu)) {
                              eErr.textContent = "Judul wajib diisi dan tautan harus diawali http:// atau https://.";
                              eErr.classList.remove("is-hidden");
                              return;
                            }
                            att.title = nt;
                            att.url = nu;
                            window.AppStore.logActivity(task.projectId, "Mengubah lampiran pada " + task.code, nt);
                            UI.toast("Lampiran berhasil diperbarui.", "success");
                            reopen();
                          }
                        })
                      ]
                    });
                  }
                }),
                D.el("button", {
                  type: "button",
                  className: "btn btn-danger btn-xs",
                  text: "Hapus",
                  onClick: function () {
                    task.attachments.splice(idx, 1);
                    window.AppStore.logActivity(task.projectId, "Menghapus lampiran pada " + task.code, att.title);
                    reopen();
                  }
                })
              ])
            : null
        ]));
      });
      attBox.appendChild(attList);
    }

    if (tp.canAddAttachment) {
      var attTitle = D.el("input", { type: "text", className: "form-control", placeholder: "Judul lampiran (contoh: Draft PDF v2)" });
      var attUrl = D.el("input", { type: "url", className: "form-control", placeholder: "https://drive.google.com/..." });
      var attErr = D.el("p", { className: "form-error is-hidden" });
      attBox.appendChild(D.el("div", { className: "form-grid" }, [
        D.el("div", { className: "form-group" }, [attTitle]),
        D.el("div", { className: "form-group" }, [attUrl])
      ]));
      attBox.appendChild(attErr);
      attBox.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm mt-2",
        text: "+ Tambah Lampiran",
        onClick: function () {
          var t = attTitle.value.trim();
          var u = attUrl.value.trim();
          if (!t || !D.isValidHttpUrl(u)) {
            attErr.textContent = "Judul wajib diisi dan tautan harus diawali http:// atau https://.";
            attErr.classList.remove("is-hidden");
            return;
          }
          task.attachments.push({
            id: window.AppStore.uid("att"),
            title: t,
            url: u,
            uploadedBy: user.id,
            createdAt: today
          });
          window.AppStore.logActivity(task.projectId, "Menambah lampiran pada " + task.code, t);
          UI.toast("Lampiran berhasil ditambahkan.", "success");
          reopen();
        }
      }));
    }
    wrap.appendChild(attBox);

    /* FR-16: Komentar Kontekstual Tugas */
    var commentBox = D.el("div", { className: "card card-compact" }, [
      D.el("h3", { className: "card-title mb-2", text: "Diskusi Singkat Tugas" })
    ]);
    if (!task.comments || task.comments.length === 0) {
      commentBox.appendChild(D.el("p", { className: "text-muted mb-2", style: { fontSize: "12px" }, text: "Belum ada catatan komentar." }));
    } else {
      var cmList = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "10px" } });
      task.comments.forEach(function (c) {
        var au = window.AppStore.getUser(c.authorId);
        cmList.appendChild(D.el("div", { style: { backgroundColor: "var(--bg-input)", border: "1px solid var(--border-color)", borderRadius: "8px", padding: "8px 10px" } }, [
          D.el("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "11.5px", marginBottom: "2px" } }, [
            D.el("strong", { text: au ? au.name : "Pengurus" }),
            D.el("span", { className: "text-muted", text: D.formatDateTimeShort(c.createdAt) })
          ]),
          D.el("div", { style: { fontSize: "12.5px", color: "var(--text-secondary)" }, text: c.text })
        ]));
      });
      commentBox.appendChild(cmList);
    }

    if (perm.isMember || perm.isBphInti) {
      var cmInput = D.el("textarea", { className: "form-control", rows: "2", placeholder: "Tambahkan klarifikasi atau konteks tugas..." });
      commentBox.appendChild(cmInput);
      commentBox.appendChild(UI.createTagChipBar(cmInput, task.projectId));
      commentBox.appendChild(D.el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm mt-2",
        text: "Kirim Komentar",
        onClick: function () {
          var val = cmInput.value.trim();
          if (!val) { return; }
          task.comments.push({
            id: window.AppStore.uid("cm"),
            authorId: user.id,
            text: val,
            createdAt: window.AppStore.nowIso()
          });
          var matches = val.match(/@[A-Za-z0-9_-]+/g) || [];
          if (matches.length > 0) {
            var allTargets = [];
            matches.forEach(function (tg) {
              var resolved = window.AppStore.resolveTagTargets(tg, task.projectId);
              resolved.forEach(function (uid) {
                if (allTargets.indexOf(uid) === -1) { allTargets.push(uid); }
              });
            });
            if (allTargets.length > 0) {
              window.AppStore.createAlert({
                level: "project",
                projectId: task.projectId,
                targetTab: "tugas",
                targetTaskId: task.id,
                targetUserIds: allTargets,
                mentionTag: matches[0],
                severity: "info",
                title: "Mention di Tugas " + task.code + " (" + matches[0] + ")",
                message: user.name + ": " + val
              });
              UI.toast("Komentar terkirim & notifikasi @tag diteruskan ke " + allTargets.length + " orang!", "success");
            } else {
              UI.toast("Komentar ditambahkan.", "info");
            }
          } else {
            UI.toast("Komentar ditambahkan.", "success");
          }
          window.AppStore.logActivity(task.projectId, "Mengomentari tugas " + task.code, val.slice(0, 45));
          reopen();
        }
      }));
    }
    wrap.appendChild(commentBox);

    var footer = [];
    if (tp.canDelete) {
      footer.push(D.el("button", {
        type: "button",
        className: "btn btn-danger btn-sm",
        style: { marginRight: "auto" },
        text: "Hapus Tugas",
        onClick: function () {
          UI.confirmDialog({
            title: "Hapus " + task.code + "?",
            message: "Tugas \"" + task.title + "\" akan dihapus secara permanen dari proker ini.",
            confirmLabel: "Ya, Hapus",
            danger: true,
            onConfirm: function () {
              st.tasks = st.tasks.filter(function (x) { return x.id !== task.id; });
              window.AppStore.logActivity(task.projectId, "Menghapus tugas " + task.code, task.title);
              UI.toast("Tugas " + task.code + " dihapus.", "info");
              if (typeof onChanged === "function") { onChanged(); }
            }
          });
        }
      }));
    }
    footer.push(D.el("button", { type: "button", className: "btn btn-secondary", text: "Tutup", onClick: UI.closeModal }));

    UI.openModal({
      title: task.code + " — " + task.title,
      subtitle: project ? project.name : "",
      size: "lg",
      bodyNode: wrap,
      footerNodes: footer
    });
  }

  function render(container, project, perm, user, rerender) {
    var st = window.AppStore.getState();
    var today = st.meta.demoToday;

    /* Anggota Opsi C: default Tugas Saya, boleh toggle Semua Tugas (RO) */
    var rawTasks = st.tasks.filter(function (t) { return t.projectId === project.id; });
    if (perm.isAnggotaOnly && anggotaScope === "mine") {
      rawTasks = rawTasks.filter(function (t) { return t.assigneeId === user.id; });
    }
    if (filterDiv) {
      rawTasks = rawTasks.filter(function (t) { return t.division === filterDiv; });
    }
    if (filterStatus) {
      rawTasks = rawTasks.filter(function (t) { return t.status === filterStatus; });
    }
    if (searchQuery.trim()) {
      var q = searchQuery.trim().toLowerCase();
      rawTasks = rawTasks.filter(function (t) {
        return t.title.toLowerCase().indexOf(q) !== -1 || t.code.toLowerCase().indexOf(q) !== -1;
      });
    }
    rawTasks.sort(function (a, b) {
      if (a.status === "done" && b.status !== "done") { return 1; }
      if (b.status === "done" && a.status !== "done") { return -1; }
      return D.daysDiff(today, a.dueDate) - D.daysDiff(today, b.dueDate);
    });

    /* Toolbar */
    var leftTools = D.el("div", { className: "toolbar-group" }, [
      D.el("div", { className: "segmented" }, [
        D.el("button", {
          type: "button",
          className: "segmented-btn" + (viewMode === "list" ? " active" : ""),
          text: "Daftar",
          onClick: function () { viewMode = "list"; rerender(); }
        }),
        D.el("button", {
          type: "button",
          className: "segmented-btn" + (viewMode === "kanban" ? " active" : ""),
          text: "Kanban (5 Kolom)",
          onClick: function () { viewMode = "kanban"; rerender(); }
        })
      ]),
      perm.isAnggotaOnly
        ? D.el("div", { className: "segmented" }, [
            D.el("button", {
              type: "button",
              className: "segmented-btn" + (anggotaScope === "mine" ? " active" : ""),
              text: "Tugas Saya",
              onClick: function () { anggotaScope = "mine"; rerender(); }
            }),
            D.el("button", {
              type: "button",
              className: "segmented-btn" + (anggotaScope === "all" ? " active" : ""),
              text: "Semua Tugas Proker (Hanya Lihat)",
              onClick: function () { anggotaScope = "all"; rerender(); }
            })
          ])
        : null
    ]);

    var divOpts = [D.el("option", { value: "", text: "Semua Divisi" })].concat(
      project.divisions.map(function (dv) {
        return D.el("option", { value: dv, selected: filterDiv === dv, text: dv });
      })
    );
    var divFilterSel = D.el("select", {
      className: "filter-select",
      "aria-label": "Filter divisi",
      onChange: function (e) { filterDiv = e.target.value; rerender(); }
    }, divOpts);

    var statusFilterSel = D.el("select", {
      className: "filter-select",
      "aria-label": "Filter status",
      onChange: function (e) { filterStatus = e.target.value; rerender(); }
    }, [
      D.el("option", { value: "", text: "Semua Status" })
    ].concat(COLUMNS.map(function (c) {
      return D.el("option", { value: c.key, selected: filterStatus === c.key, text: c.label });
    })));

    var rightTools = D.el("div", { className: "toolbar-group" }, [
      divFilterSel,
      viewMode === "list" ? statusFilterSel : null,
      D.el("input", {
        type: "search",
        id: "task-search-input",
        className: "filter-input",
        placeholder: "Cari kode / judul...",
        value: searchQuery,
        onInput: function (e) {
          searchQuery = e.target.value;
          var pos = e.target.selectionStart;
          rerender();
          var box = document.getElementById("task-search-input");
          if (box) {
            box.focus();
            try { box.setSelectionRange(pos, pos); } catch (selErr) { /* abaikan */ }
          }
        }
      }),
      perm.canCreateTask
        ? D.el("button", {
            type: "button",
            className: "btn btn-primary btn-sm",
            onClick: function () {
              openCreateTaskModal(project, null, function () { rerender(); });
            }
          }, [D.icon("fa-solid fa-plus"), "Buat Tugas"])
        : null
    ]);

    container.appendChild(D.el("div", { className: "toolbar" }, [leftTools, rightTools]));

    if (perm.isAnggotaOnly && anggotaScope === "all") {
      container.appendChild(D.el("div", { className: "callout info mb-3" }, [
        D.icon("fa-solid fa-eye"),
        D.el("span", { text: "Menampilkan seluruh tugas proker dalam mode Hanya Lihat (Read-Only) agar Anda dapat mengecek ketergantungan lintas divisi." })
      ]));
    }

    if (perm.canCreateTask) {
      var projActive = st.tasks.filter(function (t) { return t.projectId === project.id && t.status !== "done"; });
      var waitCnt = projActive.filter(function (t) { return t.commitmentStatus === "menunggu"; }).length;
      var issueCnt = projActive.filter(function (t) { return t.commitmentStatus === "kendala"; }).length;
      if (waitCnt > 0 || issueCnt > 0) {
        container.appendChild(D.el("div", { className: "callout " + (issueCnt > 0 ? "warn" : "info") + " mb-3" }, [
          D.icon("fa-solid fa-user-check"),
          D.el("span", { text: "Rekap Kesanggupan PJ (FR-07): " + waitCnt + " tugas menunggu konfirmasi, " + issueCnt + " tugas dilaporkan ada kendala." })
        ]));
      }
    }

    if (viewMode === "list") {
      if (rawTasks.length === 0) {
        container.appendChild(D.el("div", { className: "empty-state" }, [
          D.icon("fa-regular fa-clipboard"),
          D.el("p", { text: "Tidak ada tugas yang sesuai filter saat ini." })
        ]));
        return;
      }

      var listEl = D.el("div", { className: "task-list" });
      rawTasks.forEach(function (t) {
        var tp = window.AppPerm.forTask(perm, user, t, st.memberships, st.users);
        var assignee = window.AppStore.getUser(t.assigneeId);
        var dInfo = D.deadlineInfo(t.dueDate, today, t.status);
        var cls = "task-card";
        if (t.status === "done") { cls += " is-done"; }
        else if (dInfo.isOverdue) { cls += " is-overdue"; }
        else if (dInfo.diff <= 1) { cls += " is-h1"; }

        var depBadge = null;
        if (t.dependsOnTaskId) {
          var up = window.AppStore.getTask(t.dependsOnTaskId);
          if (up && up.status !== "done") {
            var upInfo = D.deadlineInfo(up.dueDate, today, up.status);
            depBadge = D.el("span", {
              className: "badge " + (upInfo.isOverdue ? "red-badge" : "amber-badge"),
              text: "Tunggu " + up.code + (upInfo.isOverdue ? " [TERLAMBAT]" : "")
            });
          }
        }

        var doneSub = (t.subtasks || []).filter(function (s) { return s.done; }).length;
        var totalSub = (t.subtasks || []).length;

        var quickBtns = [];
        if (tp.canStart) {
          quickBtns.push(D.el("button", {
            type: "button", className: "btn btn-blue btn-xs", text: "Mulai",
            onClick: function () { executeStatusAction(t, "start", user, null, rerender); }
          }));
        }
        if (tp.canSubmitReview) {
          quickBtns.push(D.el("button", {
            type: "button", className: "btn btn-primary btn-xs", text: "Ajukan Review",
            onClick: function () { executeStatusAction(t, "submit_review", user, null, rerender); }
          }));
        }
        if (tp.canApprove) {
          quickBtns.push(D.el("button", {
            type: "button", className: "btn btn-success btn-xs", text: "Setujui",
            onClick: function () { executeStatusAction(t, "approve", user, null, rerender); }
          }));
        }
        quickBtns.push(D.el("button", {
          type: "button", className: "btn btn-secondary btn-xs", text: "Detail",
          onClick: function () { openTaskModal(t.id, rerender); }
        }));

        listEl.appendChild(D.el("div", { className: cls }, [
          D.el("div", { className: "task-card-main", onClick: function () { openTaskModal(t.id, rerender); } }, [
            D.el("div", { className: "task-badges-row" }, [
              D.el("span", { className: "badge neutral-badge", text: t.division }),
              UI.badgeStatus(t.status),
              UI.badgeDeadline(t.dueDate, today, t.status),
              t.status !== "done" ? UI.badgeCommitment(t.commitmentStatus) : null,
              t.priority === "urgent" ? UI.badgePriority(t.priority) : null,
              t.externalWait ? D.el("span", { className: "badge blue-badge", text: "Eksternal: " + t.externalWait.party }) : null,
              depBadge
            ]),
            D.el("div", { className: "task-title", text: t.code + " — " + t.title }),
            D.el("div", { className: "task-meta" }, [
              D.el("span", { text: "PJ: " + (assignee ? assignee.name : "-") }),
              D.el("span", { text: "Tenggat " + D.formatDateShort(t.dueDate) }),
              tp.canViewDetail && totalSub > 0
                ? D.el("span", { text: "Sub-tugas: " + doneSub + "/" + totalSub })
                : null
            ])
          ]),
          D.el("div", { className: "task-card-actions" }, quickBtns)
        ]));
      });
      container.appendChild(listEl);
      return;
    }

    /* KANBAN 5 KOLOM (tombol kontekstual + drag-and-drop RBAC-safe) */
    container.appendChild(D.el("p", {
      className: "text-muted mb-2",
      style: { fontSize: "12px" },
      text: "Tips: Seret kartu yang berizin ke kolom tujuan di desktop, atau gunakan tombol cepat pada kartu. Perpindahan ke Selesai tetap melewati Review & Persetujuan."
    }));

    var board = D.el("div", { className: "kanban-board" });
    COLUMNS.forEach(function (col) {
      var colTasks = rawTasks.filter(function (t) { return t.status === col.key; });
      var colEl = D.el("div", { className: "kanban-col", "data-status": col.key }, [
        D.el("div", { className: "kanban-col-header" }, [
          D.el("span", { className: "kanban-col-title", text: col.label }),
          D.el("span", { className: "badge-count", text: String(colTasks.length) })
        ])
      ]);

      colEl.addEventListener("dragover", function (e) {
        if (!dragTaskId) { return; }
        e.preventDefault();
        colEl.classList.add("drag-over");
      });
      colEl.addEventListener("dragleave", function () {
        colEl.classList.remove("drag-over");
      });
      colEl.addEventListener("drop", function (e) {
        e.preventDefault();
        colEl.classList.remove("drag-over");
        if (!dragTaskId) { return; }
        var dragged = window.AppStore.getTask(dragTaskId);
        dragTaskId = null;
        if (!dragged) { return; }
        var dtp = window.AppPerm.forTask(perm, user, dragged, st.memberships, st.users);
        var check = dtp.canDragTo(col.key);
        if (!check.allowed) {
          if (check.reason) { UI.toast(check.reason, "warning"); }
          return;
        }
        if (check.action === "request_revision") {
          UI.reasonDialog({
            title: "Minta Revisi — " + dragged.code,
            description: "Alasan revisi wajib diisi saat memindahkan kartu ke kolom Revisi.",
            label: "Catatan Revisi",
            confirmLabel: "Kirim Revisi",
            danger: true,
            onSubmit: function (reason) {
              executeStatusAction(dragged, "request_revision", user, reason, rerender);
            }
          });
        } else {
          executeStatusAction(dragged, check.action, user, null, rerender);
        }
      });

      if (colTasks.length === 0) {
        colEl.appendChild(D.el("div", { className: "kanban-empty", text: "Kosong" }));
      } else {
        colTasks.forEach(function (t) {
          var tp = window.AppPerm.forTask(perm, user, t, st.memberships, st.users);
          var assignee = window.AppStore.getUser(t.assigneeId);
          var card = D.el("div", {
            className: "kanban-card",
            draggable: tp.canDragAny
          });
          if (tp.canDragAny) {
            card.addEventListener("dragstart", function () {
              dragTaskId = t.id;
              card.classList.add("dragging");
            });
            card.addEventListener("dragend", function () {
              card.classList.remove("dragging");
            });
          }

          card.appendChild(D.el("div", { className: "task-badges-row" }, [
            D.el("span", { className: "badge neutral-badge", text: t.division }),
            UI.badgeDeadline(t.dueDate, today, t.status),
            t.status !== "done" ? UI.badgeCommitment(t.commitmentStatus) : null,
            t.priority === "urgent" ? UI.badgePriority(t.priority) : null
          ]));
          card.appendChild(D.el("div", {
            className: "kanban-card-title",
            text: t.code + " — " + t.title,
            onClick: function () { openTaskModal(t.id, rerender); }
          }));
          card.appendChild(D.el("div", { className: "kanban-card-meta" }, [
            D.el("span", { text: assignee ? assignee.name.split(" ")[0] : "-" }),
            t.externalWait ? D.el("span", { className: "text-info", text: "Eksternal" }) : null
          ]));

          var fBtns = [];
          if (tp.canStart) {
            fBtns.push(D.el("button", { type: "button", className: "btn btn-blue btn-xs", text: "Mulai", onClick: function () { executeStatusAction(t, "start", user, null, rerender); } }));
          }
          if (tp.canSubmitReview) {
            fBtns.push(D.el("button", { type: "button", className: "btn btn-primary btn-xs", text: "Ajukan Review", onClick: function () { executeStatusAction(t, "submit_review", user, null, rerender); } }));
          }
          if (tp.canApprove) {
            fBtns.push(D.el("button", { type: "button", className: "btn btn-success btn-xs", text: "Setujui", onClick: function () { executeStatusAction(t, "approve", user, null, rerender); } }));
          }
          if (fBtns.length > 0) {
            card.appendChild(D.el("div", { className: "kanban-card-footer" }, fBtns));
          }
          colEl.appendChild(card);
        });
      }
      board.appendChild(colEl);
    });

    container.appendChild(D.el("div", { className: "kanban-scroll" }, [board]));
  }

  return {
    render: render,
    openTaskModal: openTaskModal,
    openCreateTaskModal: openCreateTaskModal
  };
})();