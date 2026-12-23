/* =========================================
   OrgHub Client-Side Store (localStorage + @tag + Auto Reminders)
   ========================================= */
window.AppStore = (function () {
  var STATE_KEY = "orgapp_state_v2";
  var USER_KEY = "orgapp_current_user_v2";
  var state = null;
  var currentUserId = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function validateState(obj) {
    return Boolean(
      obj &&
      obj.meta &&
      Array.isArray(obj.users) &&
      Array.isArray(obj.projects) &&
      Array.isArray(obj.memberships) &&
      Array.isArray(obj.tasks) &&
      Array.isArray(obj.events) &&
      Array.isArray(obj.documents) &&
      Array.isArray(obj.reimbursements) &&
      Array.isArray(obj.alerts) &&
      Array.isArray(obj.activityLogs) &&
      Array.isArray(obj.minutes) &&
      Array.isArray(obj.discussions)
    );
  }

  function init() {
    try {
      var raw = window.localStorage.getItem(STATE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (validateState(parsed) && parsed.meta.schemaVersion === window.APP_SEED.meta.schemaVersion) {
          state = parsed;
        }
      }
    } catch (err) {
      state = null;
    }

    if (!state) {
      state = deepClone(window.APP_SEED);
      save();
    }

    try {
      var savedUser = window.localStorage.getItem(USER_KEY);
      if (savedUser && getUser(savedUser)) {
        currentUserId = savedUser;
      }
    } catch (err2) {
      currentUserId = null;
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (err) {
      /* Abaikan jika kuota localStorage penuh / mode privat dibatasi */
    }
  }

  function resetDemo() {
    state = deepClone(window.APP_SEED);
    save();
    if (currentUserId && !getUser(currentUserId)) {
      logout();
    }
  }

  function getState() {
    if (!state) { init(); }
    return state;
  }

  function getCurrentUserId() {
    return currentUserId;
  }

  function getCurrentUser() {
    return currentUserId ? getUser(currentUserId) : null;
  }

  function setCurrentUserId(userId) {
    if (!getUser(userId)) { return false; }
    currentUserId = userId;
    try {
      window.localStorage.setItem(USER_KEY, userId);
    } catch (err) {
      /* Abaikan */
    }
    return true;
  }

  function logout() {
    currentUserId = null;
    try {
      window.localStorage.removeItem(USER_KEY);
    } catch (err) {
      /* Abaikan */
    }
  }

  function uid(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function nowIso() {
    var d = new Date();
    var p = window.AppDom.pad2;
    return (
      state.meta.demoToday +
      "T" +
      p(d.getHours()) +
      ":" +
      p(d.getMinutes()) +
      ":" +
      p(d.getSeconds())
    );
  }

  function getUser(id) {
    var list = getState().users;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) { return list[i]; }
    }
    return null;
  }

  function getProject(id) {
    var list = getState().projects;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) { return list[i]; }
    }
    return null;
  }

  function getTask(id) {
    var list = getState().tasks;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) { return list[i]; }
    }
    return null;
  }

  function getDoc(id) {
    var list = getState().documents;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) { return list[i]; }
    }
    return null;
  }

  function getReimburse(id) {
    var list = getState().reimbursements;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) { return list[i]; }
    }
    return null;
  }

  function getMembership(userId, projectId) {
    var list = getState().memberships;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].userId === userId && list[i].projectId === projectId) {
        return list[i];
      }
    }
    return null;
  }

  function getProjectMembers(projectId) {
    var ms = getState().memberships;
    var out = [];
    for (var i = 0; i < ms.length; i += 1) {
      if (ms[i].projectId === projectId) {
        var u = getUser(ms[i].userId);
        if (u) {
          out.push({
            membership: ms[i],
            user: u
          });
        }
      }
    }
    return out;
  }

  function getUserProjects(userId) {
    var ms = getState().memberships;
    var out = [];
    for (var i = 0; i < ms.length; i += 1) {
      if (ms[i].userId === userId) {
        var p = getProject(ms[i].projectId);
        if (p) {
          out.push({ project: p, membership: ms[i] });
        }
      }
    }
    return out;
  }

  function getOversightProjects(userId) {
    var u = getUser(userId);
    if (!u || u.orgRole === "reguler") { return []; }
    var projects = getState().projects;
    var out = [];
    for (var i = 0; i < projects.length; i += 1) {
      if (!getMembership(userId, projects[i].id)) {
        out.push(projects[i]);
      }
    }
    return out;
  }

  function getAccessibleProjects(userId) {
    var u = getUser(userId);
    if (!u) { return []; }
    if (u.orgRole !== "reguler") { return getState().projects.slice(); }
    var mine = getUserProjects(userId);
    return mine.map(function (x) { return x.project; });
  }

  /* FR-24: Hitung beban tugas aktif PJ */
  function getActiveTaskCount(userId, projectId) {
    var tasks = getState().tasks;
    var count = 0;
    for (var i = 0; i < tasks.length; i += 1) {
      var t = tasks[i];
      if (t.assigneeId === userId && t.status !== "done") {
        if (!projectId || t.projectId === projectId) {
          count += 1;
        }
      }
    }
    return count;
  }

  /* Audit Trail (FR-21) */
  function logActivity(projectId, action, targetLabel) {
    var actor = getCurrentUser();
    getState().activityLogs.unshift({
      id: uid("lg"),
      projectId: projectId || null,
      actorId: actor ? actor.id : "u1",
      action: action,
      targetLabel: targetLabel || "-",
      timestamp: nowIso()
    });
    if (getState().activityLogs.length > 200) {
      getState().activityLogs.length = 200;
    }
    save();
  }

  /* Pembuat kode tugas berikutnya untuk proker */
  function nextTaskCode(projectId) {
    var proj = getProject(projectId);
    var prefix = proj ? proj.code.slice(0, 2).toUpperCase() : "TK";
    var tasks = getState().tasks.filter(function (t) { return t.projectId === projectId; });
    var maxNum = 0;
    for (var i = 0; i < tasks.length; i += 1) {
      var m = String(tasks[i].code || "").match(/(\d+)$/);
      if (m) {
        var n = parseInt(m[1], 10);
        if (n > maxNum) { maxNum = n; }
      }
    }
    return prefix + "-" + window.AppDom.pad2(maxNum + 1);
  }

  /* Hitung ringkasan progres proyek */
  function getProjectStats(projectId) {
    var tasks = getState().tasks.filter(function (t) { return t.projectId === projectId; });
    var today = getState().meta.demoToday;
    var total = tasks.length;
    var done = 0;
    var inProgress = 0;
    var review = 0;
    var overdue = 0;
    var h1 = 0;
    for (var i = 0; i < tasks.length; i += 1) {
      var t = tasks[i];
      if (t.status === "done") {
        done += 1;
      } else {
        if (t.status === "in_progress") { inProgress += 1; }
        if (t.status === "review") { review += 1; }
        var info = window.AppDom.deadlineInfo(t.dueDate, today, t.status);
        if (info.isOverdue) { overdue += 1; }
        else if (info.diff <= 1) { h1 += 1; }
      }
    }
    var pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      total: total,
      done: done,
      inProgress: inProgress,
      review: review,
      overdue: overdue,
      h1: h1,
      pct: pct
    };
  }

  /* Daftar @tag role ganda & individu (FR-10, scoped RBAC bila userId diisi) */
  function getAvailableTags(projectId, userId) {
    var st = getState();
    var tags = [];
    var actor = userId ? getUser(userId) : null;
    var accessibleProjects = actor ? getAccessibleProjects(actor.id) : st.projects;

    function uniqueIds(arr) {
      var map = {};
      var out = [];
      for (var i = 0; i < arr.length; i += 1) {
        if (arr[i] && !map[arr[i]]) {
          map[arr[i]] = true;
          out.push(arr[i]);
        }
      }
      return out;
    }

    /* Tag tingkat organisasi */
    var bphIds = st.users.filter(function (u) { return u.orgRole !== "reguler"; }).map(function (u) { return u.id; });
    var koorIds = st.memberships.filter(function (m) { return m.roles.indexOf("koordinator") !== -1; }).map(function (m) { return m.userId; });
    var allUserIds = st.users.map(function (u) { return u.id; });

    tags.push({ tag: "@BPH-Inti", label: "BPH Inti Organisasi", projectId: null, targetUserIds: uniqueIds(bphIds) });
    tags.push({ tag: "@Semua-Koor", label: "Seluruh Koordinator Divisi", projectId: null, targetUserIds: uniqueIds(koorIds) });
    tags.push({ tag: "@Semua-Pengurus", label: "Semua Akun Organisasi", projectId: null, targetUserIds: uniqueIds(allUserIds) });

    var scopedProjects = projectId
      ? accessibleProjects.filter(function (p) { return p.id === projectId; })
      : accessibleProjects;
    for (var pi = 0; pi < scopedProjects.length; pi += 1) {
      var p = scopedProjects[pi];
      var members = getProjectMembers(p.id);
      tags.push({
        tag: "@" + p.code + "-Semua",
        label: "Semua panitia " + p.shortName,
        projectId: p.id,
        targetUserIds: uniqueIds(members.map(function (x) { return x.user.id; }))
      });

      var divMap = {};
      for (var mi = 0; mi < members.length; mi += 1) {
        var div = members[mi].membership.division;
        if (!divMap[div]) { divMap[div] = []; }
        divMap[div].push(members[mi].user.id);
      }
      var divs = Object.keys(divMap);
      for (var di = 0; di < divs.length; di += 1) {
        var dName = divs[di];
        tags.push({
          tag: "@" + p.code + "-" + dName,
          label: "Divisi " + dName + " (" + p.shortName + ")",
          projectId: p.id,
          targetUserIds: uniqueIds(divMap[dName])
        });
      }

      /* Role shortcut per project */
      var sekIds = members.filter(function (x) { return x.membership.roles.indexOf("sekretaris_proker") !== -1; }).map(function (x) { return x.user.id; });
      if (sekIds.length > 0) {
        tags.push({
          tag: "@" + p.code + "-Sekretaris",
          label: "Sekretaris " + p.shortName,
          projectId: p.id,
          targetUserIds: uniqueIds(sekIds)
        });
      }
    }

    /* Tag individu */
    for (var ui = 0; ui < st.users.length; ui += 1) {
      var u = st.users[ui];
      var firstName = u.name.split(" ")[0];
      tags.push({
        tag: "@" + firstName,
        label: u.name + " (" + window.AppDom.roleLabel(u.orgRole) + ")",
        projectId: null,
        targetUserIds: [u.id]
      });
    }

    return tags;
  }

  function resolveTagMeta(rawTag, projectId, userId) {
    var needle = String(rawTag || "").trim().toLowerCase();
    if (!needle) { return null; }
    if (needle.charAt(0) !== "@") { needle = "@" + needle; }
    var allTags = getAvailableTags(null, userId || null);
    for (var i = 0; i < allTags.length; i += 1) {
      if (allTags[i].tag.toLowerCase() === needle) {
        return {
          tag: allTags[i].tag,
          projectId: allTags[i].projectId || null,
          targetUserIds: allTags[i].targetUserIds.slice()
        };
      }
    }
    if (projectId) {
      var scoped = getAvailableTags(projectId, userId || null);
      for (var j = 0; j < scoped.length; j += 1) {
        if (scoped[j].tag.toLowerCase() === needle) {
          return {
            tag: scoped[j].tag,
            projectId: scoped[j].projectId || projectId,
            targetUserIds: scoped[j].targetUserIds.slice()
          };
        }
      }
    }
    return null;
  }

  function resolveTagTargets(rawTag, projectId) {
    var meta = resolveTagMeta(rawTag, projectId, null);
    if (meta) {
      return meta.targetUserIds;
    }
    return [];
  }

  function createAlert(payload) {
    var author = getCurrentUser();
    var alertObj = {
      id: uid("al"),
      level: payload.level || "project",
      projectId: payload.projectId || null,
      targetTab: payload.targetTab || null,
      targetTaskId: payload.targetTaskId || null,
      authorId: author ? author.id : "u1",
      targetUserIds: payload.targetUserIds || [],
      mentionTag: payload.mentionTag || "",
      severity: payload.severity || "info",
      title: payload.title || "Notifikasi",
      message: payload.message || "",
      readBy: [],
      createdAt: nowIso()
    };
    getState().alerts.unshift(alertObj);
    save();
    return alertObj;
  }

  function markAlertRead(alertId, userId) {
    var alerts = getState().alerts;
    for (var i = 0; i < alerts.length; i += 1) {
      if (alerts[i].id === alertId) {
        if (alerts[i].readBy.indexOf(userId) === -1) {
          alerts[i].readBy.push(userId);
          save();
        }
        return;
      }
    }
  }

  function markAllAlertsRead(userId) {
    var alerts = getUserAlerts(userId);
    var changed = false;
    for (var i = 0; i < alerts.length; i += 1) {
      if (alerts[i].readBy.indexOf(userId) === -1) {
        alerts[i].readBy.push(userId);
        changed = true;
      }
    }
    if (changed) { save(); }
  }

  function isAlertForUser(a, userId) {
    var hasTargets = Array.isArray(a.targetUserIds) && a.targetUserIds.length > 0;
    if (a.level === "org") {
      if (!hasTargets) { return true; }
      return a.targetUserIds.indexOf(userId) !== -1 || a.authorId === userId;
    }
    return hasTargets && a.targetUserIds.indexOf(userId) !== -1;
  }

  function getUserAlerts(userId) {
    var alerts = getState().alerts;
    var out = [];
    for (var i = 0; i < alerts.length; i += 1) {
      var a = alerts[i];
      if (isAlertForUser(a, userId)) {
        out.push(a);
      }
    }
    return out;
  }

  function getActiveOrgBannerAlert(userId) {
    var alerts = getState().alerts;
    for (var i = 0; i < alerts.length; i += 1) {
      var a = alerts[i];
      if (a.level === "org" && a.severity === "urgent" && isAlertForUser(a, userId) && a.readBy.indexOf(userId) === -1) {
        return a;
      }
    }
    return null;
  }

  /* FR-09: Pengingat berjenjang H-7 / H-3 / H-1 / Terlambat ke seluruh pihak terkait */
  function getAutoDeadlineAlerts(user) {
    if (!user) { return []; }
    var st = getState();
    var today = st.meta.demoToday;
    var out = [];
    for (var i = 0; i < st.tasks.length; i += 1) {
      var t = st.tasks[i];
      if (t.status === "done") { continue; }
      var info = window.AppDom.deadlineInfo(t.dueDate, today, t.status);
      if (info.diff > 7) { continue; }

      var ms = getMembership(user.id, t.projectId);
      var isAssignee = t.assigneeId === user.id;
      var isStakeholder = false;
      if (ms) {
        if (
          ms.roles.indexOf("ketua_proker") !== -1 ||
          ms.roles.indexOf("sekretaris_proker") !== -1 ||
          (ms.roles.indexOf("koordinator") !== -1 && ms.division === t.division) ||
          (ms.roles.indexOf("bendahara_proker") !== -1 && t.division === "Keuangan")
        ) {
          isStakeholder = true;
        }
      } else if (user.orgRole !== "reguler" && info.diff <= 1) {
        isStakeholder = true;
      }

      if (!isAssignee && !isStakeholder) { continue; }
      var proj = getProject(t.projectId);
      out.push({
        id: "auto-" + t.id,
        taskId: t.id,
        projectId: t.projectId,
        projectName: proj ? proj.shortName : t.projectId,
        code: t.code,
        title: t.title,
        dueDate: t.dueDate,
        label: info.label,
        severity: info.diff <= 1 ? "urgent" : "info",
        diff: info.diff,
        isMine: isAssignee
      });
    }
    out.sort(function (a, b) { return a.diff - b.diff; });
    return out;
  }

  return {
    STATE_KEY: STATE_KEY,
    USER_KEY: USER_KEY,
    init: init,
    save: save,
    resetDemo: resetDemo,
    getState: getState,
    getCurrentUserId: getCurrentUserId,
    getCurrentUser: getCurrentUser,
    setCurrentUserId: setCurrentUserId,
    logout: logout,
    uid: uid,
    nowIso: nowIso,
    getUser: getUser,
    getProject: getProject,
    getTask: getTask,
    getDoc: getDoc,
    getReimburse: getReimburse,
    getMembership: getMembership,
    getProjectMembers: getProjectMembers,
    getUserProjects: getUserProjects,
    getOversightProjects: getOversightProjects,
    getAccessibleProjects: getAccessibleProjects,
    getActiveTaskCount: getActiveTaskCount,
    logActivity: logActivity,
    nextTaskCode: nextTaskCode,
    getProjectStats: getProjectStats,
    getAvailableTags: getAvailableTags,
    resolveTagMeta: resolveTagMeta,
    resolveTagTargets: resolveTagTargets,
    createAlert: createAlert,
    markAlertRead: markAlertRead,
    markAllAlertsRead: markAllAlertsRead,
    getUserAlerts: getUserAlerts,
    getActiveOrgBannerAlert: getActiveOrgBannerAlert,
    getAutoDeadlineAlerts: getAutoDeadlineAlerts
  };
})();
