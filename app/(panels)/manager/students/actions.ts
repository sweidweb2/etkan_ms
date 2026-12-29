"use server";
import { PERMISSIONS } from "@/lib/constants/permissions";

import { revalidatePath } from "next/cache";
import { runManagerAction } from "@/lib/actions/run-manager-action";
import { getSessionAuditActor } from "@/lib/auth/session";
import { revalidateManagerPeopleLists } from "@/lib/cache/manager-list-cache";
import {
  getManagerStudentDetailRoute,
  ROUTES,
} from "@/lib/constants/routes";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  parseStudentAvatarTargetFormData,
  parseUpdateStudentAvatarFormData,
} from "@/lib/validators/student/avatar";
import {
  removeStudentAvatarForManager,
  updateStudentAvatarForManager,
} from "@/services/students/student-avatar.service";
import type { AvatarActionState } from "@/types/student-avatar";
import { parseChangeStudentStatusFormData } from "@/lib/validators/manager/change-student-status";
import { parseCreateStudentFormData } from "@/lib/validators/manager/create-student";
import { parseUpdateStudentFormData } from "@/lib/validators/manager/update-student";
import {
  createStudent,
  listAssignableClassesForStudentManager,
  listStudentsPageForManager,
  updateStudent,
} from "@/services/students/student.service";
import type { ManagerClassOption } from "@/types/manager-class";
import {
  changeStudentStatusForManager,
  getStudentStatusSideEffectsPreview,
} from "@/services/students/student-status.service";
import type {
  ChangeStudentStatusActionState,
  CreateStudentActionState,
  ManagerStudentsListData,
  ManagerStudentsListQuery,
  StudentStatusSideEffectsPreview,
  UpdateStudentActionState,
} from "@/types/manager-student";
import { logOpsError } from "@/lib/ops/logger";

export async function loadStudentsPageAction(
  query: ManagerStudentsListQuery
): Promise<ManagerStudentsListData | null> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listStudentsPageForManager(adminClient, actor.userId, query);
  } catch (error) {
    logOpsError("manager/students/actions.loadStudentsPageAction", error, undefined, {
      source: "server_action",
    });
    return null;
  }
}

export async function loadAssignableClassesForStudentAction(
  studentUserId: string
): Promise<ManagerClassOption[]> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();
  try {
    return await listAssignableClassesForStudentManager(
      adminClient,
      actor.userId,
      studentUserId
    );
  } catch (error) {
    logOpsError("manager/students/actions.loadAssignableClassesForStudentAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}

export async function createStudentAction(
  _prevState: CreateStudentActionState,
  formData: FormData
): Promise<CreateStudentActionState> {
  return runManagerAction({
    permission: PERMISSIONS.STUDENTS_CREATE,
    formData,
    parse: parseCreateStudentFormData,
    mutate: ({ adminClient, actor, data }) =>
      createStudent(adminClient, actor.userId, actor, data),
    revalidate: () => {
      revalidateManagerPeopleLists();
    },
    mapSuccess: (result) => ({
      success: true,
      message: result.message,
      student: result.student,
    }),
  });
}

export async function updateStudentAction(
  _prevState: UpdateStudentActionState,
  formData: FormData
): Promise<UpdateStudentActionState> {
  return runManagerAction({
    permission: PERMISSIONS.STUDENTS_UPDATE,
    formData,
    parse: parseUpdateStudentFormData,
    mutate: ({ adminClient, actor, data }) =>
      updateStudent(adminClient, actor.userId, actor, data),
    revalidate: () => {
      revalidateManagerPeopleLists();
    },
    mapSuccess: (result) => ({
      success: true,
      message: result.message,
      student: result.student,
    }),
  });
}

export async function changeStudentStatusAction(
  _prevState: ChangeStudentStatusActionState,
  formData: FormData
): Promise<ChangeStudentStatusActionState> {
  return runManagerAction({
    permission: PERMISSIONS.STUDENTS_CHANGE_STATUS,
    formData,
    parse: parseChangeStudentStatusFormData,
    mutate: ({ adminClient, actor, data }) =>
      changeStudentStatusForManager(adminClient, actor.userId, actor, data),
    revalidate: () => {
      revalidateManagerPeopleLists();
      revalidatePath(ROUTES.MANAGER_STUDENTS_DROP);
    },
    mapSuccess: (result) => ({
      success: true,
      message: result.message,
      warning: result.warning,
      status: result.status,
    }),
  });
}

export async function updateStudentAvatarAction(
  _prevState: AvatarActionState,
  formData: FormData
): Promise<AvatarActionState> {
  return runManagerAction({
    permission: PERMISSIONS.STUDENTS_UPDATE_AVATAR,
    formData,
    parse: parseUpdateStudentAvatarFormData,
    mutate: ({ adminClient, actor, data }) =>
      updateStudentAvatarForManager(
        adminClient,
        actor.userId,
        actor,
        data.user_id,
        data.image
      ),
    revalidate: (_result, data) => {
      revalidatePath(getManagerStudentDetailRoute(data.student_profile_id));
    },
    mapSuccess: (result) => ({
      success: true,
      message: result.message,
      avatar_url: result.avatar_url,
    }),
  });
}

export async function removeStudentAvatarAction(
  _prevState: AvatarActionState,
  formData: FormData
): Promise<AvatarActionState> {
  return runManagerAction({
    permission: PERMISSIONS.STUDENTS_UPDATE_AVATAR,
    formData,
    parse: parseStudentAvatarTargetFormData,
    mutate: ({ adminClient, actor, data }) =>
      removeStudentAvatarForManager(
        adminClient,
        actor.userId,
        actor,
        data.user_id
      ),
    revalidate: (_result, data) => {
      revalidatePath(getManagerStudentDetailRoute(data.student_profile_id));
    },
    mapSuccess: (result) => ({
      success: true,
      message: result.message,
      avatar_url: result.avatar_url,
    }),
  });
}

export async function loadStudentStatusSideEffectsPreviewAction(
  userId: string
): Promise<
  | { success: true; preview: StudentStatusSideEffectsPreview }
  | { success: false; error: string }
> {
  const actor = await getSessionAuditActor();
  const adminClient = createSupabaseAdminClient();

  try {
    const preview = await getStudentStatusSideEffectsPreview(
      adminClient,
      actor.userId,
      userId
    );
    return { success: true, preview };
  } catch (error) {
    logOpsError("manager/students/actions.loadStudentStatusSideEffectsPreviewAction", error, undefined, {
      source: "server_action",
    });
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to load student status details.",
    };
  }
}
