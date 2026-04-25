import { admin, authClient } from "../../config/supabase.js";
import { httpError } from "../../utils/errors.js";
import { authHeaderSchema } from "./auth.schema.js";
import type { Role, User, Profile } from "./auth.types.js";

export async function getAuthedUser(headers: unknown) {
  const parsed = authHeaderSchema.parse(headers);
  const token = parsed.authorization.replace("Bearer ", "");
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) {
    throw httpError(401, "Invalid token", "Unauthorized");
  }
  return { token, user: data.user };
}

export async function requireRole(headers: unknown, role: Role) {
  const { user, token } = await getAuthedUser(headers);
  const { data: profile } = await admin
    .from("profiles")
    .select("role,name")
    .eq("id", user.id)
    .single();
  const resolvedRole = (profile?.role as Role | undefined) ?? "customer";
  if (resolvedRole !== role) {
    throw httpError(403, "Insufficient role", "Forbidden");
  }
  return { user, profile, token };
}

export async function getProfileByUserId(userId: string): Promise<Profile> {
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error || !data) throw httpError(404, "Profile not found", "NotFound");
  return data;
}

export async function registerUser(body: {
  name: string;
  email: string;
  password: string;
  role: Role;
}) {
  const { data, error } = await admin.auth.admin.createUser({
    email: body.email,
    password: body.password,
    email_confirm: true,
    user_metadata: { name: body.name, role: body.role },
  });
  if (error) throw httpError(400, error.message, "BadRequest");
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .upsert({ id: data.user.id, name: body.name, role: body.role })
    .select()
    .single();
  if (profileError) throw httpError(400, profileError.message, "BadRequest");
  return { user: data.user, profile };
}

export async function loginUser(body: {
  email: string;
  password: string;
  role: string;
}) {
  const { data, error } = await authClient.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  });

  if (error || !data.session)
    throw httpError(401, "Invalid credentials", "Unauthorized");

  // Get user profile to check role
  const profile = await getProfileByUserId(data.user.id);
  const userRole = profile?.role || "customer";

  // Check if user's role matches the requested role
  if (userRole !== body.role) {
    await authClient.auth.signOut();
    const expectedApp = body.role === "admin" ? "dashboard" : "mobile";
    throw httpError(
      403,
      `Access denied. This account is for ${expectedApp} only.`,
      "Forbidden",
    );
  }

  return {
    token: data.session.access_token,
    user: data.user,
    profile,
    role: userRole,
  };
}

export async function forgotPassword(email: string) {
  const { error } = await authClient.auth.resetPasswordForEmail(email, {
    redirectTo: "http://localhost:5173/reset-password",
  });
  if (error) throw httpError(400, error.message, "BadRequest");
  return { message: "Password reset email sent" };
}

export async function updateProfile(
  userId: string,
  updates: { name?: string },
) {
  const { data, error } = await admin
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function getAllProfiles() {
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .order("name");
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function updateUserRole(userId: string, role: Role) {
  const { data, error } = await admin
    .from("profiles")
    .update({ role })
    .eq("id", userId)
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}
