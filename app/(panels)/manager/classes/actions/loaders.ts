"use server";

import { getSessionAuditActor } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CLASS_STUDENTS_PAGE_SIZE } from "@/lib/constants/manager-class-student-display";
import { resolveClassRosterOptions } from "@/lib/manager/class-roster-mode";
import {
  getClassCreateDialogDataForManager,
  getClassForManager,
  listActiveStudentDiffFromClass,
  listAvailableStudentsForClass,
  listClassesPageForManager,
  listClassStudentsPageForManager,
  listClassTeacherOptionsForManager,
  listClassTransferOptionsForManager,
  listSameSemesterClassesForCopy,
} from "@/services/classes/class.service";
import type {
  ManagerClassStudentsListData,
  ManagerClassStudentsListQuery,
} from "@/types/manager-class-student";
import { listSemestersForManager } from "@/services/classes/semester.service";
import { listSubjectsForManager } from "@/services/classes/subject.service";
import {
  listStudentsWithoutInProgressClassForManager,
} from "@/services/students/student.service";
import type {
  ManagerClassSemesterOption,
  ManagerClassSubjectOption,
  ManagerClassTeacherSelectOption,
  ManagerClassTeacherOption,
} from "@/types/manager-class-detail";
import type {
  ManagerClassesListData,
  ManagerClassesListQuery,
} from "@/types/manager-class-list";
import type {
  ManagerAvailableStudentsData,
  ManagerAvailableStudentsQuery,
  ManagerStudentRow,
  ManagerStudentWithoutActiveClassRow,
} from "@/types/manager-student";
import { logOpsError } from "@/lib/ops/logger";

export async function loadClassStudentsPageAction(
  classId: string,
  query: ManagerClassStudentsListQuery = {}
): Promise<ManagerClassStudentsListData | null> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  try {
    const classRow = await getClassForManager(adminClient, actor.userId, classId, {
      includeCounts: false,
    });
    if (!classRow) {
      return null;
    }

    return await listClassStudentsPageForManager(
      adminClient,
      actor.userId,
      classId,
      {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? CLASS_STUDENTS_PAGE_SIZE,
        search: query.search ?? "",
      },
      resolveClassRosterOptions({
        mode: "managerDetail",
        semesterId: classRow.semester_id,
      })
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadClassStudentsPageAction", error, undefined, {
      source: "server_action",
    });
    return null;
  }
}

export async function loadClassesPageAction(
  query: ManagerClassesListQuery
): Promise<ManagerClassesListData | null> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listClassesPageForManager(adminClient, actor.userId, query);
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadClassesPageAction", error, undefined, {
      source: "server_action",
    });
    return null;
  }
}

export async function loadAvailableStudentsForClassAction(
  classId: string,
  query: ManagerAvailableStudentsQuery = {}
): Promise<ManagerAvailableStudentsData | null> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listAvailableStudentsForClass(
      adminClient,
      actor.userId,
      classId,
      query
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadAvailableStudentsForClassAction", error, undefined, {
      source: "server_action",
    });
    return null;
  }
}

export async function loadSameSemesterClassesForCopyAction(
  targetClassId: string
): Promise<Array<{ id: string; name: string; status: string }>> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listSameSemesterClassesForCopy(
      adminClient,
      actor.userId,
      targetClassId
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadSameSemesterClassesForCopyAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}

export async function loadActiveStudentDiffFromClassAction(
  targetClassId: string,
  sourceClassId: string
): Promise<ManagerStudentRow[]> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listActiveStudentDiffFromClass(
      adminClient,
      actor.userId,
      targetClassId,
      sourceClassId
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadActiveStudentDiffFromClassAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}

export async function loadTransferClassOptionsAction(
  excludeClassId: string
): Promise<Array<{ id: string; name: string }>> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listClassTransferOptionsForManager(
      adminClient,
      actor.userId,
      excludeClassId
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadTransferClassOptionsAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}

export async function loadClassTeacherOptionsAction(
  classId: string
): Promise<ManagerClassTeacherOption[]> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listClassTeacherOptionsForManager(
      adminClient,
      actor.userId,
      classId
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadClassTeacherOptionsAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}

export async function loadClassEditOptionsAction(): Promise<{
  subjects: Array<{ id: string; name: string; nb_sessions: number }>;
  semesters: Array<{ id: string; name: string }>;
}> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return { subjects: [], semesters: [] };
  }

  const adminClient = createSupabaseAdminClient();
  try {
    const [subjects, semesters] = await Promise.all([
      listSubjectsForManager(adminClient, actor.userId),
      listSemestersForManager(adminClient, actor.userId),
    ]);
    return {
      subjects: subjects.map((subject) => ({
        id: subject.id,
        name: subject.name,
        nb_sessions: subject.nb_sessions,
      })),
      semesters: semesters.map((semester) => ({
        id: semester.id,
        name: semester.name,
      })),
    };
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadClassEditOptionsAction", error, undefined, {
      source: "server_action",
    });
    return { subjects: [], semesters: [] };
  }
}

export async function loadClassCreateDialogDataAction(): Promise<{
  subjects: ManagerClassSubjectOption[];
  semesters: ManagerClassSemesterOption[];
  teachers: ManagerClassTeacherSelectOption[];
}> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return { subjects: [], semesters: [], teachers: [] };
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await getClassCreateDialogDataForManager(adminClient, actor.userId);
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadClassCreateDialogDataAction", error, undefined, {
      source: "server_action",
    });
    return { subjects: [], semesters: [], teachers: [] };
  }
}

export async function loadStudentsWithoutActiveClassAction(): Promise<
  ManagerStudentWithoutActiveClassRow[]
> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listStudentsWithoutInProgressClassForManager(
      adminClient,
      actor.userId,
      PERMISSIONS.CLASSES_VIEW
    );
  } catch (error) {
    logOpsError("manager/classes/actions/loaders.loadStudentsWithoutActiveClassAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}
