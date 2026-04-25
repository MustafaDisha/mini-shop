import { FastifyInstance } from "fastify";
import {
  createOrderHandler,
  getMyOrdersHandler,
  getOrdersHandler,
  updateOrderStatusHandler,
  getOrdersTodayCountHandler,
  getOrdersTodayRevenueHandler,
  getOrdersCountHandler,
  getOrdersRevenueHandler,
} from "./orders.controller.js";

export async function ordersRoutes(app: FastifyInstance) {
  app.post("/orders", createOrderHandler);
  app.get("/orders/my", getMyOrdersHandler);
  app.get("/orders", getOrdersHandler);
  app.patch("/orders/:id/status", updateOrderStatusHandler);

  app.get("/orders/today/count", getOrdersTodayCountHandler);
  app.get("/orders/today/revenue", getOrdersTodayRevenueHandler);
  app.get("/orders/count", getOrdersCountHandler);
  app.get("/orders/revenue", getOrdersRevenueHandler);
}
