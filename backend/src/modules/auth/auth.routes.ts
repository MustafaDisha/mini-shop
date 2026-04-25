import { FastifyInstance } from "fastify";
import {
  register,
  login,
  forgotPasswordHandler,
  getMe,
  getMyProfile,
  updateMyProfile,
  getProfiles,
  updateProfileRole,
} from "./auth.controller.js";

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/register", register);
  app.post("/auth/login", login);
  app.post("/auth/forgot-password", forgotPasswordHandler);
  app.get("/auth/me", getMe);
  app.get("/profiles/me", getMyProfile);
  app.patch("/profiles/me", updateMyProfile);
  app.get("/profiles", getProfiles);
  app.patch("/profiles/:id/role", updateProfileRole);
}
