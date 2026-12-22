/* =========================================
   OrgHub Main Bootstrap & Hash Router
   ========================================= */
window.App = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  function parseRoute() {
    var raw = String(window.location.hash || "").replace(/^#/, "");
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

  function renderAccessDenied(message) {
    var el = document.getElementById("page-access-denied");
    if (!el) { return; }
    D.clear(el);
    el.appendChild(D.el("div", { className: "empty-state", style: { maxWidth: "560px", margin: "40px auto" } }, [
      D.icon("fa-solid fa-shield-halved"),
      D.el("h2", { style: { fontSize: "18px", marginBottom: "6px", color: "var(--text-primary)" }, text: "Akses Ditolak" }),
      D.el("p", { className: "mb-4", text: message || "Anda tidak terdaftar sebagai panitia pada program kerja ini dan tidak memiliki hak akses pengawasan." }),
      D.el("button", {
        type: "button", className: "btn btn-primary", text: "Kembali ke Beranda",
        onClick: function () { navigate("#dashboard"); }
      })
    ]));
  }

  function showSection(id) {
    var sections = document.querySelectorAll(".tab-content");
    for (var i = 0; i < sections.length; i += 1) {
      sections[i].classList.remove("active");
    }
    var target = document.getElementById(id);
    if (target) { target.classList.add("active"); }
  }

  function refresh() {
    var user = window.AppStore.getCurrentUser();
    var loginPage = document.getElementById("page-login");
    var appContainer = document.getElementById("app-container");

    if (!user) {
      if (loginPage) { loginPage.classList.remove("is-hidden"); }
      if (appContainer) { appContainer.classList.add("is-hidden"); }
      window.LoginView.render();
      return;
    }

    if (loginPage) { loginPage.classList.add("is-hidden"); }
    if (appContainer) { appContainer.classList.remove("is-hidden"); }

    var route = parseRoute();
    UI.renderSidebar(route);
    UI.renderTopbar();
    UI.renderBanners(route);

    if (route.page === "dashboard") {
      showSection("page-dashboard");
      window.DashboardView.render();
      return;
    }

    if (route.page === "org-overview") {
      if (user.orgRole === "reguler") {
        showSection("page-access-denied");
        renderAccessDenied("Halaman Pengawasan Organisasi hanya tersedia untuk BPH Inti (Ketua, Sekretaris, dan Bendahara Org).");
      } else {
        showSection("page-org-overview");
        window.OrgView.render();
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
        showSection("page-access-denied");
        renderAccessDenied("Program kerja yang Anda tuju tidak ditemukan.");
        return;
      }
      var perm = window.AppPerm.resolve(user, proj.id, window.AppStore.getState().memberships);
      if (!perm.canViewProject) {
        showSection("page-access-denied");
        renderAccessDenied("Anda bukan anggota panitia " + proj.name + " dan bukan BPH Inti. Akses ke proker ini dibatasi.");
        return;
      }
      showSection("page-project");
      window.ProjectView.render(proj.id, route.tab);
      return;
    }

    showSection("page-dashboard");
    window.DashboardView.render();
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      refresh();
    } else {
      window.location.hash = hash;
    }
    window.scrollTo(0, 0);
  }

  /* Wajib reset hash ke #dashboard saat ganti akun agar tidak mentok Access Denied */
  function switchAccount(userId) {
    if (!window.AppStore.setCurrentUserId(userId)) { return; }
    var u = window.AppStore.getCurrentUser();
    UI.closeModal();
    UI.toggleDrawer(false);
    window.location.hash = "#dashboard";
    refresh();
    if (u) {
      UI.toast("Masuk sebagai " + u.name + " (" + D.roleLabel(u.orgRole) + ").", "success");
    }
  }

  function logout() {
    UI.closeModal();
    UI.toggleDrawer(false);
    window.AppStore.logout();
    window.location.hash = "";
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
    confirmResetDemo: confirmResetDemo
  };
})();
