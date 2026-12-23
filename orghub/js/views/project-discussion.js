/* =========================================
   OrgHub Notulensi Rapat (+ Jadikan Tugas) & Diskusi Proker
   FR-15, FR-16
   ========================================= */
window.ProjectDiscussionView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  function openAddMinutesModal(project, perm, user, rerender) {
    var st = window.AppStore.getState();
    var allowedDivs = window.AppPerm.getAllowedMinutesDivisions(perm, project);
    if (allowedDivs.length === 0) { allowedDivs = project.divisions.slice(); }
    var defaultDiv = allowedDivs.indexOf("Administrasi") !== -1 ? "Administrasi" : allowedDivs[0];
    var titleIn = D.el("input", { type: "text", id: "mn-title", className: "form-control", placeholder: "Contoh: Rapat Koordinasi #4" });
    var dateIn = D.el("input", { type: "date", id: "mn-date", className: "form-control", value: st.meta.demoToday });
    var attIn = D.el("input", { type: "text", id: "mn-att", className: "form-control", placeholder: "Nama peserta hadir (pisah koma)" });
    var sumIn = D.el("textarea", { id: "mn-sum", className: "form-control", rows: "3", placeholder: "Keputusan rapat yang disepakati..." });
    var divSel = D.el("select", { id: "mn-div", className: "form-control" }, allowedDivs.map(function (dv) {
      return D.el("option", { value: dv, selected: dv === defaultDiv, text: dv });
    }));
    var actIn = D.el("textarea", { id: "mn-act", className: "form-control", rows: "3", placeholder: "Satu poin tindak lanjut per baris (nantinya bisa dikonversi ke Tugas)" });
    var errEl = D.el("p", { className: "form-error is-hidden" });

    var body = D.el("div", { className: "form-grid" }, [
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "mn-title", text: "Judul Notulensi *" }), titleIn]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "mn-date", text: "Tanggal Rapat" }), dateIn]),
      D.el("div", { className: "form-group" }, [D.el("label", { htmlFor: "mn-att", text: "Peserta Hadir" }), attIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "mn-sum", text: "Ringkasan Keputusan *" }), sumIn]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "mn-div", text: "Divisi Action Items" }), divSel]),
      D.el("div", { className: "form-group full" }, [D.el("label", { htmlFor: "mn-act", text: "Action Items (1 baris = 1 poin tindak lanjut)" }), actIn]),
      D.el("div", { className: "form-group full" }, [errEl])
    ]);

    UI.openModal({
      title: "Buat Notulensi Rapat — " + project.shortName,
      subtitle: "Action item dapat langsung dikonversi menjadi tugas lewat tombol + Jadikan Tugas.",
      size: "md",
      bodyNode: body,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-secondary", text: "Batal", onClick: UI.closeModal }),
        D.el("button", {
          type: "button",
          className: "btn btn-primary",
          text: "Simpan Notulensi",
          onClick: function () {
            var title = titleIn.value.trim();
            var sum = sumIn.value.trim();
            if (!title || !sum) {
              errEl.textContent = "Judul dan ringkasan keputusan wajib diisi.";
              errEl.classList.remove("is-hidden");
              return;
            }
            var chosenDiv = divSel.value || defaultDiv;
            var lines = actIn.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
            st.minutes.unshift({
              id: window.AppStore.uid("min"),
              projectId: project.id,
              date: dateIn.value || st.meta.demoToday,
              title: title,
              attendees: attIn.value.trim() || user.name,
              summary: sum,
              createdBy: user.id,
              actionItems: lines.map(function (line) {
                return {
                  id: window.AppStore.uid("ai"),
                  text: line,
                  division: chosenDiv,
                  suggestedAssigneeId: null,
                  convertedTaskId: null
                };
              })
            });
            window.AppStore.logActivity(project.id, "Menyimpan notulensi rapat", title);
            UI.closeModal();
            UI.toast("Notulensi rapat disimpan!", "success");
            rerender();
          }
        })
      ]
    });
  }

  function render(container, project, perm, user, rerender) {
    var st = window.AppStore.getState();

    /* Penegasan batas produk (OOS: tidak menggantikan WA/Discord) */
    container.appendChild(D.el("div", { className: "callout info mb-4" }, [
      D.icon("fa-solid fa-comments"),
      D.el("div", null, [
        D.el("strong", { text: "Ruang Konteks Ringan (Pendamping WA/Discord): " }),
        D.el("span", { text: "Diskusi cepat harian tetap dilakukan di WA/Discord. Gunakan halaman ini khusus untuk keputusan rapat (Notulensi) & mention @tag resmi yang harus terekam." })
      ])
    ]));

    /* Kolom Kiri: Notulensi Rapat (FR-15) */
    var leftCol = D.el("div");
    leftCol.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-solid fa-file-lines"), "Notulensi Rapat"]),
      perm.canManageMinutes
        ? D.el("button", {
            type: "button", className: "btn btn-primary btn-sm",
            onClick: function () { openAddMinutesModal(project, perm, user, rerender); }
          }, [D.icon("fa-solid fa-plus"), "Notulensi Baru"])
        : null
    ]));

    var minutesList = st.minutes.filter(function (m) { return m.projectId === project.id; });
    if (minutesList.length === 0) {
      leftCol.appendChild(D.el("div", { className: "empty-state mb-4" }, [
        D.icon("fa-regular fa-file-lines"),
        D.el("p", { text: "Belum ada notulensi rapat untuk proker ini." })
      ]));
    } else {
      var minWrap = D.el("div", { style: { display: "flex", flexDirection: "column", gap: "12px" } });
      minutesList.forEach(function (mn) {
        var author = window.AppStore.getUser(mn.createdBy);
        var actNodes = (mn.actionItems || []).map(function (ai) {
          var already = ai.convertedTaskId ? window.AppStore.getTask(ai.convertedTaskId) : null;
          var creatableDivs = window.AppPerm.getCreatableDivisions(perm, project);
          var canConvert = perm.canCreateTask && (
            perm.projectRoles.indexOf("ketua_proker") !== -1 ||
            creatableDivs.indexOf(ai.division) !== -1
          );
          return D.el("div", { className: "subtask-item", style: { flexWrap: "wrap" } }, [
            D.el("div", { style: { flex: "1", minWidth: "180px" } }, [
              D.el("div", { style: { fontWeight: "500" }, text: ai.text }),
              D.el("div", { className: "text-muted", style: { fontSize: "11px" }, text: "Divisi " + ai.division })
            ]),
            already
              ? D.el("button", {
                  type: "button", className: "btn btn-success btn-xs",
                  text: "Tugas " + already.code,
                  onClick: function () { window.ProjectTasksView.openTaskModal(already.id, rerender); }
                })
              : (canConvert
                  ? D.el("button", {
                      type: "button", className: "btn btn-primary btn-xs",
                      text: "+ Jadikan Tugas",
                      onClick: function () {
                        window.ProjectTasksView.openCreateTaskModal(project, {
                          title: ai.text,
                          division: ai.division,
                          assigneeId: ai.suggestedAssigneeId || "",
                          description: "Tindak lanjut dari notulensi: " + mn.title + " (" + D.formatDateShort(mn.date) + ")"
                        }, function (createdTask) {
                          ai.convertedTaskId = createdTask.id;
                          window.AppStore.logActivity(project.id, "Mengonversi action item notulensi ke tugas " + createdTask.code, ai.text);
                          rerender();
                        });
                      }
                    })
                  : D.el("span", { className: "badge neutral-badge", text: "Belum Jadi Tugas" }))
          ]);
        });

        minWrap.appendChild(D.el("div", { className: "card" }, [
          D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", marginBottom: "6px" } }, [
            D.el("h3", { className: "card-title", text: mn.title }),
            D.el("span", { className: "badge neutral-badge", text: D.formatDateShort(mn.date) })
          ]),
          D.el("div", { className: "text-muted mb-2", style: { fontSize: "11.5px" }, text: "Dicatat oleh " + (author ? author.name : "-") + " • Hadir: " + mn.attendees }),
          D.el("p", { className: "text-secondary mb-3", style: { fontSize: "12.5px", lineHeight: "1.5" }, text: mn.summary }),
          D.el("div", { className: "text-muted mb-2", style: { fontSize: "11px", fontWeight: "700", textTransform: "uppercase" }, text: "Action Items (" + actNodes.length + ")" }),
          D.el("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } }, actNodes)
        ]));
      });
      leftCol.appendChild(minWrap);
    }

    /* Kolom Kanan: Ruang Diskusi Proker & Mention @tag (FR-10, FR-16) */
    var rightCol = D.el("div");
    rightCol.appendChild(D.el("div", { className: "section-header" }, [
      D.el("h2", null, [D.icon("fa-solid fa-at"), "Diskusi & Pengumuman Proker"])
    ]));

    if (perm.canCreateMention) {
      var msgIn = D.el("textarea", {
        id: "disc-input",
        className: "form-control",
        rows: "2",
        placeholder: "Tulis catatan atau gunakan @tag (mis. @" + project.code + "-Acara)..."
      });
      var urgCheck = D.el("input", { type: "checkbox", id: "disc-urgent" });
      var form = D.el("form", {
        className: "card card-compact mb-3",
        onSubmit: function (e) {
          e.preventDefault();
          var text = msgIn.value.trim();
          if (!text) {
            UI.toast("Tuliskan pesan diskusi terlebih dahulu.", "warning");
            return;
          }
          var matches = text.match(/@[A-Za-z0-9_-]+/g) || [];
          var isUrgent = Boolean(perm.canFlagUrgentDiscussion && urgCheck.checked);

          st.discussions.unshift({
            id: window.AppStore.uid("disc"),
            projectId: project.id,
            authorId: user.id,
            text: text,
            tags: matches,
            isUrgent: isUrgent,
            createdAt: window.AppStore.nowIso()
          });

          if (matches.length > 0) {
            var allTargets = [];
            matches.forEach(function (tg) {
              var resolved = window.AppStore.resolveTagTargets(tg, project.id);
              resolved.forEach(function (uid) {
                if (allTargets.indexOf(uid) === -1) { allTargets.push(uid); }
              });
            });
            if (allTargets.length > 0) {
              window.AppStore.createAlert({
                level: "project",
                projectId: project.id,
                targetTab: "diskusi",
                targetTaskId: null,
                targetUserIds: allTargets,
                mentionTag: matches[0],
                severity: isUrgent ? "urgent" : "info",
                title: "Diskusi " + project.shortName + " (" + matches[0] + ")",
                message: text
              });
              UI.toast("Terkirim & notifikasi @tag diteruskan ke " + allTargets.length + " orang!", "success");
            } else {
              UI.toast("Pesan diposting (tag tidak cocok dengan grup/nama manapun).", "info");
            }
          } else {
            UI.toast("Pesan diskusi berhasil diposting.", "success");
          }

          window.AppStore.logActivity(project.id, isUrgent ? "Posting diskusi Urgent" : "Posting diskusi proker", text.slice(0, 45));
          rerender();
        }
      }, [
        msgIn,
        UI.createTagChipBar(msgIn, project.id),
        D.el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "10px", flexWrap: "wrap" } }, [
          perm.canFlagUrgentDiscussion
            ? D.el("label", { className: "checkbox-row", htmlFor: "disc-urgent", style: { fontSize: "12px" } }, [urgCheck, "Tandai [URGENT]"])
            : D.el("span"),
          D.el("button", { type: "submit", className: "btn btn-primary btn-sm" }, [
            D.icon("fa-solid fa-paper-plane"), "Kirim"
          ])
        ])
      ]);
      rightCol.appendChild(form);
    }

    var posts = st.discussions.filter(function (d) { return d.projectId === project.id; });
    if (posts.length === 0) {
      rightCol.appendChild(D.el("div", { className: "empty-state" }, [
        D.icon("fa-regular fa-comments"),
        D.el("p", { text: "Belum ada diskusi tercatat di proker ini." })
      ]));
    } else {
      var list = D.el("div", { className: "mention-list" });
      posts.forEach(function (post) {
        var au = window.AppStore.getUser(post.authorId);
        list.appendChild(D.el("div", { className: "mention-card" + (post.isUrgent ? " urgent" : "") }, [
          UI.avatar(au, "sm"),
          D.el("div", { style: { flex: "1", minWidth: "0" } }, [
            D.el("div", { className: "mention-author" }, [
              D.el("span", { text: au ? au.name : "Pengurus" }),
              post.isUrgent ? D.el("span", { className: "badge red-badge", text: "[URGENT]" }) : null
            ].concat((post.tags || []).map(function (tg) {
              return D.el("span", { className: "badge purple-badge", text: tg });
            }))),
            D.el("div", { className: "mention-quote mt-2", text: post.text }),
            D.el("div", { className: "mention-time", text: D.formatDateTimeShort(post.createdAt) })
          ])
        ]));
      });
      rightCol.appendChild(list);
    }

    container.appendChild(D.el("div", { className: "two-col-even" }, [leftCol, rightCol]));
  }

  return { render: render };
})();