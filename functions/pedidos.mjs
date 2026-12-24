import "reflect-metadata";
import { join } from "node:path";
import { attachDatabasePool } from "@neon/functions";
import inject from "light-my-request";
import { DataSource } from "typeorm";
// O tsc preserva os metadados dos decorators necessários ao Nest e ao TypeORM.
import { createApp } from "../dist/src/app.js";

async function initialize() {
  const app = await createApp(join(import.meta.dirname, "swagger"));
  await app.init();
  attachDatabasePool(app.get(DataSource).driver.master);
  return app.getHttpAdapter().getInstance();
}

let server;
export default async function handle(request) {
  const maxBytes = 100 * 1024;
  if (Number(request.headers.get("content-length")) > maxBytes) {
    return Response.json({ statusCode: 413, message: "Corpo muito grande" }, { status: 413 });
  }
  const payload = request.body ? Buffer.from(await request.arrayBuffer()) : undefined;
  if (payload && payload.length > maxBytes) {
    return Response.json({ statusCode: 413, message: "Corpo muito grande" }, { status: 413 });
  }
  server ??= initialize().catch(error => {
    server = undefined;
    throw error;
  });
  const url = new URL(request.url);
  const headers = Object.fromEntries(request.headers);
  delete headers["transfer-encoding"];
  const result = await inject(await server, {
    method: request.method,
    url: url.pathname + url.search,
    headers,
    payload
  });
  const body = result.rawPayload.length ? result.rawPayload : null;
  return new Response(body, {
    status: result.statusCode,
    headers: { "content-type": result.headers["content-type"] ?? "application/json", "cache-control": "no-store" }
  });
}
