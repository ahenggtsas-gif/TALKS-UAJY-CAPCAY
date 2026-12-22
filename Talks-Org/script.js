(function () {
  var STORAGE_KEY = "publish_sus_demo_v1";
  var DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var MONTH_NAMES = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  var MONTH_SHORT = [
    "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
    "JUL", "AGU", "SEP", "OKT", "NOV", "DES"
  ];

  var state = null;
  var activeProjectId = null;
  var toastTimer = null;
  var calendarController = null;

  function cloneSeed() {
    return JSON.parse(JSON.stringify(window.SEED_DATA));
  }

  function loadState() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        // Abaikan jika storage diblokir
      }
      // Bersihkan ?reset=1 dari URL agar refresh berikutnya tidak menghapus progres responden
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    }

    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.projects) && parsed.calendarEvents) {
          return parsed;
        }
      }
    } catch (err) {
      // Abaikan error parse / storage diblokir
    }

    var fresh = cloneSeed();
    saveState(fresh);
    return fresh;
  }

  function saveState(nextState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState || state));
    } catch (err) {
      // Abaikan jika kuota penuh atau diblokir
    }
  }

  function getCurrentRole() {
    return (state.roles && state.roles[state.currentRole]) || state.roles.admin;
  }

  function isReadOnlyMode() {
    return !getCurrentRole().canEdit;
  }

  function clearChildren(el) {
    if (!el) return;
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function showToast(message) {
    var toastEl = document.getElementById("toast");
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove("is-hidden");
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toastEl.classList.add("is-hidden");
    }, 2600);
  }

  function formatIndonesianDate(dateObj) {
    return (
      DAY_NAMES[dateObj.getDay()] +
      ", " +
      dateObj.getDate() +
      " " +
      MONTH_NAMES[dateObj.getMonth()] +
      " " +
      dateObj.getFullYear()
    );
  }

  function getProjectStats(project) {
    var total = project.tasks.length;
    var done = 0;
    for (var i = 0; i < total; i += 1) {
      if (project.tasks[i].done) done += 1;
    }
    var percent = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total: total, done: done, percent: percent };
  }

  function getGlobalStats() {
    var completed = 0;
    var pending = 0;
    var highPending = 0;
    for (var i = 0; i < state.projects.length; i += 1) {
      var tasks = state.projects[i].tasks;
      for (var j = 0; j < tasks.length; j += 1) {
        if (tasks[j].done) {
          completed += 1;
        } else {
          pending += 1;
          if (tasks[j].priority === "high") highPending += 1;
        }
      }
    }
    return {
      completed: completed,
      pending: pending,
      highPending: highPending,
      projects: state.projects.length
    };
  }

  function findProject(projectId) {
    for (var i = 0; i < state.projects.length; i += 1) {
      if (state.projects[i].id === projectId) {
        return state.projects[i];
      }
    }
    return null;
  }

  function getBadgeClass(color) {
    if (color === "blue") return "blue-badge";
    if (color === "green") return "green-badge";
    return "purple-badge";
  }

  // Banner alert & mode pantau
  function applyWorkspaceBanners(appState, permission) {
    var urgentBanner = document.getElementById("org-urgent-banner");
    var oversightBanner = document.getElementById("oversight-banner");

    if (urgentBanner) {
      var hasUrgent = Boolean(appState && appState.activeOrgAlert);
      urgentBanner.classList.toggle("is-hidden", !hasUrgent);
    }

    if (oversightBanner) {
      var showReadOnly = Boolean(permission && permission.showOversightBanner);
      oversightBanner.classList.toggle("is-hidden", !showReadOnly);
    }
  }

  function syncRoleAndReadOnly() {
    var role = getCurrentRole();
    var profileAvatar = document.getElementById("profile-avatar");
    var profileName = document.getElementById("profile-name");
    var profileRole = document.getElementById("profile-role");
    var topbarAvatar = document.getElementById("topbar-avatar");
    var toggleRoleBtn = document.getElementById("btn-toggle-role");
    var greetingEl = document.getElementById("dashboard-greeting");

    if (profileAvatar) profileAvatar.textContent = role.initial;
    if (profileName) profileName.textContent = role.name;
    if (profileRole) profileRole.textContent = role.roleLabel;
    if (topbarAvatar) {
      topbarAvatar.textContent = role.initial;
      topbarAvatar.className = "avatar avatar-sm " + role.avatarClass;
    }
    if (toggleRoleBtn) {
      toggleRoleBtn.textContent = role.canEdit ? "Mode Pantau" : "Mode Admin";
    }
    if (greetingEl) {
      greetingEl.textContent = "Selamat Datang Kembali, " + role.firstName + "!";
    }

    applyWorkspaceBanners(state, role);

    var readOnly = isReadOnlyMode();
    var lockPairs = [
      { inputs: ["new-proj-name", "new-proj-category", "new-proj-color", "new-proj-desc", "create-project-btn"], note: "create-readonly-note" },
      { inputs: ["new-task-title", "new-task-priority", "add-task-btn"], note: "task-readonly-note" }
    ];

    lockPairs.forEach(function (pair) {
      pair.inputs.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.disabled = readOnly;
      });
      var noteEl = document.getElementById(pair.note);
      if (noteEl) noteEl.classList.toggle("is-hidden", !readOnly);
    });

    if (calendarController && calendarController.syncReadOnly) {
      calendarController.syncReadOnly(readOnly);
    }
  }

  // Navigasi tab / <section>
  function switchTab(targetId, projectId) {
    var tabContents = document.querySelectorAll(".tab-content");
    var navItems = document.querySelectorAll(".menu-item, .project-item");

    tabContents.forEach(function (content) {
      content.classList.remove("active");
    });

    var activeContent = document.getElementById(targetId);
    if (activeContent) {
      activeContent.classList.add("active");
    }

    navItems.forEach(function (nav) {
      nav.classList.remove("active");
      if (targetId === "page-project-detail" && projectId) {
        if (nav.getAttribute("data-project-id") === projectId) {
          nav.classList.add("active");
        }
      } else if (nav.getAttribute("data-target") === targetId) {
        nav.classList.add("active");
      }
    });

    hideDropdowns();
    window.scrollTo(0, 0);
  }

  function openProject(projectId) {
    var project = findProject(projectId);
    if (!project) return;
    activeProjectId = projectId;
    renderProjectDetail(project);
    switchTab("page-project-detail", projectId);
  }

  function hideDropdowns() {
    var searchResults = document.getElementById("search-results");
    var notifDropdown = document.getElementById("notif-dropdown");
    if (searchResults) searchResults.classList.add("is-hidden");
    if (notifDropdown) notifDropdown.classList.add("is-hidden");
  }

  // Render sidebar projects
  function renderSidebarProjects() {
    var listEl = document.getElementById("sidebar-project-list");
    if (!listEl) return;
    clearChildren(listEl);

    state.projects.forEach(function (proj) {
      var li = document.createElement("li");
      var link = document.createElement("a");
      link.href = "#";
      link.className = "project-item";
      link.setAttribute("data-project-id", proj.id);
      if (activeProjectId === proj.id && document.getElementById("page-project-detail").classList.contains("active")) {
        link.classList.add("active");
      }

      var dot = document.createElement("span");
      dot.className = "dot " + proj.color;

      var span = document.createElement("span");
      span.textContent = proj.name;

      link.appendChild(dot);
      link.appendChild(span);
      link.addEventListener("click", function (e) {
        e.preventDefault();
        openProject(proj.id);
      });

      li.appendChild(link);
      listEl.appendChild(li);
    });
  }

  // Komponen task card interaktif
  function createTaskCard(project, task, metaText) {
    var card = document.createElement("div");
    card.className = "task-card" + (task.done ? " completed" : "") + (isReadOnlyMode() ? " is-readonly" : "");

    var left = document.createElement("div");
    left.className = "task-left";

    var checkbox = document.createElement("div");
    checkbox.className = "checkbox" + (task.done ? " checked" : "");
    if (task.done) {
      var checkIcon = document.createElement("i");
      checkIcon.className = "fa-solid fa-check";
      checkbox.appendChild(checkIcon);
    }

    var textWrap = document.createElement("div");
    var titleEl = document.createElement("div");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;

    var metaEl = document.createElement("div");
    metaEl.className = "task-meta";
    metaEl.textContent = metaText;

    textWrap.appendChild(titleEl);
    textWrap.appendChild(metaEl);
    left.appendChild(checkbox);
    left.appendChild(textWrap);
    card.appendChild(left);

    if (!task.done) {
      var dot = document.createElement("span");
      dot.className = "priority-dot " + (task.priority === "high" ? "red" : task.priority === "medium" ? "yellow" : "green");
      dot.title = task.priority.toUpperCase() + " Priority";
      card.appendChild(dot);
    }

    card.addEventListener("click", function () {
      if (isReadOnlyMode()) {
        showToast("Mode Pantau aktif: status tugas dikunci.");
        return;
      }
      task.done = !task.done;
      saveState();
      renderDashboard();
      renderProjectsGrid();
      if (activeProjectId === project.id) {
        renderProjectDetail(project);
      }
    });

    return card;
  }

  // Render Dashboard
  function renderDashboard() {
    var dateEl = document.getElementById("dashboard-date");
    if (dateEl) {
      dateEl.textContent = formatIndonesianDate(new Date());
    }

    var stats = getGlobalStats();
    document.getElementById("stat-completed").textContent = String(stats.completed);
    document.getElementById("stat-completed-sub").textContent = "dari " + (stats.completed + stats.pending) + " total tugas";
    document.getElementById("stat-projects").textContent = String(stats.projects);
    document.getElementById("stat-projects-sub").textContent = "Klik menu Projects untuk detail";
    document.getElementById("stat-pending").textContent = String(stats.pending);
    document.getElementById("stat-pending-sub").textContent = stats.highPending + " prioritas tinggi";

    var taskListEl = document.getElementById("dashboard-task-list");
    if (taskListEl) {
      clearChildren(taskListEl);
      var shown = 0;
      state.projects.forEach(function (proj) {
        proj.tasks.forEach(function (task) {
          if (task.showOnDashboard) {
            var meta = proj.name + " • " + (task.done ? "Selesai" : task.due);
            taskListEl.appendChild(createTaskCard(proj, task, meta));
            shown += 1;
          }
        });
      });
      if (shown === 0) {
        var empty = document.createElement("p");
        empty.className = "stat-sub";
        empty.textContent = "Belum ada tugas yang dijadwalkan hari ini.";
        taskListEl.appendChild(empty);
      }
    }

    var mentionCountEl = document.getElementById("mention-count");
    var mentionListEl = document.getElementById("dashboard-mention-list");
    if (mentionCountEl) {
      mentionCountEl.textContent = String(state.mentions.length);
    }
    if (mentionListEl) {
      clearChildren(mentionListEl);
      state.mentions.forEach(function (m) {
        var card = document.createElement("div");
        card.className = "mention-card";

        var avatar = document.createElement("div");
        avatar.className = "avatar avatar-md " + m.avatarClass;
        avatar.textContent = m.initial;

        var body = document.createElement("div");
        var author = document.createElement("div");
        author.className = "mention-author";
        author.textContent = m.author;

        var context = document.createElement("div");
        context.className = "mention-context";
        context.appendChild(document.createTextNode("menyebut kamu di "));
        var link = document.createElement("a");
        link.href = "#";
        link.textContent = m.projectName;
        link.addEventListener("click", function (e) {
          e.preventDefault();
          openProject(m.projectId);
        });
        context.appendChild(link);

        var quote = document.createElement("div");
        quote.className = "mention-quote";
        quote.textContent = m.quote;

        var time = document.createElement("div");
        time.className = "mention-time";
        time.textContent = m.time;

        body.appendChild(author);
        body.appendChild(context);
        body.appendChild(quote);
        body.appendChild(time);

        card.appendChild(avatar);
        card.appendChild(body);
        mentionListEl.appendChild(card);
      });
    }
  }

  // Render All Projects Grid
  function renderProjectsGrid() {
    var gridEl = document.getElementById("projects-grid");
    if (!gridEl) return;
    clearChildren(gridEl);

    state.projects.forEach(function (proj) {
      var stats = getProjectStats(proj);
      var card = document.createElement("div");
      card.className = "stat-card project-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");

      var badge = document.createElement("div");
      badge.className = "project-badge " + getBadgeClass(proj.color);
      badge.textContent = proj.category;

      var title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = proj.name;

      var sub = document.createElement("p");
      sub.className = "stat-sub";
      sub.textContent =
        "Progress: " +
        stats.percent +
        "% (" +
        stats.done +
        "/" +
        stats.total +
        " tugas) • " +
        proj.memberCount +
        " Anggota";

      var bar = document.createElement("div");
      bar.className = "progress-bar";
      var fill = document.createElement("div");
      fill.className = "progress-fill " + proj.color;
      fill.style.width = stats.percent + "%";
      bar.appendChild(fill);

      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(sub);
      card.appendChild(bar);

      card.addEventListener("click", function () {
        openProject(proj.id);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProject(proj.id);
        }
      });

      gridEl.appendChild(card);
    });
  }

  // Render Detail Proyek
  function renderProjectDetail(project) {
    var stats = getProjectStats(project);
    var dot = document.getElementById("detail-project-dot");
    var nameEl = document.getElementById("detail-project-name");
    var descEl = document.getElementById("detail-project-desc");
    var metaEl = document.getElementById("detail-project-meta");
    var progressEl = document.getElementById("detail-project-progress");
    var listEl = document.getElementById("detail-task-list");

    dot.className = "dot " + project.color;
    nameEl.textContent = project.name;
    descEl.textContent = project.description;
    metaEl.textContent =
      project.category +
      " • " +
      project.memberCount +
      " Anggota • Progress " +
      stats.percent +
      "% (" +
      stats.done +
      "/" +
      stats.total +
      " selesai)";
    progressEl.className = "progress-fill " + project.color;
    progressEl.style.width = stats.percent + "%";

    clearChildren(listEl);
    if (project.tasks.length === 0) {
      var empty = document.createElement("div");
      empty.className = "stat-card";
      empty.textContent = "Belum ada tugas di proyek ini. Tambahkan lewat form di bawah.";
      listEl.appendChild(empty);
      return;
    }

    project.tasks.forEach(function (task) {
      var meta = (task.done ? "Completed • " : "Assigned to ") + task.assignee + " • " + (task.done ? "Selesai" : task.due);
      listEl.appendChild(createTaskCard(project, task, meta));
    });
  }

  // Render Members
  function renderMembers() {
    var listEl = document.getElementById("members-list");
    if (!listEl) return;
    clearChildren(listEl);

    state.members.forEach(function (m) {
      var card = document.createElement("div");
      card.className = "mention-card";

      var avatar = document.createElement("div");
      avatar.className = "avatar avatar-md " + m.avatarClass;
      avatar.textContent = m.initial;

      var body = document.createElement("div");
      var nameRow = document.createElement("div");
      nameRow.className = "mention-author";
      nameRow.appendChild(document.createTextNode(m.name + " "));
      if (m.badge) {
        var badge = document.createElement("span");
        badge.className = "badge-count";
        badge.textContent = m.badge;
        nameRow.appendChild(badge);
      }

      var ctx = document.createElement("div");
      ctx.className = "mention-context";
      ctx.textContent = m.role + " • " + m.email;

      body.appendChild(nameRow);
      body.appendChild(ctx);
      card.appendChild(avatar);
      card.appendChild(body);
      listEl.appendChild(card);
    });
  }

  // Render Templates (klik untuk isi form Create New Project)
  function renderTemplates() {
    var gridEl = document.getElementById("templates-grid");
    if (!gridEl) return;
    clearChildren(gridEl);

    state.templates.forEach(function (tpl) {
      var card = document.createElement("div");
      card.className = "stat-card project-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");

      var badge = document.createElement("div");
      badge.className = "project-badge " + getBadgeClass(tpl.color);
      badge.textContent = tpl.category;

      var title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = tpl.title;

      var desc = document.createElement("p");
      desc.className = "stat-sub";
      desc.textContent = tpl.description;

      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(desc);

      card.addEventListener("click", function () {
        var nameInput = document.getElementById("new-proj-name");
        var catInput = document.getElementById("new-proj-category");
        var colorInput = document.getElementById("new-proj-color");
        var descInput = document.getElementById("new-proj-desc");
        if (nameInput) nameInput.value = tpl.title + " Baru";
        if (catInput) catInput.value = tpl.category;
        if (colorInput) colorInput.value = tpl.color;
        if (descInput) descInput.value = tpl.description;
        switchTab("page-create");
        showToast('Template "' + tpl.title + '" diterapkan.');
      });

      gridEl.appendChild(card);
    });
  }

  // Render Notifications
  function renderNotifications() {
    var listEl = document.getElementById("notif-list");
    var dotEl = document.getElementById("notif-dot");
    if (dotEl) {
      dotEl.classList.toggle("is-hidden", Boolean(state.notificationsRead));
    }
    if (!listEl) return;
    clearChildren(listEl);

    state.notifications.forEach(function (n) {
      var li = document.createElement("li");
      li.className = "notif-item";
      var title = document.createElement("div");
      title.className = "notif-title";
      title.textContent = n.title;
      var meta = document.createElement("div");
      meta.className = "notif-meta";
      meta.textContent = n.meta;
      li.appendChild(title);
      li.appendChild(meta);
      li.addEventListener("click", function () {
        if (n.targetProjectId) {
          openProject(n.targetProjectId);
        } else if (n.targetTab) {
          switchTab(n.targetTab);
        }
      });
      listEl.appendChild(li);
    });
  }

  // Global Search
  function initSearch() {
    var input = document.getElementById("global-search");
    var resultsEl = document.getElementById("search-results");
    if (!input || !resultsEl) return;

    input.addEventListener("input", function () {
      var query = input.value.trim().toLowerCase();
      clearChildren(resultsEl);

      if (!query) {
        resultsEl.classList.add("is-hidden");
        return;
      }

      var matches = [];

      state.projects.forEach(function (proj) {
        if (proj.name.toLowerCase().indexOf(query) !== -1 || proj.category.toLowerCase().indexOf(query) !== -1) {
          matches.push({
            type: "Project",
            label: proj.name,
            sub: proj.category,
            action: function () { openProject(proj.id); }
          });
        }
        proj.tasks.forEach(function (task) {
          if (task.title.toLowerCase().indexOf(query) !== -1) {
            matches.push({
              type: "Task",
              label: task.title,
              sub: proj.name,
              action: function () { openProject(proj.id); }
            });
          }
        });
      });

      state.members.forEach(function (m) {
        if (m.name.toLowerCase().indexOf(query) !== -1 || m.email.toLowerCase().indexOf(query) !== -1) {
          matches.push({
            type: "Member",
            label: m.name,
            sub: m.role,
            action: function () { switchTab("page-members"); }
          });
        }
      });

      resultsEl.classList.remove("is-hidden");
      if (matches.length === 0) {
        var empty = document.createElement("div");
        empty.className = "search-empty";
        empty.textContent = "Tidak ada hasil untuk \"" + input.value.trim() + "\".";
        resultsEl.appendChild(empty);
        return;
      }

      matches.slice(0, 8).forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-item";

        var left = document.createElement("div");
        var label = document.createElement("div");
        label.className = "search-result-label";
        label.textContent = item.label;
        var sub = document.createElement("div");
        sub.className = "search-result-sub";
        sub.textContent = item.sub;
        left.appendChild(label);
        left.appendChild(sub);

        var tag = document.createElement("span");
        tag.className = "badge-count";
        tag.textContent = item.type;

        btn.appendChild(left);
        btn.appendChild(tag);
        btn.addEventListener("click", function () {
          input.value = "";
          resultsEl.classList.add("is-hidden");
          item.action();
        });
        resultsEl.appendChild(btn);
      });
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        resultsEl.classList.add("is-hidden");
      }
    });
  }

  // Kalender interaktif tersinkronisasi dengan daftar agenda terdekat & localStorage
  function initWorkspaceCalendar() {
    var gridEl = document.getElementById("calendar-days");
    var monthLabelEl = document.getElementById("calendar-month-label");
    var selectedLabelEl = document.getElementById("calendar-selected-label");
    var listEl = document.getElementById("calendar-event-list");
    var upcomingEl = document.getElementById("upcoming-events-list");
    var formEl = document.getElementById("calendar-event-form");
    var titleInput = document.getElementById("cal-event-title");
    var tagSelect = document.getElementById("cal-event-tag");
    var addBtn = document.getElementById("cal-add-btn");
    var noteEl = document.getElementById("cal-readonly-note");
    var prevBtn = document.getElementById("cal-prev-month");
    var nextBtn = document.getElementById("cal-next-month");
    var todayBtn = document.getElementById("cal-today");

    if (!gridEl || !monthLabelEl || !listEl) return null;

    function pad2(num) {
      return num < 10 ? "0" + num : String(num);
    }

    function toKey(dateObj) {
      return dateObj.getFullYear() + "-" + pad2(dateObj.getMonth() + 1) + "-" + pad2(dateObj.getDate());
    }

    var now = new Date();
    var viewYear = now.getFullYear();
    var viewMonth = now.getMonth();
    var selectedKey = toKey(now);

    function syncReadOnly(forceReadOnly) {
      var readOnly = typeof forceReadOnly === "boolean" ? forceReadOnly : isReadOnlyMode();
      if (addBtn) addBtn.disabled = readOnly;
      if (titleInput) titleInput.disabled = readOnly;
      if (tagSelect) tagSelect.disabled = readOnly;
      if (noteEl) noteEl.classList.toggle("is-hidden", !readOnly);
    }

    function renderUpcomingList() {
      if (!upcomingEl) return;
      clearChildren(upcomingEl);
      var keys = Object.keys(state.calendarEvents).sort();

      keys.forEach(function (dateKey) {
        var parts = dateKey.split("-");
        var dayStr = parts[2];
        var monthIdx = parseInt(parts[1], 10) - 1;
        var items = state.calendarEvents[dateKey] || [];

        items.forEach(function (ev) {
          var card = document.createElement("div");
          card.className = "task-card";

          var left = document.createElement("div");
          left.className = "task-left";

          var dateBox = document.createElement("div");
          dateBox.className = "date-box";
          var strong = document.createElement("strong");
          strong.textContent = dayStr;
          var span = document.createElement("span");
          span.textContent = MONTH_SHORT[monthIdx] || "";
          dateBox.appendChild(strong);
          dateBox.appendChild(span);

          var info = document.createElement("div");
          var title = document.createElement("div");
          title.className = "task-title";
          title.textContent = ev.title;
          var meta = document.createElement("div");
          meta.className = "task-meta";
          meta.textContent = ev.time || "Agenda lokal";
          info.appendChild(title);
          info.appendChild(meta);

          left.appendChild(dateBox);
          left.appendChild(info);

          var badge = document.createElement("span");
          badge.className = "badge-count";
          badge.textContent = ev.tag;

          card.appendChild(left);
          card.appendChild(badge);
          card.addEventListener("click", function () {
            viewYear = parseInt(parts[0], 10);
            viewMonth = monthIdx;
            selectedKey = dateKey;
            renderCalendar();
          });

          upcomingEl.appendChild(card);
        });
      });
    }

    function renderAgenda() {
      selectedLabelEl.textContent = "Agenda " + selectedKey;
      clearChildren(listEl);

      var items = state.calendarEvents[selectedKey] || [];
      if (items.length === 0) {
        var emptyLi = document.createElement("li");
        emptyLi.className = "calendar-event-item";
        emptyLi.textContent = "Belum ada agenda pada tanggal ini.";
        listEl.appendChild(emptyLi);
        return;
      }

      items.forEach(function (ev) {
        var li = document.createElement("li");
        li.className = "calendar-event-item";
        li.textContent = "[" + ev.tag + "] " + ev.title;
        listEl.appendChild(li);
      });
    }

    function renderCalendar() {
      monthLabelEl.textContent = MONTH_NAMES[viewMonth] + " " + viewYear;
      clearChildren(gridEl);

      var firstDay = new Date(viewYear, viewMonth, 1).getDay();
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      var todayKey = toKey(new Date());

      for (var pad = 0; pad < firstDay; pad += 1) {
        var emptyCell = document.createElement("div");
        emptyCell.className = "cal-day is-muted";
        gridEl.appendChild(emptyCell);
      }

      for (var day = 1; day <= daysInMonth; day += 1) {
        var cellDate = new Date(viewYear, viewMonth, day);
        var key = toKey(cellDate);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-day";
        if (key === todayKey) btn.classList.add("is-today");
        if (key === selectedKey) btn.classList.add("is-selected");

        var numSpan = document.createElement("span");
        numSpan.textContent = String(day);
        btn.appendChild(numSpan);

        if (state.calendarEvents[key] && state.calendarEvents[key].length > 0) {
          var dot = document.createElement("span");
          dot.className = "cal-dot";
          btn.appendChild(dot);
        }

        (function (chosenKey) {
          btn.addEventListener("click", function () {
            selectedKey = chosenKey;
            renderCalendar();
          });
        })(key);

        gridEl.appendChild(btn);
      }

      renderAgenda();
      renderUpcomingList();
      syncReadOnly();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        viewMonth -= 1;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        }
        renderCalendar();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        viewMonth += 1;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
        renderCalendar();
      });
    }

    if (todayBtn) {
      todayBtn.addEventListener("click", function () {
        var t = new Date();
        viewYear = t.getFullYear();
        viewMonth = t.getMonth();
        selectedKey = toKey(t);
        renderCalendar();
      });
    }

    if (formEl) {
      formEl.addEventListener("submit", function (e) {
        e.preventDefault();
        if (isReadOnlyMode()) {
          showToast("Mode Pantau aktif: penambahan agenda dikunci.");
          return;
        }
        var title = titleInput ? titleInput.value.trim() : "";
        if (!title) {
          showToast("Silakan isi judul agenda terlebih dahulu.");
          return;
        }
        if (!state.calendarEvents[selectedKey]) {
          state.calendarEvents[selectedKey] = [];
        }
        state.calendarEvents[selectedKey].push({
          title: title,
          time: "Agenda lokal",
          tag: tagSelect ? tagSelect.value : "rapat"
        });
        saveState();
        titleInput.value = "";
        renderCalendar();
        showToast('Agenda "' + title + '" ditambahkan.');
      });
    }

    renderCalendar();
    return {
      render: renderCalendar,
      syncReadOnly: syncReadOnly
    };
  }

  function renderAll() {
    renderSidebarProjects();
    renderDashboard();
    renderProjectsGrid();
    renderMembers();
    renderTemplates();
    renderNotifications();
    if (activeProjectId) {
      var activeProj = findProject(activeProjectId);
      if (activeProj) renderProjectDetail(activeProj);
    }
    if (calendarController) {
      calendarController.render();
    }
    syncRoleAndReadOnly();
  }

  document.addEventListener("DOMContentLoaded", function () {
    state = loadState();
    calendarController = initWorkspaceCalendar();
    renderAll();
    initSearch();

    // Navigasi semua elemen yang memakai data-target
    document.querySelectorAll("[data-target]").forEach(function (trigger) {
      trigger.addEventListener("click", function (e) {
        e.preventDefault();
        var targetId = this.getAttribute("data-target");
        switchTab(targetId);
      });
    });

    // Notification dropdown toggle
    var notifBtn = document.getElementById("btn-notification");
    var notifDropdown = document.getElementById("notif-dropdown");
    if (notifBtn && notifDropdown) {
      notifBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = notifDropdown.classList.contains("is-hidden");
        hideDropdowns();
        if (willOpen) {
          notifDropdown.classList.remove("is-hidden");
          state.notificationsRead = true;
          saveState();
          var dot = document.getElementById("notif-dot");
          if (dot) dot.classList.add("is-hidden");
        }
      });
    }

    // Tutup dropdown saat klik di luar
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".search-box") && !e.target.closest(".topbar-actions")) {
        hideDropdowns();
      }
    });

    // Tombol ganti peran (Admin <-> Sekretaris Mode Pantau)
    var toggleRoleBtn = document.getElementById("btn-toggle-role");
    if (toggleRoleBtn) {
      toggleRoleBtn.addEventListener("click", function () {
        state.currentRole = state.currentRole === "admin" ? "oversight" : "admin";
        saveState();
        syncRoleAndReadOnly();
        renderDashboard();
        if (activeProjectId) {
          var proj = findProject(activeProjectId);
          if (proj) renderProjectDetail(proj);
        }
        showToast("Berpindah ke peran: " + getCurrentRole().name);
      });
    }

    // Tombol Reset Demo untuk membersihkan state antar responden SUS
    var resetBtn = document.getElementById("btn-reset-demo");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (window.confirm("Reset seluruh data demo kembali ke kondisi awal?")) {
          state = cloneSeed();
          activeProjectId = null;
          saveState(state);
          renderAll();
          switchTab("page-dashboard");
          showToast("Data demo berhasil direset.");
        }
      });
    }

    // Form Create New Project (menyimpan ke state + localStorage + sidebar + All Projects)
    var createForm = document.getElementById("create-project-form");
    if (createForm) {
      createForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (isReadOnlyMode()) {
          showToast("Mode Pantau aktif: pembuatan proyek dikunci.");
          return;
        }
        var nameInput = document.getElementById("new-proj-name");
        var catInput = document.getElementById("new-proj-category");
        var colorInput = document.getElementById("new-proj-color");
        var descInput = document.getElementById("new-proj-desc");
        var projName = nameInput.value.trim();

        if (!projName) {
          showToast("Silakan isi nama proyek terlebih dahulu.");
          return;
        }

        var newProj = {
          id: "proj-" + Date.now(),
          name: projName,
          category: catInput ? catInput.value : "Event",
          color: colorInput ? colorInput.value : "purple",
          memberCount: 1,
          description: descInput && descInput.value.trim() ? descInput.value.trim() : "Proyek baru dibuat pada sesi demo.",
          tasks: []
        };

        state.projects.push(newProj);
        saveState();
        createForm.reset();
        renderAll();
        switchTab("page-projects");
        showToast('Proyek "' + projName + '" berhasil dibuat!');
      });
    }

    // Form Tambah Tugas di dalam Detail Proyek
    var addTaskForm = document.getElementById("add-task-form");
    if (addTaskForm) {
      addTaskForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (isReadOnlyMode()) {
          showToast("Mode Pantau aktif: penambahan tugas dikunci.");
          return;
        }
        var project = findProject(activeProjectId);
        if (!project) return;
        var titleInput = document.getElementById("new-task-title");
        var prioInput = document.getElementById("new-task-priority");
        var title = titleInput.value.trim();

        if (!title) {
          showToast("Silakan isi judul tugas terlebih dahulu.");
          return;
        }

        project.tasks.push({
          id: "t-" + Date.now(),
          title: title,
          due: "Segera",
          assignee: getCurrentRole().name,
          priority: prioInput ? prioInput.value : "medium",
          done: false,
          showOnDashboard: true
        });

        saveState();
        addTaskForm.reset();
        renderDashboard();
        renderProjectsGrid();
        renderProjectDetail(project);
        showToast('Tugas "' + title + '" ditambahkan.');
      });
    }

    // Form Contact Us
    var contactForm = document.getElementById("contact-form");
    if (contactForm) {
      contactForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var subject = document.getElementById("contact-subject").value.trim();
        var msg = document.getElementById("contact-message").value.trim();
        if (!subject || !msg) {
          showToast("Silakan lengkapi subjek dan pesan.");
          return;
        }
        contactForm.reset();
        showToast("Pesan berhasil dikirim!");
      });
    }
  });
})();