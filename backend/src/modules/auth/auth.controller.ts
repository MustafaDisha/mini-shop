import { FastifyRequest, FastifyReply } from "fastify";
import { sendCreated } from "../../utils/response.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  updateProfileSchema,
  updateRoleSchema,
} from "./auth.schema.js";
import {
  registerUser,
  loginUser,
  forgotPassword,
  getAuthedUser,
  getProfileByUserId,
  updateProfile,
  getAllProfiles,
  requireRole,
  updateUserRole,
} from "./auth.service.js";

export async function register(request: FastifyRequest, reply: FastifyReply) {
  const body = registerSchema.parse(request.body);
  const result = await registerUser(body);
  return sendCreated(reply, result);
}

export async function login(request: FastifyRequest) {
  const body = loginSchema.parse(request.body);
  return await loginUser(body);
}

export async function forgotPasswordHandler(request: FastifyRequest) {
  const body = forgotPasswordSchema.parse(request.body);
  return await forgotPassword(body.email);
}

export async function getMe(request: FastifyRequest) {
  const { user } = await getAuthedUser(request.headers);
  const profile = await getProfileByUserId(user.id);
  return { user, profile };
}

export async function getMyProfile(request: FastifyRequest) {
  const { user } = await getAuthedUser(request.headers);
  return await getProfileByUserId(user.id);
}

export async function updateMyProfile(request: FastifyRequest) {
  const { user } = await getAuthedUser(request.headers);
  const body = updateProfileSchema.parse(request.body);
  return await updateProfile(user.id, body);
}

export async function getProfiles(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  return await getAllProfiles();
}

export async function updateProfileRole(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  const params = { id: (request.params as any).id };
  const body = updateRoleSchema.parse(request.body);
  return await updateUserRole(params.id, body.role);
}
