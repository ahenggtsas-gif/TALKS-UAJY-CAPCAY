/* =========================================
   OrgHub Two-Layer RBAC Engine
   Menegakkan seluruh aturan Q1-Q8 + anti-self-approval + eskalasi.
   Catatan (NFR-12): Simulasi sisi klien (bukan otorisasi server produksi).
   ========================================= */
window.AppPerm = (function () {
  function hasAny(list, targetRoles) {
    if (!Array.isArray(list)) { return false; }
    for (var i = 0; i < list.length; i += 1) {
      if (targetRoles.indexOf(list[i]) !== -1) { return true; }
    }
    return false;
  }

  function hasBendaharaProker(projectId, memberships) {
    for (var i = 0; i < memberships.length; i += 1) {
      if (
        memberships[i].projectId === projectId &&
        memberships[i].roles.indexOf("bendahara_proker") !== -1
      ) {
        return true;
      }
    }
    return false;
  }

  function getUserMembership(userId, projectId, memberships) {
    for (var i = 0; i < memberships.length; i += 1) {
      if (memberships[i].userId === userId && memberships[i].projectId === projectId) {
        return memberships[i];
      }
    }
    return null;
  }

  function resolve(user, projectId, memberships) {
    if (!user) {
      return { accessMode: "ditolak", canViewProject: false, projectRoles: [] };
    }
    var entry = getUserMembership(user.id, projectId, memberships || []);
    var pRoles = entry ? entry.roles.slice() : [];
    var orgRole = user.orgRole || "reguler";
    var isBphInti = orgRole !== "reguler";
    var isMember = pRoles.length > 0;

    return {
      orgRole: orgRole,
      projectId: projectId,
      projectRoles: pRoles,
      division: entry ? entry.division : null,
      isBphInti: isBphInti,
      isMember: isMember,
      accessMode: isMember ? "pelaksana" : (isBphInti ? "pantau" : "ditolak"),
      showOversightBanner: !isMember && isBphInti,

      /* Lapis 1: Organisasi */
      canViewAllProjects: isBphInti,
      canManageProjectsAndRoles: orgRole === "ketua_org",
      canPostOrgAlert: orgRole === "ketua_org",
      canManageOrgTemplates: orgRole === "sekretaris_org",
      canArchiveDoc: orgRole === "sekretaris_org", /* Q5: tetap aktif walau Mode Pantau */
      canViewOrgFinance: isBphInti,

      /* Lapis 2: Proker */
      canViewProject: isMember || isBphInti,
      canViewCrossDivFull: isBphInti || hasAny(pRoles, ["ketua_proker", "sekretaris_proker", "koordinator"]),
      canViewCrossDivProgress: isBphInti || hasAny(pRoles, ["ketua_proker", "sekretaris_proker", "koordinator", "bendahara_proker"]),
      canCreateTask: hasAny(pRoles, ["ketua_proker", "koordinator", "sekretaris_proker"]),
      canViewSubtaskBase: hasAny(pRoles, ["ketua_proker", "koordinator", "sekretaris_proker"]),
      canApproveTaskBase: hasAny(pRoles, ["ketua_proker", "koordinator", "sekretaris_proker", "bendahara_proker"]),
      canManageCalendarEvents: hasAny(pRoles, ["ketua_proker", "sekretaris_proker", "koordinator", "bendahara_proker"]),
      canDeleteCalendarEvent: hasAny(pRoles, ["ketua_proker"]),
      canManageProjectDocs: hasAny(pRoles, ["ketua_proker", "sekretaris_proker", "koordinator", "bendahara_proker"]),
      canAttachTaskDoc: isMember,
      canVerifyReimburseBase: hasAny(pRoles, ["bendahara_proker"]),
      canViewAllReimburse: isBphInti || hasAny(pRoles, ["ketua_proker", "bendahara_proker"]),
      canSubmitReimburse: isMember,
      canCreateMention: isMember || isBphInti,
      canManageMinutes: hasAny(pRoles, ["ketua_proker", "sekretaris_proker", "koordinator"]),
      canFlagUrgentDiscussion: hasAny(pRoles, ["ketua_proker", "koordinator"]),
      canViewActivityLog: isBphInti || hasAny(pRoles, ["ketua_proker", "sekretaris_proker", "koordinator", "bendahara_proker"]),
      isAnggotaOnly: isMember && pRoles.length === 1 && pRoles[0] === "anggota"
    };
  }

  /* Divisi yang boleh diberi tugas baru saat Create Task */
  function getCreatableDivisions(perm, project) {
    if (!perm || !project) { return []; }
    if (perm.projectRoles.indexOf("ketua_proker") !== -1) {
      return project.divisions.slice();
    }
    var out = [];
    if (perm.projectRoles.indexOf("koordinator") !== -1 && perm.division) {
      out.push(perm.division);
    }
    if (perm.projectRoles.indexOf("sekretaris_proker") !== -1) {
      if (out.indexOf("Administrasi") === -1) {
        out.push("Administrasi");
      }
    }
    return out;
  }

  /* Divisi yang boleh dipilih saat menambah dokumen File Vault (C-Own) */
  function getAllowedDocDivisions(perm, project) {
    if (!perm || !project) { return []; }
    if (hasAny(perm.projectRoles, ["ketua_proker", "sekretaris_proker"])) {
      return project.divisions.slice();
    }
    var out = [];
    if (perm.projectRoles.indexOf("koordinator") !== -1 && perm.division) {
      out.push(perm.division);
    }
    if (perm.projectRoles.indexOf("bendahara_proker") !== -1 && out.indexOf("Keuangan") === -1) {
      out.push("Keuangan");
    }
    if (out.length > 0) { return out; }
    return project.divisions.slice();
  }

  /* Divisi yang boleh dipilih saat membuat Notulensi (Koordinator terbatas divisinya) */
  function getAllowedMinutesDivisions(perm, project) {
    if (!perm || !project) { return []; }
    if (hasAny(perm.projectRoles, ["ketua_proker", "sekretaris_proker"])) {
      return project.divisions.slice();
    }
    if (perm.projectRoles.indexOf("koordinator") !== -1 && perm.division) {
      return [perm.division];
    }
    return [];
  }

  function forTask(perm, user, task, allMemberships, users) {
    var isAssignee = Boolean(user && task.assigneeId === user.id);
    var isSameDiv = Boolean(perm.division && perm.division === task.division);
    var isKetuaProker = perm.projectRoles.indexOf("ketua_proker") !== -1;
    var isKoor = perm.projectRoles.indexOf("koordinator") !== -1;
    var isSekre = perm.projectRoles.indexOf("sekretaris_proker") !== -1;
    var isBendahara = perm.projectRoles.indexOf("bendahara_proker") !== -1;

    var assigneeUser = null;
    if (Array.isArray(users)) {
      for (var i = 0; i < users.length; i += 1) {
        if (users[i].id === task.assigneeId) { assigneeUser = users[i]; break; }
      }
    }
    var assigneeMembership = getUserMembership(task.assigneeId, task.projectId, allMemberships || []);
    var assigneeIsKetuaProker = Boolean(
      assigneeMembership && assigneeMembership.roles.indexOf("ketua_proker") !== -1
    );
    var assigneeIsKetuaOrg = Boolean(assigneeUser && assigneeUser.orgRole === "ketua_org");

    /* Q6: Bendahara boleh melihat detail sub-tugas khusus divisi Keuangan */
    var canViewDetail =
      perm.isBphInti ||
      isKetuaProker ||
      isKoor ||
      isSekre ||
      (isBendahara && task.division === "Keuangan");

    var canEditDetail =
      isKetuaProker ||
      (isKoor && isSameDiv) ||
      (isSekre && task.division === "Administrasi");

    /* Q6: sekretaris_proker memiliki C, E, D (Administrasi atau buatannya sendiri) selama belum Selesai */
    var canDelete =
      isKetuaProker ||
      (isKoor && isSameDiv) ||
      (isSekre && task.division === "Administrasi" && task.status !== "done") ||
      (isSekre && task.createdBy === user.id && task.status !== "done");

    var normalApprover =
      isKetuaProker ||
      (isKoor && isSameDiv) ||
      (isSekre && task.division === "Administrasi") ||
      (isBendahara && task.division === "Keuangan");

    /* Q5: Eskalasi anti-self-approval tugas ketua_proker -> ketua_org (atau sekretaris_org jika ketua_org sendiri PJ) */
    var escalatedApprover = false;
    if (!isAssignee && assigneeIsKetuaProker) {
      if (!assigneeIsKetuaOrg && user.orgRole === "ketua_org") {
        escalatedApprover = true;
      } else if (assigneeIsKetuaOrg && user.orgRole === "sekretaris_org") {
        escalatedApprover = true;
      }
    }

    var canApprove = !isAssignee && (normalApprover || escalatedApprover) && task.status === "review";
    var approvalNote = "";
    if (task.status === "review") {
      if (isAssignee && (normalApprover || assigneeIsKetuaProker)) {
        approvalNote = assigneeIsKetuaProker
          ? "Anti-self-approval aktif: menunggu persetujuan Ketua Org / Sekretaris Org."
          : "Anti-self-approval aktif: menunggu persetujuan Ketua Proker / rekan PH lain.";
      } else if (escalatedApprover) {
        approvalNote = "Eskalasi persetujuan: Anda dapat menyetujui tugas milik Ketua Proker.";
      }
    }

    var canStart = isAssignee && task.status === "todo";
    var canSubmitReview = isAssignee && (task.status === "in_progress" || task.status === "revision");
    var canToggleSubtask = (canEditDetail || isAssignee) && task.status !== "done";
    var canAddAttachment = (perm.isMember && (isAssignee || canEditDetail)) && task.status !== "done";

    /* Q6: Anggota dapat mengedit/hapus lampiran buatannya sendiri selama tugas belum Selesai */
    function canManageAttachment(att) {
      if (!att) { return false; }
      if (task.status === "done") { return false; }
      if (canEditDetail) { return true; }
      return Boolean(perm.isMember && att.uploadedBy === user.id);
    }

    /* Validasi Drag & Drop Kanban tanpa melompati aturan RBAC */
    function canDragTo(targetStatus) {
      if (targetStatus === task.status) {
        return { allowed: false, reason: "" };
      }
      if (targetStatus === "in_progress" && task.status === "todo" && isAssignee) {
        return { allowed: true, action: "start" };
      }
      if (targetStatus === "review" && (task.status === "in_progress" || task.status === "revision") && isAssignee) {
        return { allowed: true, action: "submit_review" };
      }
      if (targetStatus === "done" && canApprove) {
        return { allowed: true, action: "approve" };
      }
      if (targetStatus === "revision" && canApprove) {
        return { allowed: true, action: "request_revision" };
      }
      if (targetStatus === "todo" && canEditDetail && task.status !== "done") {
        return { allowed: true, action: "set_todo" };
      }
      if (targetStatus === "done" && isAssignee) {
        return {
          allowed: false,
          reason: "Tidak dapat menandai Selesai langsung. Gunakan Ajukan Review agar disetujui atasan."
        };
      }
      return {
        allowed: false,
        reason: "Perpindahan ke kolom " + window.AppDom.statusLabel(targetStatus) + " tidak diizinkan untuk peran/status saat ini."
      };
    }

    var canDragAny =
      canStart ||
      canSubmitReview ||
      canApprove ||
      (canEditDetail && task.status !== "done");

    return {
      isAssignee: isAssignee,
      canViewDetail: canViewDetail,
      canEditDetail: canEditDetail,
      canDelete: canDelete,
      canCommit: isAssignee && task.status !== "done",
      canStart: canStart,
      canSubmitReview: canSubmitReview,
      canApprove: canApprove,
      canToggleSubtask: canToggleSubtask,
      canAddAttachment: canAddAttachment,
      canManageAttachment: canManageAttachment,
      canEditExternalWait:
        task.status !== "done" && (
          isKetuaProker ||
          isSekre ||
          (isKoor && isSameDiv) ||
          (isBendahara && task.division === "Keuangan")
        ),
      approvalNote: approvalNote,
      canDragAny: canDragAny,
      canDragTo: canDragTo,
      isEscalatedApproval: escalatedApprover
    };
  }

  /* Q4: Anti-self-approval Reimburse + Fallback eskalasi ke bendahara_org */
  function forReimburse(perm, user, item, allMemberships) {
    if (!user || !item) {
      return { isRequester: false, canVerify: false, isEscalated: false, verifierBadge: "", verifierNote: "" };
    }
    var isRequester = item.requesterId === user.id;
    var hasProjBendahara = hasBendaharaProker(item.projectId, allMemberships || []);
    var isBendaharaProker = perm.projectRoles.indexOf("bendahara_proker") !== -1;
    var isKetuaProker = perm.projectRoles.indexOf("ketua_proker") !== -1;
    var isBendaharaOrg = user.orgRole === "bendahara_org";
    var isKetuaOrg = user.orgRole === "ketua_org";

    var requesterMembership = getUserMembership(item.requesterId, item.projectId, allMemberships || []);
    var requesterIsBendaharaProker = Boolean(
      requesterMembership && requesterMembership.roles.indexOf("bendahara_proker") !== -1
    );

    var canVerify = false;
    var isEscalated = false;
    var verifierBadge = "";
    var verifierNote = "";

    if (item.status === "cair") {
      return {
        isRequester: isRequester,
        canVerify: false,
        isEscalated: false,
        verifierBadge: "",
        verifierNote: "Sudah disetujui / cair."
      };
    }

    if (hasProjBendahara) {
      if (requesterIsBendaharaProker) {
        isEscalated = true;
        if (!isRequester && isKetuaProker) {
          canVerify = true;
          verifierBadge = "Eskalasi Anti-Self-Approval";
          verifierNote = "Pengaju adalah Bendahara Proker; verifikasi dialihkan ke Ketua Proker.";
        } else if (isRequester) {
          verifierNote = "Anti-self-approval aktif: menunggu verifikasi Ketua Proker.";
        } else {
          verifierNote = "Menunggu verifikasi Ketua Proker (anti-self-approval).";
        }
      } else if (!isRequester && isBendaharaProker) {
        canVerify = true;
      }
    } else {
      /* Proker tidak punya bendahara_proker aktif -> eskalasi ke bendahara_org */
      isEscalated = true;
      if (!isRequester && isBendaharaOrg) {
        canVerify = true;
        verifierBadge = "Eskalasi Bendahara Org";
        verifierNote = "Proker belum memiliki Bendahara Proker aktif; verifikasi dilakukan oleh Bendahara Org.";
      } else if (isRequester && isBendaharaOrg) {
        verifierNote = "Anti-self-approval aktif: menunggu verifikasi Ketua Org.";
      } else if (!isRequester && isKetuaOrg && item.requesterId) {
        var reqUserObj = window.AppStore.getUser(item.requesterId);
        if (reqUserObj && reqUserObj.orgRole === "bendahara_org") {
          canVerify = true;
          verifierBadge = "Eskalasi Anti-Self-Approval (Ketua Org)";
          verifierNote = "Pengaju adalah Bendahara Org; verifikasi dialihkan ke Ketua Org.";
        } else {
          verifierNote = "Eskalasi ke Bendahara Org (proker tanpa Bendahara aktif).";
        }
      } else if (!isRequester && requesterIsBendaharaProker && isKetuaOrg) {
        canVerify = true;
        verifierBadge = "Eskalasi Ketua Org";
      } else {
        verifierNote = "Eskalasi ke Bendahara Org (proker tanpa Bendahara aktif).";
      }
    }

    return {
      isRequester: isRequester,
      canVerify: canVerify,
      isEscalated: isEscalated,
      verifierBadge: verifierBadge,
      verifierNote: verifierNote
    };
  }

  function forDocument(perm, user, doc) {
    if (!user || !doc) {
      return { canEdit: false, canDelete: false, canArchive: false, isImmutable: false };
    }
    if (doc.isArchived) {
      return { canEdit: false, canDelete: false, canArchive: false, isImmutable: true };
    }
    var isSekreOrg = user.orgRole === "sekretaris_org";
    var isKetuaProker = perm.projectRoles.indexOf("ketua_proker") !== -1;
    var isSekreProker = perm.projectRoles.indexOf("sekretaris_proker") !== -1;
    var isKoor = perm.projectRoles.indexOf("koordinator") !== -1;
    var isBendahara = perm.projectRoles.indexOf("bendahara_proker") !== -1;
    var isSameDiv = Boolean(perm.division && perm.division === doc.division);
    var isOwner = doc.uploadedBy === user.id;

    if (doc.scope === "templat_sop") {
      return {
        canEdit: isSekreOrg,
        canDelete: false,
        canArchive: isSekreOrg,
        isImmutable: false
      };
    }

    return {
      canEdit: isKetuaProker || isSekreProker || isOwner || (isKoor && isSameDiv) || (isBendahara && doc.division === "Keuangan"),
      canDelete: isKetuaProker || isSekreProker,
      /* Q5: tombol Arsipkan tetap tersedia bagi sekretaris_org meski dalam Mode Pantau */
      canArchive: isSekreOrg,
      isImmutable: false
    };
  }

  /* Q7: bendahara_proker boleh menambah agenda bertag keuangan / deadline */
  function forCalendar(perm) {
    var isFull = hasAny(perm.projectRoles, ["ketua_proker", "sekretaris_proker", "koordinator"]);
    var isBendahara = perm.projectRoles.indexOf("bendahara_proker") !== -1;
    if (isFull) {
      return {
        canAddEvent: true,
        allowedTags: ["rapat", "deadline", "event", "keuangan"]
      };
    }
    if (isBendahara) {
      return {
        canAddEvent: true,
        allowedTags: ["keuangan", "deadline"]
      };
    }
    return {
      canAddEvent: false,
      allowedTags: []
    };
  }

  return {
    hasBendaharaProker: hasBendaharaProker,
    resolve: resolve,
    getCreatableDivisions: getCreatableDivisions,
    getAllowedDocDivisions: getAllowedDocDivisions,
    getAllowedMinutesDivisions: getAllowedMinutesDivisions,
    forTask: forTask,
    forReimburse: forReimburse,
    forDocument: forDocument,
    forCalendar: forCalendar
  };
})();
