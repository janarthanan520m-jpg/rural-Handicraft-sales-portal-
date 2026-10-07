import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "../server/_core/oauth";
import { registerStorageProxy } from "../server/_core/storageProxy";
import { appRouter } from "../server/routers";
import { createContext } from "../server/_core/context";
import { createRestRouter } from "../server/routes/rest";
import { requestLogger, safeErrorHandler, validateJson } from "../server/middleware/foundation";

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(requestLogger);
app.use(validateJson);
registerStorageProxy(app);
registerOAuthRoutes(app);
app.use("/api", createRestRouter());
app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
app.use(safeErrorHandler);

export default app;
