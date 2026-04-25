import { FastifyInstance } from "fastify";
import { ZodError } from "zod";

export async function authPlugin(app: FastifyInstance) {
  app.setErrorHandler((error, _request, reply) => {
    const safeError = error as {
      statusCode?: number;
      name?: string;
      message?: string;
    };
    let statusCode = safeError.statusCode ?? 500;

    let message = safeError.message || "Unexpected error";

    if (error instanceof ZodError) {
      message = error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      statusCode = 400;
    }

    return reply.status(statusCode).send({
      statusCode,
      error: safeError.name || "InternalServerError",
      message,
    });
  });
}
