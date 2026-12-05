import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env"
import routes from "./routes/route";
import helmet from "helmet"
import rateLimit from "express-rate-limit"
import { errorResponse } from "./response/response";

const app = express();

app.set("trust proxy", 1)
app.use(helmet())

const apiLimiter = rateLimit({
  windowMs: 60*1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
})

const allowedOrigins = env.CORS_ORIGIN?.split(",")
  .map((o) => o.trim())
  .filter(Boolean)

if (!allowedOrigins?.length) {
  throw new Error("CORS_ORIGIN is required")
}

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});

app.use("/api", apiLimiter)
app.use("/api", routes);

app.use((req, res) => {
  return res.status(404).json(
    errorResponse("Route not found", {})
  );
});

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    return res.status(400).json(
      errorResponse("Invalid JSON payload", {})
    );
  }

  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);

  return res.status(500).json(
    errorResponse("Internal server error", {})
  );
});

export default app;
