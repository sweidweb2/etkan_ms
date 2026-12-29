/**
 * Official RBAC permission keys (Phase 1).
 *
 * Source of truth for seeds and the authorization engine.
 * New feature / action → update `docs/[11] RBAC/[02] permission-definitions.md`
 * first, then add the matching entry here.
 */

export const PERMISSION_ACCESS = {
  READ: "read",
  WRITE: "write",
} as const;

export type PermissionAccess =
  (typeof PERMISSION_ACCESS)[keyof typeof PERMISSION_ACCESS];

export const PERMISSION_FEATURES = [
  "dashboard",
  "users",
  "students",
  "subjects",
  "instructors",
  "classes",
  "sessions",
  "attendance",
  "tasks",
  "team_leader",
  "final_exams",
  "grades",
  "semesters",
  "gallery",
  "projects",
  "blogs",
  "instructor_schedules",
  "workshops",
  "notifications",
  "emailing",
  "accounting",
  "academic_analysis",
  "payment_schedules",
  "backup",
  "logs",
  "error_logs",
  "registrations",
  "guests",
  "teams",
  "cron_jobs",
  "settings",
  "rbac",
] as const;

export type PermissionFeature = (typeof PERMISSION_FEATURES)[number];

export const PERMISSION_FEATURE_LABELS: Record<PermissionFeature, string> = {
  dashboard: "Dashboard",
  users: "Users",
  students: "Students",
  subjects: "Subjects",
  instructors: "Instructors",
  classes: "Classes",
  sessions: "Sessions",
  attendance: "Attendance",
  tasks: "Tasks",
  team_leader: "Team Leader",
  final_exams: "Final Exams",
  grades: "Grades",
  semesters: "Semesters",
  gallery: "Gallery",
  projects: "Projects",
  blogs: "Blogs",
  instructor_schedules: "Instructor Schedules",
  workshops: "Workshops",
  notifications: "Notifications",
  emailing: "Emailing",
  accounting: "Accounting",
  academic_analysis: "Academic analysis",
  payment_schedules: "Payment schedules",
  backup: "Backup",
  logs: "Logs",
  error_logs: "Error Logs",
  registrations: "Registrations",
  guests: "Guests",
  teams: "Teams",
  cron_jobs: "Cron Jobs",
  settings: "Settings",
  rbac: "RBAC",
};

/** Stable permission keys — import these in services and UI. */
export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",

  USERS_VIEW: "users.view",
  USERS_CREATE: "users.create",
  USERS_UPDATE: "users.update",

  STUDENTS_VIEW: "students.view",
  STUDENTS_VIEW_OWN: "students.view_own",
  STUDENTS_UPDATE_OWN: "students.update_own",
  STUDENTS_UPDATE_OWN_AVATAR: "students.update_own_avatar",
  STUDENTS_CREATE: "students.create",
  STUDENTS_UPDATE: "students.update",
  STUDENTS_UPDATE_AVATAR: "students.update_avatar",
  STUDENTS_CHANGE_STATUS: "students.change_status",
  SUBJECTS_VIEW: "subjects.view",
  SUBJECTS_CREATE: "subjects.create",
  SUBJECTS_UPDATE: "subjects.update",
  SUBJECTS_DELETE: "subjects.delete",
  SUBJECTS_CATEGORIES_VIEW: "subjects.categories.view",
  SUBJECTS_CATEGORIES_CREATE: "subjects.categories.create",
  SUBJECTS_CATEGORIES_UPDATE: "subjects.categories.update",
  SUBJECTS_CATEGORIES_DELETE: "subjects.categories.delete",
  SUBJECTS_EXERCISES_VIEW: "subjects.exercises.view",
  SUBJECTS_EXERCISES_CREATE: "subjects.exercises.create",
  SUBJECTS_EXERCISES_UPDATE: "subjects.exercises.update",
  SUBJECTS_EXERCISES_DELETE: "subjects.exercises.delete",
  SUBJECTS_TASKS_VIEW: "subjects.tasks.view",
  SUBJECTS_TASKS_CREATE: "subjects.tasks.create",
  SUBJECTS_TASKS_UPDATE: "subjects.tasks.update",
  SUBJECTS_TASKS_DELETE: "subjects.tasks.delete",
  SUBJECTS_STAGES_VIEW: "subjects.stages.view",
  SUBJECTS_STAGES_CREATE: "subjects.stages.create",
  SUBJECTS_STAGES_UPDATE: "subjects.stages.update",
  SUBJECTS_STAGES_DELETE: "subjects.stages.delete",

  INSTRUCTORS_VIEW: "instructors.view",
  INSTRUCTORS_CREATE: "instructors.create",
  INSTRUCTORS_DELETE: "instructors.delete",
  INSTRUCTORS_CAPABILITIES_UPDATE: "instructors.capabilities.update",

  CLASSES_VIEW: "classes.view",
  CLASSES_CREATE: "classes.create",
  CLASSES_UPDATE: "classes.update",
  CLASSES_CHANGE_STATUS: "classes.change_status",
  CLASSES_ASSIGN_TEACHER: "classes.assign_teacher",
  CLASSES_UNASSIGN_TEACHER: "classes.unassign_teacher",
  CLASSES_ADD_STUDENT: "classes.add_student",
  CLASSES_COPY_STUDENTS_FROM_CLASS: "classes.copy_students_from_class",
  CLASSES_REMOVE_STUDENT: "classes.remove_student",
  CLASSES_DROP_SEMESTER: "classes.drop_semester",
  CLASSES_VIEW_ANALYTICS: "classes.view_analytics",
  CLASSES_SET_TEAM_LEADER: "classes.set_team_leader",

  SESSIONS_VIEW: "sessions.view",
  SESSIONS_CREATE: "sessions.create",
  SESSIONS_UPDATE: "sessions.update",
  SESSIONS_DELETE: "sessions.delete",
  SESSIONS_UPDATE_SETTINGS: "sessions.update_settings",
  SESSIONS_SKIP: "sessions.skip",

  ATTENDANCE_VIEW: "attendance.view",
  ATTENDANCE_UPDATE: "attendance.update",

  TASKS_VIEW: "tasks.view",
  TASKS_MANAGE_OWN_UPLOADS: "tasks.manage_own_uploads",
  TASKS_EXPORT_UPLOADS: "tasks.export_uploads",
  TASKS_CREATE: "tasks.create",
  TASKS_UPDATE: "tasks.update",
  TASKS_UPDATE_STUDENT: "tasks.update_student",
  TASKS_DELETE: "tasks.delete",

  TEAM_LEADER_ATTENDANCE_UPDATE: "team_leader.attendance.update",
  TEAM_LEADER_TASKS_CREATE: "team_leader.tasks.create",
  TEAM_LEADER_TASKS_UPDATE: "team_leader.tasks.update",
  TEAM_LEADER_TASKS_START: "team_leader.tasks.start",

  FINAL_EXAMS_VIEW: "final_exams.view",
  FINAL_EXAMS_CREATE: "final_exams.create",
  FINAL_EXAMS_UPDATE: "final_exams.update",
  FINAL_EXAMS_UPDATE_STUDENT: "final_exams.update_student",

  GRADES_VIEW: "grades.view",
  GRADES_COMPUTE: "grades.compute",
  GRADES_COMPUTE_ALL: "grades.compute_all",
  GRADES_COMPUTE_CUSTOM: "grades.compute_custom",
  GRADES_DELETE: "grades.delete",
  GRADES_EXPORT_CERTIFICATES: "grades.export_certificates",
  GRADES_EXPORT_FAST_CERTIFICATE: "grades.export_fast_certificate",
  GRADES_PREVIEW_CERTIFICATE: "grades.preview_certificate",

  SEMESTERS_VIEW: "semesters.view",
  SEMESTERS_CREATE: "semesters.create",
  SEMESTERS_UPDATE: "semesters.update",
  SEMESTERS_TEAMS_CREATE: "semesters.teams.create",
  SEMESTERS_TEAMS_UPDATE: "semesters.teams.update",

  GALLERY_VIEW: "gallery.view",
  GALLERY_CREATE: "gallery.create",
  GALLERY_UPDATE: "gallery.update",
  GALLERY_DELETE: "gallery.delete",

  PROJECTS_VIEW: "projects.view",
  PROJECTS_CREATE: "projects.create",
  PROJECTS_UPDATE: "projects.update",
  PROJECTS_DELETE: "projects.delete",

  BLOGS_VIEW: "blogs.view",
  BLOGS_CREATE: "blogs.create",
  BLOGS_UPDATE: "blogs.update",
  BLOGS_DELETE: "blogs.delete",

  INSTRUCTOR_SCHEDULES_VIEW: "instructor_schedules.view",
  INSTRUCTOR_SCHEDULES_DETAILS_VIEW: "instructor_schedules.details.view",
  INSTRUCTOR_SCHEDULES_CREATE: "instructor_schedules.create",
  INSTRUCTOR_SCHEDULES_UPDATE: "instructor_schedules.update",
  INSTRUCTOR_SCHEDULES_DELETE: "instructor_schedules.delete",

  WORKSHOPS_VIEW: "workshops.view",
  WORKSHOPS_CREATE: "workshops.create",
  WORKSHOPS_UPDATE: "workshops.update",
  WORKSHOPS_DELETE: "workshops.delete",
  WORKSHOPS_CHANGE_STATUS: "workshops.change_status",
  WORKSHOPS_INSTRUCTORS_CREATE: "workshops.instructors.create",
  WORKSHOPS_INSTRUCTORS_UPDATE: "workshops.instructors.update",
  WORKSHOPS_INSTRUCTORS_DELETE: "workshops.instructors.delete",
  WORKSHOPS_DOCUMENTS_CREATE: "workshops.documents.create",
  WORKSHOPS_DOCUMENTS_UPDATE: "workshops.documents.update",
  WORKSHOPS_DOCUMENTS_DELETE: "workshops.documents.delete",
  WORKSHOPS_SESSIONS_CREATE: "workshops.sessions.create",
  WORKSHOPS_SESSIONS_UPDATE: "workshops.sessions.update",
  WORKSHOPS_SESSIONS_DELETE: "workshops.sessions.delete",
  WORKSHOPS_PAYMENTS_VIEW: "workshops.payments.view",
  WORKSHOPS_PAYMENTS_CREATE: "workshops.payments.create",
  WORKSHOPS_PAYMENTS_UPDATE: "workshops.payments.update",
  WORKSHOPS_PAYMENTS_DELETE: "workshops.payments.delete",

  NOTIFICATIONS_VIEW: "notifications.view",
  NOTIFICATIONS_CREATE: "notifications.create",
  NOTIFICATIONS_UPDATE: "notifications.update",
  NOTIFICATIONS_MARK_READ: "notifications.mark_read",
  NOTIFICATIONS_DELETE: "notifications.delete",

  EMAILING_VIEW: "emailing.view",
  EMAILING_SEND: "emailing.send",
  EMAILING_RESEND: "emailing.resend",

  ACCOUNTING_VIEW: "accounting.view",
  ACCOUNTING_INCOME_STATEMENT_VIEW: "accounting.income_statement.view",
  ACCOUNTING_INCOME_STATEMENT_ANALYTICS_VIEW:
    "accounting.income_statement.analytics.view",
  ACADEMIC_ANALYSIS_VIEW: "academic_analysis.view",
  ACCOUNTING_TRANSACTIONS_CREATE: "accounting.transactions.create",
  ACCOUNTING_TRANSACTIONS_UPDATE: "accounting.transactions.update",
  ACCOUNTING_TRANSACTIONS_DELETE: "accounting.transactions.delete",
  ACCOUNTING_PAYMENT_PHASES_CREATE: "accounting.payment_phases.create",
  ACCOUNTING_PAYMENT_PHASES_UPDATE: "accounting.payment_phases.update",
  ACCOUNTING_PAYMENT_PHASES_CANCEL: "accounting.payment_phases.cancel",
  ACCOUNTING_SPP_TRANSFER: "accounting.spp.transfer",
  ACCOUNTING_SPP_DELETE: "accounting.spp.delete",
  ACCOUNTING_PAYMENTS_CREATE: "accounting.payments.create",
  ACCOUNTING_PAYMENTS_UPDATE: "accounting.payments.update",
  ACCOUNTING_PAYMENTS_DELETE: "accounting.payments.delete",
  ACCOUNTING_DROP_REFUNDS_PROCESS: "accounting.drop_refunds.process",
  ACCOUNTING_DROP_REFUNDS_WAIVE: "accounting.drop_refunds.waive",
  ACCOUNTING_ADJUSTMENTS_CREATE: "accounting.adjustments.create",
  ACCOUNTING_ADJUSTMENTS_UPDATE: "accounting.adjustments.update",
  ACCOUNTING_ADJUSTMENTS_DELETE: "accounting.adjustments.delete",
  ACCOUNTING_CLEARANCES_VIEW: "accounting.clearances.view",
  ACCOUNTING_CLEARANCES_CREATE: "accounting.clearances.create",
  ACCOUNTING_CLEARANCES_UPDATE: "accounting.clearances.update",
  ACCOUNTING_CLEARANCES_DELETE: "accounting.clearances.delete",

  PAYMENT_SCHEDULES_VIEW: "payment_schedules.view",
  PAYMENT_SCHEDULES_CREATE: "payment_schedules.create",
  PAYMENT_SCHEDULES_UPDATE: "payment_schedules.update",
  PAYMENT_SCHEDULES_DELETE: "payment_schedules.delete",

  BACKUP_VIEW: "backup.view",
  BACKUP_EXPORT_TABLE: "backup.export_table",
  BACKUP_EXPORT_FULL: "backup.export_full",
  BACKUP_EXPORT_STORAGE: "backup.export_storage",
  BACKUP_EXPORT_AUTH: "backup.export_auth",
  BACKUP_EXPORT_AUTH_SETTINGS: "backup.export_auth_settings",
  BACKUP_DOWNLOAD: "backup.download",

  LOGS_VIEW: "logs.view",
  LOGS_DELETE: "logs.delete",

  ERROR_LOGS_VIEW: "error_logs.view",
  ERROR_LOGS_DELETE: "error_logs.delete",

  REGISTRATIONS_VIEW: "registrations.view",
  REGISTRATIONS_UPDATE_STATUS: "registrations.update_status",

  GUESTS_VIEW: "guests.view",
  GUESTS_CREATE: "guests.create",
  GUESTS_UPDATE: "guests.update",
  GUESTS_DELETE: "guests.delete",
  GUESTS_CHANGE_STATUS: "guests.change_status",
  GUESTS_REGISTRATION_MANAGE: "guests.registration.manage",
  GUESTS_CREATE_STUDENT: "guests.create_student",

  TEAMS_VIEW: "teams.view",
  TEAMS_CREATE: "teams.create",
  TEAMS_UPDATE: "teams.update",
  TEAMS_DELETE: "teams.delete",
  TEAMS_ASSIGN_GUEST: "teams.assign_guest",

  CRON_JOBS_VIEW: "cron_jobs.view",

  SETTINGS_VIEW: "settings.view",
  SETTINGS_MAINTENANCE: "settings.maintenance",
  SETTINGS_UPDATE_CREDENTIALS: "settings.update_credentials",
  SETTINGS_RESET_PASSWORDS: "settings.reset_passwords",

  RBAC_MANAGE: "rbac.manage",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export type PermissionDefinition = {
  key: PermissionKey;
  feature: PermissionFeature;
  label: string;
  access: PermissionAccess;
};

/**
 * Human labels + access for UI / seeds.
 * Must stay 1:1 with `PERMISSIONS` and `docs/[11] RBAC/[02]`.
 */
export const PERMISSION_DEFINITIONS: readonly PermissionDefinition[] = [
  {
    key: PERMISSIONS.DASHBOARD_VIEW,
    feature: "dashboard",
    label: "View dashboard",
    access: PERMISSION_ACCESS.READ,
  },

  {
    key: PERMISSIONS.USERS_VIEW,
    feature: "users",
    label: "View users",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.USERS_CREATE,
    feature: "users",
    label: "Create staff user",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.USERS_UPDATE,
    feature: "users",
    label: "Edit user account and password",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.STUDENTS_VIEW,
    feature: "students",
    label: "View students",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.STUDENTS_VIEW_OWN,
    feature: "students",
    label: "View own student profile",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.STUDENTS_UPDATE_OWN,
    feature: "students",
    label: "Change own password",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.STUDENTS_UPDATE_OWN_AVATAR,
    feature: "students",
    label: "Upload or remove own profile photo",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.STUDENTS_CREATE,
    feature: "students",
    label: "Create student",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.STUDENTS_UPDATE,
    feature: "students",
    label: "Edit student",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.STUDENTS_UPDATE_AVATAR,
    feature: "students",
    label: "Upload or remove a student's profile photo",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.STUDENTS_CHANGE_STATUS,
    feature: "students",
    label: "Activate / inactivate student (incl. immediate drop on paid SPPs)",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.SUBJECTS_VIEW,
    feature: "subjects",
    label: "View subjects",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SUBJECTS_CREATE,
    feature: "subjects",
    label: "Create subject",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_UPDATE,
    feature: "subjects",
    label: "Edit subject",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_DELETE,
    feature: "subjects",
    label: "Delete subject",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_CATEGORIES_VIEW,
    feature: "subjects",
    label: "View subject categories",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SUBJECTS_CATEGORIES_CREATE,
    feature: "subjects",
    label: "Create subject category",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_CATEGORIES_UPDATE,
    feature: "subjects",
    label: "Edit subject category",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_CATEGORIES_DELETE,
    feature: "subjects",
    label: "Delete subject category",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_EXERCISES_VIEW,
    feature: "subjects",
    label: "View subject exercises",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SUBJECTS_EXERCISES_CREATE,
    feature: "subjects",
    label: "Create subject exercise",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_EXERCISES_UPDATE,
    feature: "subjects",
    label: "Edit subject exercise",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_EXERCISES_DELETE,
    feature: "subjects",
    label: "Delete subject exercise",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_TASKS_VIEW,
    feature: "subjects",
    label: "View subject tasks",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SUBJECTS_TASKS_CREATE,
    feature: "subjects",
    label: "Create subject task",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_TASKS_UPDATE,
    feature: "subjects",
    label: "Edit subject task",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_TASKS_DELETE,
    feature: "subjects",
    label: "Delete subject task",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_STAGES_VIEW,
    feature: "subjects",
    label: "View subject stages",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SUBJECTS_STAGES_CREATE,
    feature: "subjects",
    label: "Create subject stage",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_STAGES_UPDATE,
    feature: "subjects",
    label: "Edit subject stage",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SUBJECTS_STAGES_DELETE,
    feature: "subjects",
    label: "Delete subject stage",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.INSTRUCTORS_VIEW,
    feature: "instructors",
    label: "View instructors",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.INSTRUCTORS_CREATE,
    feature: "instructors",
    label: "Add instructors",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.INSTRUCTORS_DELETE,
    feature: "instructors",
    label: "Remove instructors",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.INSTRUCTORS_CAPABILITIES_UPDATE,
    feature: "instructors",
    label: "Update instructor capabilities",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_VIEW,
    feature: "classes",
    label: "View classes",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.CLASSES_CREATE,
    feature: "classes",
    label: "Create class and optional cover image",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_UPDATE,
    feature: "classes",
    label: "Edit class and optional cover image",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_CHANGE_STATUS,
    feature: "classes",
    label: "Change class status",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_ASSIGN_TEACHER,
    feature: "classes",
    label: "Assign teacher",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_UNASSIGN_TEACHER,
    feature: "classes",
    label: "Unassign teacher",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_ADD_STUDENT,
    feature: "classes",
    label: "Add student to class",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_COPY_STUDENTS_FROM_CLASS,
    feature: "classes",
    label: "Copy students from another class",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_REMOVE_STUDENT,
    feature: "classes",
    label: "Remove student from class",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_DROP_SEMESTER,
    feature: "classes",
    label: "Drop semester for class student",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.CLASSES_VIEW_ANALYTICS,
    feature: "classes",
    label: "View class analytics",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.CLASSES_SET_TEAM_LEADER,
    feature: "classes",
    label: "Set or clear a student's team leader role in a class",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.SESSIONS_VIEW,
    feature: "sessions",
    label: "View sessions",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SESSIONS_CREATE,
    feature: "sessions",
    label: "Create session",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SESSIONS_UPDATE,
    feature: "sessions",
    label: "Edit session",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SESSIONS_DELETE,
    feature: "sessions",
    label: "Delete session",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SESSIONS_UPDATE_SETTINGS,
    feature: "sessions",
    label: "Update session settings",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SESSIONS_SKIP,
    feature: "sessions",
    label: "Skip class week",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.ATTENDANCE_VIEW,
    feature: "attendance",
    label: "View attendance",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ATTENDANCE_UPDATE,
    feature: "attendance",
    label: "Update attendance",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.TASKS_VIEW,
    feature: "tasks",
    label: "View tasks",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.TASKS_MANAGE_OWN_UPLOADS,
    feature: "tasks",
    label: "Upload, open, and delete own task files",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TASKS_EXPORT_UPLOADS,
    feature: "tasks",
    label: "Export student task uploads as ZIP",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.TASKS_CREATE,
    feature: "tasks",
    label: "Create task",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TASKS_UPDATE,
    feature: "tasks",
    label: "Edit task",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TASKS_UPDATE_STUDENT,
    feature: "tasks",
    label: "Edit student task and uploads",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TASKS_DELETE,
    feature: "tasks",
    label: "Delete task",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.TEAM_LEADER_ATTENDANCE_UPDATE,
    feature: "team_leader",
    label: "Team leader: update session attendance in own class",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TEAM_LEADER_TASKS_CREATE,
    feature: "team_leader",
    label: "Team leader: create class tasks in own class",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TEAM_LEADER_TASKS_UPDATE,
    feature: "team_leader",
    label: "Team leader: edit class tasks in own class",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TEAM_LEADER_TASKS_START,
    feature: "team_leader",
    label: "Team leader: start class tasks in own class",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.FINAL_EXAMS_VIEW,
    feature: "final_exams",
    label: "View final exam",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.FINAL_EXAMS_CREATE,
    feature: "final_exams",
    label: "Create final exam",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.FINAL_EXAMS_UPDATE,
    feature: "final_exams",
    label: "Edit final exam",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.FINAL_EXAMS_UPDATE_STUDENT,
    feature: "final_exams",
    label: "Edit student final-exam grade",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.GRADES_VIEW,
    feature: "grades",
    label: "View class grades",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.GRADES_COMPUTE,
    feature: "grades",
    label: "Compute student grade",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GRADES_COMPUTE_ALL,
    feature: "grades",
    label: "Compute all class grades",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GRADES_COMPUTE_CUSTOM,
    feature: "grades",
    label: "Compute grade with custom weights",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GRADES_DELETE,
    feature: "grades",
    label: "Delete computed grade",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GRADES_EXPORT_CERTIFICATES,
    feature: "grades",
    label: "Export grade certificates",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GRADES_EXPORT_FAST_CERTIFICATE,
    feature: "grades",
    label: "Export fast certificate",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GRADES_PREVIEW_CERTIFICATE,
    feature: "grades",
    label: "Preview grade certificate",
    access: PERMISSION_ACCESS.READ,
  },

  {
    key: PERMISSIONS.SEMESTERS_VIEW,
    feature: "semesters",
    label: "View semesters",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SEMESTERS_CREATE,
    feature: "semesters",
    label: "Create semester",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SEMESTERS_UPDATE,
    feature: "semesters",
    label: "Edit semester",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SEMESTERS_TEAMS_CREATE,
    feature: "semesters",
    label: "Create semester team",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SEMESTERS_TEAMS_UPDATE,
    feature: "semesters",
    label: "Edit semester team",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.GALLERY_VIEW,
    feature: "gallery",
    label: "View gallery images",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.GALLERY_CREATE,
    feature: "gallery",
    label: "Create gallery image",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GALLERY_UPDATE,
    feature: "gallery",
    label: "Edit gallery image",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GALLERY_DELETE,
    feature: "gallery",
    label: "Delete gallery image",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.PROJECTS_VIEW,
    feature: "projects",
    label: "View public projects",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.PROJECTS_CREATE,
    feature: "projects",
    label: "Create public project",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.PROJECTS_UPDATE,
    feature: "projects",
    label: "Edit public project",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.PROJECTS_DELETE,
    feature: "projects",
    label: "Delete public project",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.BLOGS_VIEW,
    feature: "blogs",
    label: "View blogs",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.BLOGS_CREATE,
    feature: "blogs",
    label: "Create blog",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BLOGS_UPDATE,
    feature: "blogs",
    label: "Edit blog",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BLOGS_DELETE,
    feature: "blogs",
    label: "Delete blog",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.INSTRUCTOR_SCHEDULES_VIEW,
    feature: "instructor_schedules",
    label: "View instructor schedules",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.INSTRUCTOR_SCHEDULES_DETAILS_VIEW,
    feature: "instructor_schedules",
    label: "View instructor schedule slot details",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.INSTRUCTOR_SCHEDULES_CREATE,
    feature: "instructor_schedules",
    label: "Create instructor schedule slot",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.INSTRUCTOR_SCHEDULES_UPDATE,
    feature: "instructor_schedules",
    label: "Edit instructor schedule slot",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.INSTRUCTOR_SCHEDULES_DELETE,
    feature: "instructor_schedules",
    label: "Delete instructor schedule slot",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.WORKSHOPS_VIEW,
    feature: "workshops",
    label: "View workshops",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.WORKSHOPS_CREATE,
    feature: "workshops",
    label: "Create workshop",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_UPDATE,
    feature: "workshops",
    label: "Edit workshop",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_DELETE,
    feature: "workshops",
    label: "Delete workshop",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_CHANGE_STATUS,
    feature: "workshops",
    label: "Change workshop status",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_INSTRUCTORS_CREATE,
    feature: "workshops",
    label: "Add workshop instructor",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_INSTRUCTORS_UPDATE,
    feature: "workshops",
    label: "Edit workshop instructor",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_INSTRUCTORS_DELETE,
    feature: "workshops",
    label: "Remove workshop instructor",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_DOCUMENTS_CREATE,
    feature: "workshops",
    label: "Upload workshop document",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_DOCUMENTS_UPDATE,
    feature: "workshops",
    label: "Rename workshop document",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_DOCUMENTS_DELETE,
    feature: "workshops",
    label: "Delete workshop document",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_SESSIONS_CREATE,
    feature: "workshops",
    label: "Create workshop session",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_SESSIONS_UPDATE,
    feature: "workshops",
    label: "Edit workshop session",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_SESSIONS_DELETE,
    feature: "workshops",
    label: "Delete workshop session",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_PAYMENTS_VIEW,
    feature: "workshops",
    label: "View workshop payments",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.WORKSHOPS_PAYMENTS_CREATE,
    feature: "workshops",
    label: "Create workshop payment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_PAYMENTS_UPDATE,
    feature: "workshops",
    label: "Edit workshop payment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.WORKSHOPS_PAYMENTS_DELETE,
    feature: "workshops",
    label: "Delete workshop payment",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.NOTIFICATIONS_VIEW,
    feature: "notifications",
    label: "View notifications",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.NOTIFICATIONS_CREATE,
    feature: "notifications",
    label: "Create notification",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.NOTIFICATIONS_UPDATE,
    feature: "notifications",
    label: "Edit notification",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.NOTIFICATIONS_MARK_READ,
    feature: "notifications",
    label: "Mark notification(s) read",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.NOTIFICATIONS_DELETE,
    feature: "notifications",
    label: "Delete notification",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.EMAILING_VIEW,
    feature: "emailing",
    label: "View emailing and sent mail",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.EMAILING_SEND,
    feature: "emailing",
    label: "Compose and send email",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.EMAILING_RESEND,
    feature: "emailing",
    label: "Resend email",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.ACCOUNTING_VIEW,
    feature: "accounting",
    label: "View accounting page",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ACCOUNTING_INCOME_STATEMENT_VIEW,
    feature: "accounting",
    label: "View income statement",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ACCOUNTING_INCOME_STATEMENT_ANALYTICS_VIEW,
    feature: "accounting",
    label: "View income statement analytics",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ACADEMIC_ANALYSIS_VIEW,
    feature: "academic_analysis",
    label: "View academic analysis",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ACCOUNTING_TRANSACTIONS_CREATE,
    feature: "accounting",
    label: "Record external transaction",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_TRANSACTIONS_UPDATE,
    feature: "accounting",
    label: "Edit external transaction",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_TRANSACTIONS_DELETE,
    feature: "accounting",
    label: "Delete external transaction",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_PAYMENT_PHASES_CREATE,
    feature: "accounting",
    label: "Create payment phase",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_PAYMENT_PHASES_UPDATE,
    feature: "accounting",
    label: "Edit payment phase",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_PAYMENT_PHASES_CANCEL,
    feature: "accounting",
    label: "Cancel payment phase",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_SPP_TRANSFER,
    feature: "accounting",
    label: "Transfer student payment phase",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_SPP_DELETE,
    feature: "accounting",
    label: "Delete student payment phase",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_PAYMENTS_CREATE,
    feature: "accounting",
    label: "Record student payment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_PAYMENTS_UPDATE,
    feature: "accounting",
    label: "Edit student payment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_PAYMENTS_DELETE,
    feature: "accounting",
    label: "Delete student payment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_DROP_REFUNDS_PROCESS,
    feature: "accounting",
    label: "Process drop semester refund",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_DROP_REFUNDS_WAIVE,
    feature: "accounting",
    label: "Waive / dismiss drop semester refund",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_ADJUSTMENTS_CREATE,
    feature: "accounting",
    label: "Create financial adjustment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_ADJUSTMENTS_UPDATE,
    feature: "accounting",
    label: "Edit financial adjustment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_ADJUSTMENTS_DELETE,
    feature: "accounting",
    label: "Delete financial adjustment",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_CLEARANCES_VIEW,
    feature: "accounting",
    label: "View SPP month paid clearances",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ACCOUNTING_CLEARANCES_CREATE,
    feature: "accounting",
    label: "Create SPP month paid clearance",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_CLEARANCES_UPDATE,
    feature: "accounting",
    label: "Edit SPP month paid clearance",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.ACCOUNTING_CLEARANCES_DELETE,
    feature: "accounting",
    label: "Delete SPP month paid clearance",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.PAYMENT_SCHEDULES_VIEW,
    feature: "payment_schedules",
    label: "View payment schedules",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.PAYMENT_SCHEDULES_CREATE,
    feature: "payment_schedules",
    label: "Create payment schedule",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.PAYMENT_SCHEDULES_UPDATE,
    feature: "payment_schedules",
    label: "Edit payment schedule",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.PAYMENT_SCHEDULES_DELETE,
    feature: "payment_schedules",
    label: "Delete payment schedule",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.BACKUP_VIEW,
    feature: "backup",
    label: "View backup history",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.BACKUP_EXPORT_TABLE,
    feature: "backup",
    label: "Export table backup",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BACKUP_EXPORT_FULL,
    feature: "backup",
    label: "Export full backup",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BACKUP_EXPORT_STORAGE,
    feature: "backup",
    label: "Export storage files",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BACKUP_EXPORT_AUTH,
    feature: "backup",
    label: "Export auth users",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BACKUP_EXPORT_AUTH_SETTINGS,
    feature: "backup",
    label: "Export dashboard auth settings",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.BACKUP_DOWNLOAD,
    feature: "backup",
    label: "Download backup file",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.LOGS_VIEW,
    feature: "logs",
    label: "View audit logs",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.LOGS_DELETE,
    feature: "logs",
    label: "Delete audit logs",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.ERROR_LOGS_VIEW,
    feature: "error_logs",
    label: "View error logs",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.ERROR_LOGS_DELETE,
    feature: "error_logs",
    label: "Delete error logs",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.REGISTRATIONS_VIEW,
    feature: "registrations",
    label: "View registration applications",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.REGISTRATIONS_UPDATE_STATUS,
    feature: "registrations",
    label: "Update registration application status and notes",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.GUESTS_VIEW,
    feature: "guests",
    label: "View guests and status history",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.GUESTS_CREATE,
    feature: "guests",
    label: "Create guests",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GUESTS_UPDATE,
    feature: "guests",
    label: "Update guest intake fields and notes",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GUESTS_DELETE,
    feature: "guests",
    label: "Hard-delete guests",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GUESTS_CHANGE_STATUS,
    feature: "guests",
    label: "Set profile status; record or remove pipeline statuses",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GUESTS_REGISTRATION_MANAGE,
    feature: "guests",
    label:
      "Open, rotate, or stop invite; cancel or hard-delete application; staff-fill; connect a dossier to a user",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.GUESTS_CREATE_STUDENT,
    feature: "guests",
    label: "Create a student from a guest registration",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.TEAMS_VIEW,
    feature: "teams",
    label: "View guest teams and their members",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.TEAMS_CREATE,
    feature: "teams",
    label: "Create teams",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TEAMS_UPDATE,
    feature: "teams",
    label: "Edit team name, expected start date, and status",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TEAMS_DELETE,
    feature: "teams",
    label: "Delete teams and release their guests",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.TEAMS_ASSIGN_GUEST,
    feature: "teams",
    label: "Assign guests to a team or remove them from one",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.CRON_JOBS_VIEW,
    feature: "cron_jobs",
    label: "View cron jobs",
    access: PERMISSION_ACCESS.READ,
  },

  {
    key: PERMISSIONS.SETTINGS_VIEW,
    feature: "settings",
    label: "View settings",
    access: PERMISSION_ACCESS.READ,
  },
  {
    key: PERMISSIONS.SETTINGS_MAINTENANCE,
    feature: "settings",
    label: "Toggle maintenance mode",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SETTINGS_UPDATE_CREDENTIALS,
    feature: "settings",
    label: "Update own email or password",
    access: PERMISSION_ACCESS.WRITE,
  },
  {
    key: PERMISSIONS.SETTINGS_RESET_PASSWORDS,
    feature: "settings",
    label: "Reset user passwords",
    access: PERMISSION_ACCESS.WRITE,
  },

  {
    key: PERMISSIONS.RBAC_MANAGE,
    feature: "rbac",
    label: "Manage role permissions",
    access: PERMISSION_ACCESS.WRITE,
  },
] as const;

export const PERMISSION_KEYS = Object.values(PERMISSIONS) as PermissionKey[];

export const PERMISSION_KEY_SET: ReadonlySet<PermissionKey> = new Set(
  PERMISSION_KEYS
);

export const PERMISSION_LABELS: Record<PermissionKey, string> =
  Object.fromEntries(
    PERMISSION_DEFINITIONS.map((definition) => [
      definition.key,
      definition.label,
    ])
  ) as Record<PermissionKey, string>;

export const PERMISSION_ACCESS_BY_KEY: Record<PermissionKey, PermissionAccess> =
  Object.fromEntries(
    PERMISSION_DEFINITIONS.map((definition) => [
      definition.key,
      definition.access,
    ])
  ) as Record<PermissionKey, PermissionAccess>;

/**
 * Agreed key pattern: `{feature}.{action}` or `{feature}.{resource}.{action}`
 * with snake_case segments (one or more dotted action segments after feature).
 */
export const PERMISSION_KEY_PATTERN =
  /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;

export function isPermissionKey(value: string): value is PermissionKey {
  return PERMISSION_KEY_SET.has(value as PermissionKey);
}

export function getPermissionDefinition(
  key: PermissionKey
): PermissionDefinition {
  const definition = PERMISSION_DEFINITIONS.find((item) => item.key === key);
  if (!definition) {
    throw new Error(`Missing permission definition for key: ${key}`);
  }
  return definition;
}

export function getPermissionsByFeature(
  feature: PermissionFeature
): PermissionDefinition[] {
  return PERMISSION_DEFINITIONS.filter(
    (definition) => definition.feature === feature
  );
}

export function getPermissionKeysByFeature(
  feature: PermissionFeature
): PermissionKey[] {
  return getPermissionsByFeature(feature).map((definition) => definition.key);
}
