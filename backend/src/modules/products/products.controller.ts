import { FastifyRequest, FastifyReply } from "fastify";
import { sendCreated } from "../../utils/response.js";
import { requireRole } from "../auth/auth.service.js";
import {
  productQuerySchema,
  productIdSchema,
  createProductSchema,
  updateProductSchema,
} from "./products.schema.js";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
  getActiveProductsCount,
} from "./products.service.js";

export async function getProductsHandler(request: FastifyRequest) {
  const query = productQuerySchema.parse(request.query);
  return await getProducts(query);
}

export async function getProductHandler(request: FastifyRequest) {
  const params = productIdSchema.parse(request.params);
  return await getProductById(params.id);
}

export async function createProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  await requireRole(request.headers, "admin");
  const body = createProductSchema.parse(request.body);
  const result = await createProduct(body);
  return sendCreated(reply, result);
}

export async function updateProductHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  const params = productIdSchema.parse(request.params);
  const body = updateProductSchema.parse(request.body);
  return await updateProduct(params.id, body);
}

export async function deleteProductHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  const params = productIdSchema.parse(request.params);
  return await softDeleteProduct(params.id);
}

export async function getActiveProductsCountHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  return await getActiveProductsCount();
}
