import cors from "@fastify/cors";
import { FastifyInstance } from "fastify";

export async function corsPlugin(app: FastifyInstance) {
  await app.register(cors, {
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept", "Origin"],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });
}
