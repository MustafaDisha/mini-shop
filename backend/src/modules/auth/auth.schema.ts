import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["admin", "customer"]).default("customer"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.string(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(["admin", "customer"]),
});

export const authHeaderSchema = z.object({
  authorization: z.string().startsWith("Bearer "),
});
