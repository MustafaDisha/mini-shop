import { FastifyReply } from "fastify";

export function sendSuccess(reply: FastifyReply, data: any, statusCode = 200) {
  return reply.status(statusCode).send(data);
}

export function sendCreated(reply: FastifyReply, data: any) {
  return sendSuccess(reply, data, 201);
}
