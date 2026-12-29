"use server";

/**
 * Teacher panel class actions.
 *
 * Security for assigned-class writes lives in class services via
 * `assertAssignedTeacherForClassMutation` — not in these wrappers.
 * Shared teaching UI under `components/manager/classes` and
 * `components/classes` may call `@/app/manager/classes/actions` directly;
 * that is fine because the service layer enforces `class_teacher` scope.
 * Wrappers here remain for teacher-only call sites (search, inline session).
 */
import {
  deleteClassTaskAction,
  deleteStudentTaskUploadAction,
  deleteTaskAttachmentAction,
  getStudentTaskUploadSignedUrlAction,
  getTaskAttachmentSignedUrlAction,
  setClassTaskStartedAction,
  setStudentTeamLeaderAction,
  updateStudentTaskAction,
  uploadStudentTaskFileAction,
  uploadTaskAttachmentAction,
} from "@/app/manager/classes/actions";
import type {
  DeleteTaskAttachmentActionState,
  TaskAttachmentSignedUrlActionState,
  UploadTaskAttachmentActionState,
} from "@/types/task-attachment";
import { getSessionAuditActor } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getTeachingClassSessionInlineDetailForSelf,
  listTeachingClassesForSelf,
} from "@/services/classes/teacher-class-self.service";
import type {
  DeleteClassTaskActionState,
  DeleteStudentTaskUploadActionState,
  SetClassTaskStartedActionState,
  UpdateStudentTaskActionState,
  UploadStudentTaskFileActionState,
} from "@/types/manager-class-session-detail";
import type {
  TeacherClassRow,
  TeachingClassSessionInlineDetail,
} from "@/types/class-teaching";
import type { SetTeamLeaderActionState } from "@/types/manager-class-detail";
import { logOpsError } from "@/lib/ops/logger";

export async function setTeacherStudentTeamLeaderAction(
  prevState: SetTeamLeaderActionState,
  formData: FormData
): Promise<SetTeamLeaderActionState> {
  return setStudentTeamLeaderAction(prevState, formData);
}

export async function deleteTeacherClassTaskAction(
  prevState: DeleteClassTaskActionState,
  formData: FormData
): Promise<DeleteClassTaskActionState> {
  return deleteClassTaskAction(prevState, formData);
}

export async function setTeacherClassTaskStartedAction(
  prevState: SetClassTaskStartedActionState,
  formData: FormData
): Promise<SetClassTaskStartedActionState> {
  return setClassTaskStartedAction(prevState, formData);
}

export async function updateTeacherStudentTaskAction(
  prevState: UpdateStudentTaskActionState,
  formData: FormData
): Promise<UpdateStudentTaskActionState> {
  return updateStudentTaskAction(prevState, formData);
}

export async function uploadTeacherStudentTaskFileAction(
  prevState: UploadStudentTaskFileActionState,
  formData: FormData
): Promise<UploadStudentTaskFileActionState> {
  return uploadStudentTaskFileAction(prevState, formData);
}

export async function deleteTeacherStudentTaskUploadAction(
  prevState: DeleteStudentTaskUploadActionState,
  formData: FormData
): Promise<DeleteStudentTaskUploadActionState> {
  return deleteStudentTaskUploadAction(prevState, formData);
}

export async function getTeacherStudentTaskUploadSignedUrlAction(
  formData: FormData
): Promise<{ success: boolean; signedUrl?: string; error?: string }> {
  return getStudentTaskUploadSignedUrlAction(formData);
}

export async function uploadTeacherTaskAttachmentAction(
  prevState: UploadTaskAttachmentActionState,
  formData: FormData
): Promise<UploadTaskAttachmentActionState> {
  return uploadTaskAttachmentAction(prevState, formData);
}

export async function deleteTeacherTaskAttachmentAction(
  prevState: DeleteTaskAttachmentActionState,
  formData: FormData
): Promise<DeleteTaskAttachmentActionState> {
  return deleteTaskAttachmentAction(prevState, formData);
}

export async function getTeacherTaskAttachmentSignedUrlAction(
  formData: FormData
): Promise<TaskAttachmentSignedUrlActionState> {
  return getTaskAttachmentSignedUrlAction(formData);
}

export type TeacherClassSessionInlineDetail = TeachingClassSessionInlineDetail;

/** Lightweight class list for the teacher navbar search suggestions. */
export async function loadTeacherSearchClassesAction(): Promise<
  Array<Pick<TeacherClassRow, "id" | "name" | "subject_name">>
> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return [];
  }

  const adminClient = createSupabaseAdminClient();

  try {
    const rows = await listTeachingClassesForSelf(adminClient, actor.userId);
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      subject_name: row.subject_name,
    }));
  } catch (error) {
    logOpsError("teacher/classes/actions.loadTeacherSearchClassesAction", error, undefined, {
      source: "server_action",
    });
    return [];
  }
}

/** Load attendance-ready session detail for the teacher class Sessions tab. */
export async function loadTeacherClassSessionDetailAction(
  classId: string,
  sessionId: string
): Promise<TeacherClassSessionInlineDetail | null> {
  const actor = await getSessionAuditActor();
  if (!actor.userId) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();

  try {
    return await getTeachingClassSessionInlineDetailForSelf(
      adminClient,
      actor.userId,
      classId,
      sessionId
    );
  } catch (error) {
    logOpsError("teacher/classes/actions.loadTeacherClassSessionDetailAction", error, undefined, {
      source: "server_action",
    });
    return null;
  }
}
