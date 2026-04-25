import { FastifyInstance } from "fastify";
import { z } from "zod";
import { sendCreated } from "../../utils/response.js";
import { requireRole } from "../auth/auth.service.js";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./categories.service.js";

const createCategorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
});

const updateCategorySchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
});

const paramsSchema = z.object({ id: z.string().uuid() });

export async function categoriesRoutes(app: FastifyInstance) {
  app.get("/categories", async () => {
    return await getCategories();
  });

  app.post("/categories", async (request, reply) => {
    await requireRole(request.headers, "admin");
    const body = createCategorySchema.parse(request.body);
    const result = await createCategory(body);
    return sendCreated(reply, result);
  });

  app.patch("/categories/:id", async (request) => {
    await requireRole(request.headers, "admin");
    const params = paramsSchema.parse(request.params);
    const body = updateCategorySchema.parse(request.body);
    return await updateCategory(params.id, body);
  });

  app.delete("/categories/:id", async (request) => {
    await requireRole(request.headers, "admin");
    const params = paramsSchema.parse(request.params);
    return await deleteCategory(params.id);
  });
}
