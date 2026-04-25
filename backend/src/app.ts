import Fastify from "fastify";
import cors from "@fastify/cors";
import { authPlugin } from "./plugins/auth.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { categoriesRoutes } from "./modules/categories/categories.routes.js";
import { productsRoutes } from "./modules/products/products.routes.js";
import { ordersRoutes } from "./modules/orders/orders.routes.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept", "Origin"],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  await app.register(authPlugin);
  await app.register(authRoutes);
  await app.register(categoriesRoutes);
  await app.register(productsRoutes);
  await app.register(ordersRoutes);
  app.get("/health", async () => ({ ok: true }));

  return app;
}
