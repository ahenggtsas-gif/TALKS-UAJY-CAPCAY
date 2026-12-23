/* =========================================
   OrgHub Main Bootstrap & Hash Router
   ========================================= */
window.App = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;
  var lastDeniedMessage = "";
  var pendingNavAction = null;

  function parseRoute() {
    var raw = String(window.location.hash || "").replace(/^#/, "");
    if (raw === "login") {
      return { page: "login" };
    }
    if (raw === "access-denied") {
      return { page: "access-denied" };
    }
    if (!raw || raw === "dashboard") {
      return { page: "dashboard" };
    }
    if (raw === "org-overview") {
      return { page: "org-overview" };
    }
    if (raw === "archive-sop") {
      return { page: "archive-sop" };
    }
    var parts = raw.split("/");
    if (parts[0] === "project" && parts[1]) {
      return {
        page: "project",
        projectId: parts[1],
        tab: parts[2] || "ringkasan"
      };
    }
    return { page: "dashboard" };
  }

  function replaceHashSilent(newHash) {
    if (window.location.hash === newHash) { return; }
    try {
      window.history.replaceState(null, "", newHash);
    } catch (err) {
      /* Abaikan pada lingkungan file:// yang membatasi replaceState */
    }
  }

  function renderAccessDenied(message) {
    var el = document.getElementById("page-access-denied");
    if (!el) { return; }
    D.clear(el);
    el.appendChild(D.el("div", { className: "empty-state", style: { maxWidth: "560px", margin: "40px auto" } }, [
      D.icon("fa-solid fa-shield-halved"),
      D.el("h2", { style: { fontSize: "18px", marginBottom: "6px", color: "var(--text-primary)" }, text: "Akses Dibatasi" }),
      D.el("p", { className: "mb-4", text: message || "Anda tidak terdaftar sebagai panitia pada program kerja ini dan tidak memiliki hak akses pengawasan." }),
      D.el("button", {
        type: "button", className: "btn btn-primary", text: "Kembali ke Beranda",
        onClick: function () { navigate("#dashboard"); }
      })
    ]));
  }

  function denyAccess(message) {
    pendingNavAction = null;
    lastDeniedMessage = message || "";
    replaceHashSilent("#access-denied");
    showSection("page-access-denied");
    renderAccessDenied(lastDeniedMessage);
  }

  function showSection(id) {
    var sections = document.querySelectorAll(".tab-content");
    for (var i = 0; i < sections.length; i += 1) {
      sections[i].classList.remove("active");
    }
    var target = document.getElementById(id);
    if (target) { target.classList.add("active"); }
  }

  function consumePostRenderAction(route, proj) {
    if (!pendingNavAction) { return; }
    var act = pendingNavAction;
    pendingNavAction = null;

    if (act.type === "openTask" && route.page === "project" && proj) {
      var task = window.AppStore.getTask(act.taskId);
      if (task && task.projectId === proj.id) {
        window.ProjectTasksView.openTaskModal(task.id, function () { refresh(); });
      } else {
        UI.toast("Tugas terkait sudah tidak tersedia atau telah dihapus.", "warning");
      }
      return;
    }

    if (act.type === "openCreateProject" && route.page === "org-overview") {
      if (window.OrgView && window.OrgView.openCreateProjectModal) {
        window.OrgView.openCreateProjectModal();
      }
    }
  }

  function refresh() {
    var user = window.AppStore.getCurrentUser();
    var loginPage = document.getElementById("page-login");
    var appContainer = document.getElementById("app-container");

    if (!user) {
      pendingNavAction = null;
      replaceHashSilent("#login");
      if (loginPage) { loginPage.classList.remove("is-hidden"); }
      if (appContainer) { appContainer.classList.add("is-hidden"); }
      window.LoginView.render();
      return;
    }

    if (loginPage) { loginPage.classList.add("is-hidden"); }
    if (appContainer) { appContainer.classList.remove("is-hidden"); }

    var route = parseRoute();
    if (route.page === "login") {
      replaceHashSilent("#dashboard");
      route = { page: "dashboard" };
    }

    UI.renderSidebar(route);
    UI.renderTopbar();
    UI.renderBanners(route);

    if (route.page === "access-denied") {
      showSection("page-access-denied");
      renderAccessDenied(lastDeniedMessage);
      return;
    }

    if (route.page === "dashboard") {
      showSection("page-dashboard");
      window.DashboardView.render();
      return;
    }

    if (route.page === "org-overview") {
      if (user.orgRole === "reguler") {
        denyAccess("Halaman Pengawasan Organisasi hanya tersedia untuk BPH Inti (Ketua, Sekretaris, dan Bendahara Org).");
      } else {
        showSection("page-org-overview");
        window.OrgView.render();
        consumePostRenderAction(route, null);
      }
      return;
    }

    if (route.page === "archive-sop") {
      showSection("page-archive-sop");
      window.ArchiveView.render();
      return;
    }

    if (route.page === "project") {
      var proj = window.AppStore.getProject(route.projectId);
      if (!proj) {
        denyAccess("Program kerja yang Anda tuju tidak ditemukan.");
        return;
      }
      var perm = window.AppPerm.resolve(user, proj.id, window.AppStore.getState().memberships);
      if (!perm.canViewProject) {
        denyAccess("Anda bukan anggota panitia " + proj.name + " dan bukan BPH Inti. Akses ke proker ini dibatasi.");
        return;
      }
      showSection("page-project");
      window.ProjectView.render(proj.id, route.tab);
      consumePostRenderAction(route, proj);
      return;
    }

    showSection("page-dashboard");
    window.DashboardView.render();
  }

  function navigate(hash, opts) {
    if (opts && opts.openTaskId) {
      pendingNavAction = { type: "openTask", taskId: opts.openTaskId };
    } else if (opts && opts.openCreateProject) {
      pendingNavAction = { type: "openCreateProject" };
    } else {
      pendingNavAction = null;
    }

    if (window.location.hash === hash) {
      UI.closeModal();
      refresh();
    } else {
      window.location.hash = hash;
    }
    window.scrollTo(0, 0);
  }

  function getAlertDestinationLabel(alertObj, user) {
    if (!alertObj) { return "Lihat Detail"; }
    if (alertObj.projectId) {
      var tab = alertObj.targetTab;
      if (!tab) {
        tab = alertObj.targetTaskId ? "tugas" : "diskusi";
      }
      if (alertObj.targetTaskId) {
        return "Buka Detail Tugas";
      }
      if (tab === "tugas") { return "Buka Tab Tugas"; }
      if (tab === "keuangan") { return "Buka Tab Keuangan"; }
      if (tab === "kalender") { return "Buka Tab Kalender"; }
      if (tab === "vault") { return "Buka File Vault"; }
      if (tab === "diskusi") { return "Buka Tab Diskusi"; }
      if (tab === "ringkasan") { return "Buka Ringkasan Proker"; }
    }
    if (alertObj.level === "org" && user && user.orgRole !== "reguler") {
      return "Buka Pengawasan Org";
    }
    return "Lihat Detail Mention";
  }

  function openAlertTarget(alertObj) {
    var user = window.AppStore.getCurrentUser();
    if (!user || !alertObj) { return; }

    window.AppStore.markAlertRead(alertObj.id, user.id);

    if (alertObj.projectId) {
      var proj = window.AppStore.getProject(alertObj.projectId);
      if (!proj) {
        denyAccess("Program kerja terkait notifikasi ini tidak ditemukan.");
        return;
      }
      var perm = window.AppPerm.resolve(user, proj.id, window.AppStore.getState().memberships);
      if (!perm.canViewProject) {
        denyAccess("Anda tidak lagi memiliki akses ke proker " + proj.name + ".");
        return;
      }
      var validTabs = ["ringkasan", "tugas", "kalender", "vault", "keuangan", "diskusi"];
      var tab = alertObj.targetTab;
      if (validTabs.indexOf(tab) === -1) {
        if (alertObj.targetTaskId) {
          tab = "tugas";
        } else {
          tab = "diskusi";
        }
      }
      var navOpts = alertObj.targetTaskId ? { openTaskId: alertObj.targetTaskId } : null;
      navigate("#project/" + alertObj.projectId + "/" + tab, navOpts);
      return;
    }

    if (alertObj.level === "org" && user.orgRole !== "reguler") {
      navigate("#org-overview");
      return;
    }

    /* Mention lintas-proker / individu tanpa projectId spesifik -> buka modal detail aman */
    var author = window.AppStore.getUser(alertObj.authorId);
    var modalBody = D.el("div", null, [
      D.el("div", { className: "task-badges-row mb-3" }, [
        alertObj.severity === "urgent" ? D.el("span", { className: "badge red-badge", text: "[URGENT]" }) : D.el("span", { className: "badge blue-badge", text: "Notifikasi" }),
        alertObj.mentionTag ? D.el("span", { className: "badge purple-badge", text: alertObj.mentionTag }) : null
      ]),
      D.el("p", { className: "text-muted mb-2", style: { fontSize: "12px" }, text: "Dari " + (author ? author.name : "Pengurus") + " • " + D.formatDateTimeShort(alertObj.createdAt) }),
      D.el("div", { className: "card card-compact", style: { fontSize: "13px", lineHeight: "1.55", color: "var(--text-primary)" }, text: alertObj.message || "-" })
    ]);
    refresh();
    UI.openModal({
      title: alertObj.title || "Detail Mention",
      subtitle: alertObj.level === "org" ? "Pengumuman Tingkat Organisasi" : "Mention Cepat Satu Arah",
      size: "sm",
      bodyNode: modalBody,
      footerNodes: [
        D.el("button", { type: "button", className: "btn btn-primary", text: "Tutup", onClick: UI.closeModal })
      ]
    });
  }

  /* Wajib reset hash ke #dashboard saat ganti akun agar tidak mentok Access Denied */
  function switchAccount(userId) {
    if (!window.AppStore.setCurrentUserId(userId)) { return; }
    var u = window.AppStore.getCurrentUser();
    pendingNavAction = null;
    UI.closeModal();
    UI.toggleDrawer(false);
    window.location.hash = "#dashboard";
    refresh();
    if (u) {
      UI.toast("Masuk sebagai " + u.name + " (" + D.roleLabel(u.orgRole) + ").", "success");
    }
  }

  function logout() {
    pendingNavAction = null;
    UI.closeModal();
    UI.toggleDrawer(false);
    window.AppStore.logout();
    window.location.hash = "#login";
    refresh();
  }

  function confirmResetDemo() {
    UI.confirmDialog({
      title: "Reset Data Demo?",
      message: "Seluruh perubahan lokal Anda (tugas baru, status, notulensi, reimburse, dokumen, & alert) akan dikembalikan ke data awal.",
      confirmLabel: "Ya, Reset Semua Data",
      danger: true,
      onConfirm: function () {
        window.AppStore.resetDemo();
        UI.toast("Data simulasi berhasil dikembalikan ke kondisi awal.", "info");
        refresh();
      }
    });
  }

  function boot() {
    window.AppStore.init();
    window.addEventListener("hashchange", function () {
      UI.closeModal();
      refresh();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        UI.closeModal();
        UI.toggleDrawer(false);
      }
    });
    refresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  return {
    navigate: navigate,
    refresh: refresh,
    switchAccount: switchAccount,
    logout: logout,
    confirmResetDemo: confirmResetDemo,
    openAlertTarget: openAlertTarget,
    getAlertDestinationLabel: getAlertDestinationLabel
  };
})();
