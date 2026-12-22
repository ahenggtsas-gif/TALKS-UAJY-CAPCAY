/* =========================================
   OrgHub DOM & Formatting Helpers
   Aman tanpa innerHTML (createElement + textContent)
   ========================================= */
window.AppDom = (function () {
  var MONTHS_LONG = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  var MONTHS_SHORT = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];
  var WEEKDAYS_LONG = [
    "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"
  ];

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i += 1) {
        var k = keys[i];
        var val = attrs[k];
        if (val === null || val === undefined || val === false) {
          continue;
        }
        if (k === "className") {
          node.className = String(val);
        } else if (k === "text") {
          node.textContent = String(val);
        } else if (k === "value") {
          node.value = String(val);
        } else if (k === "style" && typeof val === "object") {
          var sk = Object.keys(val);
          for (var j = 0; j < sk.length; j += 1) {
            node.style[sk[j]] = String(val[sk[j]]);
          }
        } else if (k.indexOf("on") === 0 && typeof val === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), val);
        } else if (
          k === "disabled" ||
          k === "checked" ||
          k === "selected" ||
          k === "required" ||
          k === "readOnly" ||
          k === "multiple"
        ) {
          node[k] = true;
          if (k === "readOnly") {
            node.setAttribute("readonly", "readonly");
          } else {
            node.setAttribute(k.toLowerCase(), k.toLowerCase());
          }
        } else if (k === "draggable") {
          node.setAttribute("draggable", val ? "true" : "false");
        } else if (k === "htmlFor" || k === "for") {
          node.setAttribute("for", String(val));
        } else {
          node.setAttribute(k, String(val));
        }
      }
    }
    if (children) {
      var list = Array.isArray(children) ? children : [children];
      for (var c = 0; c < list.length; c += 1) {
        var child = list[c];
        if (child === null || child === undefined || child === false) {
          continue;
        }
        node.appendChild(
          typeof child === "string" || typeof child === "number"
            ? document.createTextNode(String(child))
            : child
        );
      }
    }
    return node;
  }

  function icon(cls, title) {
    return el("i", {
      className: cls,
      "aria-hidden": "true",
      title: title || null
    });
  }

  function clear(node) {
    if (!node) { return; }
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function isValidHttpUrl(url) {
    if (!url) { return false; }
    var trimmed = String(url).trim();
    return /^https?:\/\/[^\s]+\.[^\s]+/i.test(trimmed);
  }

  function safeUrl(url) {
    return isValidHttpUrl(url) ? String(url).trim() : "#";
  }

  function formatRupiah(amount) {
    var num = Number(amount) || 0;
    var neg = num < 0;
    var str = String(Math.round(Math.abs(num)));
    var formatted = str.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "-Rp" : "Rp") + formatted;
  }

  function pad2(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function parseDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") { return null; }
    var parts = dateStr.split("-");
    if (parts.length !== 3) { return null; }
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) { return null; }
    return new Date(Date.UTC(y, m - 1, d));
  }

  function toDateKey(dateObj) {
    return (
      dateObj.getFullYear() +
      "-" +
      pad2(dateObj.getMonth() + 1) +
      "-" +
      pad2(dateObj.getDate())
    );
  }

  function daysDiff(fromDateStr, toDateStr) {
    var d1 = parseDate(fromDateStr);
    var d2 = parseDate(toDateStr);
    if (!d1 || !d2) { return 0; }
    return Math.round((d2.getTime() - d1.getTime()) / 86400000);
  }

  function formatDateIndo(dateStr, withWeekday) {
    var d = parseDate(dateStr);
    if (!d) { return dateStr || "-"; }
    var text =
      d.getUTCDate() +
      " " +
      MONTHS_LONG[d.getUTCMonth()] +
      " " +
      d.getUTCFullYear();
    if (withWeekday) {
      return WEEKDAYS_LONG[d.getUTCDay()] + ", " + text;
    }
    return text;
  }

  function formatDateShort(dateStr) {
    var d = parseDate(dateStr);
    if (!d) { return dateStr || "-"; }
    return d.getUTCDate() + " " + MONTHS_SHORT[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }

  function formatDateDayMonth(dateStr) {
    var d = parseDate(dateStr);
    if (!d) { return { day: "-", mon: "-" }; }
    return {
      day: pad2(d.getUTCDate()),
      mon: MONTHS_SHORT[d.getUTCMonth()]
    };
  }

  function formatDateTimeShort(isoStr) {
    if (!isoStr) { return "-"; }
    var s = String(isoStr);
    var datePart = s.slice(0, 10);
    var timePart = s.length >= 16 ? s.slice(11, 16) : "";
    return timePart ? formatDateShort(datePart) + ", " + timePart : formatDateShort(datePart);
  }

  function getMonthName(monthIndex) {
    return MONTHS_LONG[monthIndex] || "";
  }

  function deadlineInfo(dueDateStr, demoTodayStr, status) {
    var diff = daysDiff(demoTodayStr, dueDateStr);
    if (status === "done") {
      return {
        diff: diff,
        label: "Selesai",
        severity: "done",
        isOverdue: false,
        isSoon: false
      };
    }
    if (diff < 0) {
      return {
        diff: diff,
        label: "TERLAMBAT (" + Math.abs(diff) + "h)",
        severity: "overdue",
        isOverdue: true,
        isSoon: true
      };
    }
    if (diff === 0) {
      return {
        diff: 0,
        label: "HARI INI",
        severity: "urgent",
        isOverdue: false,
        isSoon: true
      };
    }
    if (diff === 1) {
      return {
        diff: 1,
        label: "H-1",
        severity: "urgent",
        isOverdue: false,
        isSoon: true
      };
    }
    if (diff <= 3) {
      return {
        diff: diff,
        label: "H-" + diff,
        severity: "high",
        isOverdue: false,
        isSoon: true
      };
    }
    if (diff <= 7) {
      return {
        diff: diff,
        label: "H-" + diff,
        severity: "warn",
        isOverdue: false,
        isSoon: true
      };
    }
    return {
      diff: diff,
      label: "H-" + diff,
      severity: "normal",
      isOverdue: false,
      isSoon: false
    };
  }

  function statusLabel(status) {
    var map = {
      todo: "Belum Dikerjakan",
      in_progress: "Sedang Dikerjakan",
      review: "Menunggu Review",
      revision: "Revisi",
      done: "Selesai"
    };
    return map[status] || status;
  }

  function priorityLabel(priority) {
    var map = {
      normal: "Biasa",
      tinggi: "Tinggi",
      urgent: "Urgent"
    };
    return map[priority] || priority;
  }

  function reimburseStatusLabel(status) {
    var map = {
      diajukan: "Diajukan",
      dicek: "Sedang Dicek",
      revisi: "Revisi",
      cair: "Disetujui / Cair"
    };
    return map[status] || status;
  }

  function roleLabel(role) {
    var map = {
      ketua_org: "Ketua Org",
      sekretaris_org: "Sekretaris Org",
      bendahara_org: "Bendahara Org",
      reguler: "Pengurus",
      ketua_proker: "Ketua Proker",
      sekretaris_proker: "Sekretaris Proker",
      bendahara_proker: "Bendahara Proker",
      koordinator: "Koordinator",
      anggota: "Anggota"
    };
    return map[role] || role;
  }

  function commitmentLabel(status) {
    var map = {
      menunggu: "Menunggu Konfirmasi",
      sanggup: "Sanggup",
      kendala: "Ada Kendala"
    };
    return map[status] || status;
  }

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function levenshtein(a, b) {
    var m = a.length;
    var n = b.length;
    if (m === 0) { return n; }
    if (n === 0) { return m; }
    var dp = [];
    for (var i = 0; i <= m; i += 1) {
      dp[i] = [i];
    }
    for (var j = 1; j <= n; j += 1) {
      dp[0][j] = j;
    }
    for (var r = 1; r <= m; r += 1) {
      for (var c = 1; c <= n; c += 1) {
        var cost = a.charAt(r - 1) === b.charAt(c - 1) ? 0 : 1;
        dp[r][c] = Math.min(
          dp[r - 1][c] + 1,
          dp[r][c - 1] + 1,
          dp[r - 1][c - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  function findSimilarTitles(inputTitle, existingTitles) {
    var norm = normalizeText(inputTitle);
    if (norm.length < 4) { return []; }
    var inputWords = norm.split(" ").filter(Boolean);
    var hits = [];

    for (var i = 0; i < existingTitles.length; i += 1) {
      var orig = existingTitles[i];
      var other = normalizeText(orig);
      if (!other) { continue; }

      if (other === norm) {
        hits.push({ title: orig, reason: "duplikat persis" });
        continue;
      }
      if (norm.length >= 6 && (other.indexOf(norm) !== -1 || norm.indexOf(other) !== -1)) {
        hits.push({ title: orig, reason: "sangat mirip" });
        continue;
      }
      var maxLen = Math.max(norm.length, other.length);
      var dist = levenshtein(norm, other);
      if (maxLen > 0 && (1 - dist / maxLen) >= 0.72) {
        hits.push({ title: orig, reason: "kemungkinan typo / duplikat" });
        continue;
      }
      if (inputWords.length >= 2) {
        var otherWords = other.split(" ").filter(Boolean);
        var shared = 0;
        for (var w = 0; w < inputWords.length; w += 1) {
          if (inputWords[w].length >= 3 && otherWords.indexOf(inputWords[w]) !== -1) {
            shared += 1;
          }
        }
        var unionSize = inputWords.length + otherWords.length - shared;
        if (unionSize > 0 && (shared / unionSize) >= 0.6) {
          hits.push({ title: orig, reason: "kata kunci serupa" });
        }
      }
    }
    return hits.slice(0, 3);
  }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/);
    if (parts.length === 0 || !parts[0]) { return "?"; }
    if (parts.length === 1) { return parts[0].charAt(0).toUpperCase(); }
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  return {
    el: el,
    icon: icon,
    clear: clear,
    isValidHttpUrl: isValidHttpUrl,
    safeUrl: safeUrl,
    formatRupiah: formatRupiah,
    pad2: pad2,
    parseDate: parseDate,
    toDateKey: toDateKey,
    daysDiff: daysDiff,
    formatDateIndo: formatDateIndo,
    formatDateShort: formatDateShort,
    formatDateDayMonth: formatDateDayMonth,
    formatDateTimeShort: formatDateTimeShort,
    getMonthName: getMonthName,
    deadlineInfo: deadlineInfo,
    statusLabel: statusLabel,
    priorityLabel: priorityLabel,
    reimburseStatusLabel: reimburseStatusLabel,
    roleLabel: roleLabel,
    commitmentLabel: commitmentLabel,
    normalizeText: normalizeText,
    findSimilarTitles: findSimilarTitles,
    initials: initials
  };
})();
