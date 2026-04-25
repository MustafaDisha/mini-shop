import { FastifyRequest, FastifyReply } from "fastify";
import { sendCreated } from "../../utils/response.js";
import { getAuthedUser, requireRole } from "../auth/auth.service.js";
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderIdSchema,
  ordersQuerySchema,
} from "./orders.schema.js";
import {
  createOrder,
  getMyOrders,
  getOrders,
  updateOrderStatus,
  getOrdersTodayCount,
  getOrdersTodayRevenue,
  getOrdersCount,
  getOrdersRevenue,
} from "./orders.service.js";

export async function createOrderHandler(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { user } = await getAuthedUser(request.headers);
  const body = createOrderSchema.parse(request.body);
  const result = await createOrder(user.id, body);
  return sendCreated(reply, result);
}

export async function getMyOrdersHandler(request: FastifyRequest) {
  const { user } = await getAuthedUser(request.headers);
  return await getMyOrders(user.id);
}

export async function getOrdersHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  const query = ordersQuerySchema.parse(request.query);
  return await getOrders(query);
}

export async function updateOrderStatusHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  const params = orderIdSchema.parse(request.params);
  const body = updateOrderStatusSchema.parse(request.body);
  return await updateOrderStatus(params.id, body.status);
}

export async function getOrdersTodayCountHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  return await getOrdersTodayCount();
}

export async function getOrdersTodayRevenueHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  return await getOrdersTodayRevenue();
}

export async function getOrdersCountHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  return await getOrdersCount();
}

export async function getOrdersRevenueHandler(request: FastifyRequest) {
  await requireRole(request.headers, "admin");
  return await getOrdersRevenue();
}
