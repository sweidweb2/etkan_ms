import "server-only";

import { getAuthCallbackUrl } from "@/lib/config/site";
import { getPostLoginRedirect } from "@/lib/auth/redirect";
import { warmJwks } from "@/lib/auth/jwks-cache";
import { clearCachedRolePermissionKeys } from "@/lib/auth/role-permissions-cache";
import { setCachedSessionShell } from "@/lib/auth/session-shell-cache";
import { ROUTES } from "@/lib/constants/routes";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { appendQueryParam } from "@/lib/url/append-query-param";
import { loginSchema, signupSchema } from "@/lib/validators/auth/auth";
import { roleSchema } from "@/lib/validators/role";
import * as appSettingsRepository from "@/repositories/app-settings.repository";
import * as authRepository from "@/repositories/auth.repository";
import * as profileRepository from "@/repositories/profile.repository";
import { ROLES, type RoleValue } from "@/lib/constants/roles";
import { isNavTimingEnabled, navTimingServerLog } from "@/lib/debug/nav-timing";
import { logOpsError, logOpsWarn } from "@/lib/ops/logger";
import { ensureStudentRegistration } from "@/services/auth/profile.service";
import { getEffectivePermissionsForUserCached } from "@/services/auth/authorization.service";
import {
  roleFromAuthMetadata,
  roleFromJwtClaims,
  syncAuthUserRole,
} from "@/services/auth/role.service";
import { displayNameFromAuthUser } from "@/services/auth/user-display.service";
import { recordManagerAuditLog } from "@/services/ops/audit-log.service";
import type { LoginResult, SignupResult } from "@/types/auth";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

type Supabase = SupabaseClient<Database>;

const MAINTENANCE_LOGIN_ERROR =
  "The app is under maintenance. Please try again later.";

/** Truncate local-part for ops logs — never log full email or passwords. */
function redactEmailForOps(email: string): string {
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.indexOf("@");
  if (at <= 0) {
    return trimmed.slice(0, 2) + "***";
  }
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

/**
 * Block every role except manager at session-create time only (login,
 * signup auto-session, auth callback). Existing sessions stay valid;
 * middleware does not re-check on every navigation.
 */
export async function rejectIfMaintenanceBlocksRole(
  client: Supabase,
  role: RoleValue
): Promise<string | null> {
  if (role === ROLES.MANAGER) {
    return null;
  }

  const maintenanceMode =
    await appSettingsRepository.getMaintenanceMode(client);

  return maintenanceMode ? MAINTENANCE_LOGIN_ERROR : null;
}

function mapAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("invalid login credentials") ||
    normalized.includes("invalid email or password")
  ) {
    return "Invalid email or password.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email before signing in.";
  }

  return "Unable to sign in. Please try again.";
}

function mapSignupError(message: string): string {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("already registered") ||
    normalized.includes("already exists")
  ) {
    return "An account with this email already exists.";
  }

  if (normalized.includes("password")) {
    return "Password does not meet requirements.";
  }

  return "Unable to create account. Please try again.";
}

export async function login(
  client: Supabase,
  input: { email: string; password: string; next?: string | null }
): Promise<LoginResult> {
  const parsed = loginSchema.safeParse({
    email: input.email,
    password: input.password,
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      error: "Please fix the errors below.",
      fieldErrors,
    };
  }

  const debugOn = isNavTimingEnabled();
  const signInStart = debugOn ? performance.now() : 0;
  const { data, error } = await authRepository.signInWithPassword(
    client,
    parsed.data.email,
    parsed.data.password
  );
  const signInMs = debugOn ? performance.now() - signInStart : 0;

  if (error || !data.user) {
    const mapped = mapAuthError(error?.message ?? "Sign in failed.");
    logOpsWarn("auth.login", mapped, {
      email: redactEmailForOps(parsed.data.email),
    });
    return {
      success: false,
      error: mapped,
    };
  }

  const user = data.user;
  const claimsRole = roleFromAuthMetadata(user);
  const shellStart = debugOn ? performance.now() : 0;
  const profileResult = await profileRepository.findProfileById(client, user.id);

  // Warm JWKS in parallel with role resolution below when needed.
  const jwksWarm = warmJwks();

  const profileRole = roleSchema.safeParse(profileResult.data?.role);
  const role: RoleValue =
    claimsRole ??
    (profileRole.success ? profileRole.data : null) ??
    ROLES.STUDENT;

  // Bust process TTL so login picks up grants after seed:rbac without waiting 15m.
  clearCachedRolePermissionKeys(role);

  const [permissions] = await Promise.all([
    getEffectivePermissionsForUserCached(user.id, role),
    jwksWarm,
  ]);

  const maintenanceError = await rejectIfMaintenanceBlocksRole(client, role);
  if (maintenanceError) {
    await authRepository.signOut(client);
    logOpsWarn("auth.login", maintenanceError, {
      email: redactEmailForOps(parsed.data.email),
      role,
    });
    return {
      success: false,
      error: maintenanceError,
    };
  }

  setCachedSessionShell(user.id, {
    role,
    displayName: displayNameFromAuthUser(
      user,
      profileResult.data?.full_name ?? null
    ),
    avatarUrl: profileResult.data?.avatar_url ?? null,
    isInstructor: profileResult.data?.is_instructor === true,
    permissionKeys: [...permissions],
    cachedClaimsRole: claimsRole,
  });
  const shellMs = debugOn ? performance.now() - shellStart : 0;

  if (debugOn) {
    navTimingServerLog("login", "login", {
      signIn: signInMs,
      shell: shellMs,
    });
  }

  await recordManagerAuditLog(createSupabaseAdminClient(), {
    userId: user.id,
    userLabel: parsed.data.email,
    role,
  }, {
    action: "login",
    severity: "info",
    table_name: "auth.users",
    record_id: user.id,
    metadata: {
      note: "User signed in.",
      role,
    },
  });

  return {
    success: true,
    redirectTo: getPostLoginRedirect(role, input.next),
  };
}

export async function logout(client: Supabase): Promise<void> {
  const { data } = await authRepository.getUser(client);
  const user = data?.user ?? null;

  const { error } = await authRepository.signOut(client);

  if (error) {
    throw new Error(error.message);
  }

  if (user) {
    await recordManagerAuditLog(createSupabaseAdminClient(), {
      userId: user.id,
      userLabel: user.email?.trim() || "User",
      role: roleFromAuthMetadata(user),
    }, {
      action: "logout",
      severity: "info",
      table_name: "auth.users",
      record_id: user.id,
      metadata: {
        note: "User signed out.",
      },
    });
  }
}

export async function getCurrentUser(client: Supabase) {
  const { data, error } = await authRepository.getUser(client);

  if (error) {
    return null;
  }

  return data.user;
}

export type SessionAuthIdentity = {
  user: User;
  /** Role from verified JWT / auth metadata when present (skip profiles.role). */
  claimsRole: RoleValue | null;
};

type JwtClaimsLike = {
  sub: string;
  email?: unknown;
  app_metadata?: { role?: unknown } | null;
  user_metadata?: Record<string, unknown> | null;
  role?: unknown;
};

/**
 * Prefer getClaims (no Auth round-trip) over getUser for RSC session packs.
 * Falls back to getUser when claims are unavailable.
 */
export async function getSessionAuthIdentity(
  client: Supabase
): Promise<SessionAuthIdentity | null> {
  const { data: claimsData, error: claimsError } =
    await authRepository.getClaims(client);

  if (!claimsError && claimsData?.claims?.sub) {
    const claims = claimsData.claims as JwtClaimsLike;
    const email = typeof claims.email === "string" ? claims.email : undefined;
    const user = {
      id: claims.sub,
      email,
      app_metadata: claims.app_metadata ?? {},
      user_metadata: claims.user_metadata ?? {},
      aud: "authenticated",
      created_at: "",
    } as User;

    return {
      user,
      claimsRole: roleFromJwtClaims(claims),
    };
  }

  const user = await getCurrentUser(client);
  if (!user) {
    return null;
  }

  return {
    user,
    claimsRole: roleFromAuthMetadata(user),
  };
}

export async function register(
  authClient: Supabase,
  adminClient: Supabase,
  input: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    birthDate?: string | null;
    phone?: string | null;
  }
): Promise<SignupResult> {
  const parsed = signupSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { fullName, email, password, birthDate, phone } = parsed.data;

  const { data: authData, error: signUpError } = await authRepository.signUp(
    authClient,
    {
      email,
      password,
      fullName,
      emailRedirectTo: getAuthCallbackUrl(),
      role: ROLES.STUDENT,
    }
  );

  if (signUpError || !authData.user) {
    const mapped = mapSignupError(signUpError?.message ?? "Sign up failed.");
    logOpsWarn("auth.register", mapped, {
      email: redactEmailForOps(email),
    });
    return {
      success: false,
      error: mapped,
    };
  }

  const authUserId = authData.user.id;

  try {
    await ensureStudentRegistration(adminClient, {
      authId: authUserId,
      fullName,
      birthDate,
      phone,
      role: ROLES.STUDENT,
    });
    await syncAuthUserRole(adminClient, authUserId, ROLES.STUDENT);
  } catch (err) {
    logOpsError("auth/auth.service.register", err, undefined, {
      source: "server",
    });
    const message = err instanceof Error ? err.message : "Registration failed.";
    const { error: deleteError } = await authRepository.deleteAuthUser(
      adminClient,
      authUserId
    );
    if (deleteError) {
      logOpsError("auth.register.rollbackAuth", deleteError, {
        userId: authUserId,
        note: "Auth account may be orphaned after failed registration.",
      });
      const cleanupMessage = `${message} Cleanup of the auth account also failed; contact an admin.`;
      logOpsWarn("auth.register", cleanupMessage, {
        email: redactEmailForOps(email),
      });
      return {
        success: false,
        error: cleanupMessage,
      };
    }
    logOpsWarn("auth.register", message, {
      email: redactEmailForOps(email),
    });
    return {
      success: false,
      error: message,
    };
  }

  const requiresEmailConfirmation = !authData.session;

  if (requiresEmailConfirmation) {
    return {
      success: true,
      requiresEmailConfirmation: true,
      redirectTo: `${ROUTES.LOGIN}?message=confirm_email`,
    };
  }

  // Signup created a session (auto sign-in) — same maintenance gate as login.
  const maintenanceError = await rejectIfMaintenanceBlocksRole(
    authClient,
    ROLES.STUDENT
  );
  if (maintenanceError) {
    await authRepository.signOut(authClient);
    logOpsWarn("auth.register", maintenanceError, {
      email: redactEmailForOps(email),
      role: ROLES.STUDENT,
    });
    return {
      success: false,
      error: maintenanceError,
    };
  }

  return {
    success: true,
    requiresEmailConfirmation: false,
    redirectTo: appendQueryParam(
      getPostLoginRedirect(ROLES.STUDENT),
      "toast",
      "signed_up"
    ),
  };
}
