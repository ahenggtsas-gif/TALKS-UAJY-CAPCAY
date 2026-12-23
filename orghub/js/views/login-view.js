/* =========================================
   OrgHub Login / Demo Role Picker (#page-login)
   ========================================= */
window.LoginView = (function () {
  var D = window.AppDom;
  var UI = window.AppUI;

  function render() {
    var root = document.getElementById("page-login");
    if (!root) { return; }
    D.clear(root);

    var st = window.AppStore.getState();
    var cards = st.users.map(function (u) {
      var userProjects = window.AppStore.getUserProjects(u.id);
      var badges = [
        D.el("span", {
          className: "badge " + (u.orgRole !== "reguler" ? "purple-badge" : "neutral-badge"),
          text: D.roleLabel(u.orgRole)
        })
      ];
      userProjects.forEach(function (entry) {
        var label = entry.project.code + ": " + entry.membership.roles.map(function (r) {
          return r === "ketua_proker" ? "Ketua" :
            r === "sekretaris_proker" ? "Sekretaris" :
            r === "bendahara_proker" ? "Bendahara" :
            r === "koordinator" ? "Koor" : "Anggota";
        }).join("&") + " (" + entry.membership.division + ")";
        badges.push(D.el("span", { className: "badge blue-badge", text: label }));
      });
      if (u.orgRole !== "reguler") {
        badges.push(D.el("span", { className: "badge green-badge", text: "Mode Pantau Proker Lain" }));
      }

      return D.el("button", {
        type: "button",
        className: "login-card",
        onClick: function () { window.App.switchAccount(u.id); }
      }, [
        D.el("div", { className: "login-card-top" }, [
          UI.avatar(u, "lg"),
          D.el("div", null, [
            D.el("div", { className: "login-card-name", text: u.name }),
            D.el("div", { className: "login-card-meta", text: "NIM " + u.nim + " • " + u.cohort })
          ])
        ]),
        D.el("div", { className: "login-card-roles" }, badges),
        D.el("p", { className: "login-card-desc", text: u.demoHint || "" }),
        D.el("div", { className: "login-card-cta" }, [
          D.el("span", { text: "Masuk sebagai " + u.name.split(" ")[0] }),
          D.icon("fa-solid fa-arrow-right")
        ])
      ]);
    });

    var shell = D.el("div", { className: "login-shell" }, [
      D.el("div", { className: "login-header" }, [
        D.el("div", { className: "login-brand" }, [
          D.el("div", { className: "brand-icon" }, [D.icon("fa-solid fa-layer-group")]),
          D.el("span", { className: "brand-name", text: "OrgHub" })
        ]),
        D.el("h1", { text: "Pilih Profil Akun Demo" }),
        D.el("p", {
          text: st.meta.orgName + " • Simulasi pusat kendali tugas, jadwal, tautan berkas, notulensi, dan verifikasi reimburse tanpa mengganti WA/Discord."
        })
      ]),
      D.el("div", { className: "login-notice" }, [
        D.icon("fa-solid fa-circle-info"),
        D.el("div", null, [
          D.el("strong", { text: "Mode Prototipe Frontend-Only: " }),
          D.el("span", {
            text: "Ini bukan SSO Google asli. Seluruh perubahan disimpan di localStorage browser perangkat Anda sehingga pengujian SUS paralel oleh banyak responden tidak saling menimpa. Tanggal acuan demo: " + D.formatDateIndo(st.meta.demoToday, true) + "."
          })
        ])
      ]),
      D.el("div", { className: "login-grid" }, cards),
      D.el("div", { className: "login-footer" }, [
        D.el("span", { text: "RBAC disimulasikan di sisi klien (client-side simulation)." }),
        D.el("button", {
          type: "button",
          className: "btn btn-secondary btn-sm",
          onClick: function () { window.App.confirmResetDemo(); }
        }, [D.icon("fa-solid fa-rotate-left"), "Reset Data Demo"])
      ])
    ]);

    root.appendChild(shell);
  }

  return { render: render };
})();
