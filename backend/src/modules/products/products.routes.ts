import { FastifyInstance } from "fastify";
import {
  getProductsHandler,
  getProductHandler,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
  getActiveProductsCountHandler,
} from "./products.controller.js";

export async function productsRoutes(app: FastifyInstance) {
  app.get("/products", getProductsHandler);
  app.get("/products/active/count", getActiveProductsCountHandler);
  app.get("/products/:id", getProductHandler);
  app.post("/products", createProductHandler);
  app.patch("/products/:id", updateProductHandler);
  app.delete("/products/:id", deleteProductHandler);
}
