import type { ErrorRequestHandler, RequestHandler } from "express";
import { runtimeConfig } from "../config/runtime";

export const requestLogger: RequestHandler = (req, _res, next) => {
  const started = Date.now();
  _res.on("finish", () => console.info(`[HTTP] ${req.method} ${req.originalUrl} ${_res.statusCode} ${Date.now() - started}ms`));
  next();
};

export const validateJson: RequestHandler = (req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method) && (!req.is("application/json") || typeof req.body !== "object" || req.body === null)) {
    return res.status(400).json({ error: "A JSON request body is required" });
  }
  next();
};

export const safeErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("[HTTP] Unhandled error", error);
  if (res.headersSent) return;
  res.status(500).json({ error: runtimeConfig.nodeEnv === "production" ? "Internal server error" : "Request failed" });
};
