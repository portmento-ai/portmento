import Fastify, { FastifyRequest, FastifyReply } from "fastify";
import cors from "@fastify/cors";
import { copilotRuntimeNodeHttpEndpoint } from "@copilotkit/runtime";
import { config } from "./config.js";
import { buildRuntime, serviceAdapter } from "./runtime.js";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: config.corsOrigin === "*" ? true : config.corsOrigin,
  credentials: true,
  allowedHeaders: "*",
});

app.get("/health", async () => ({ ok: true }));

app.get("/info", async () => ({
  agents: [
    {
      id: "portmento_agent",
      name: "Portmento Agent",
      description: "Portmento AI agent",
    },
  ],
}));

async function copilotHandler(request: FastifyRequest, reply: FastifyReply) {
  // CopilotKit writes directly to the underlying Node response stream.
  // Tell Fastify we're taking over the response lifecycle (required for streaming).
  reply.hijack();

  const headers = request.headers as Record<string, string | undefined>;
  const runtime = buildRuntime(headers);

  const handleRequest = copilotRuntimeNodeHttpEndpoint({
    runtime,
    serviceAdapter,
    endpoint: config.endpoint,
  });

  await handleRequest(request.raw, reply.raw);
  return reply;
}

app.register(async (instance) => {
  // Prevent Fastify from consuming the request stream before CopilotKit reads it.
  instance.addContentTypeParser(
    "application/json",
    (_req, _payload, done) => done(null, undefined)
  );

  instance.get(config.endpoint, copilotHandler);
  instance.post(config.endpoint, copilotHandler);
});

app.listen({ port: config.port, host: config.host });
