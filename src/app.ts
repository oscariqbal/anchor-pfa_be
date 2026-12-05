import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env"
import routes from "./routes/route";

const app = express();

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

app.use("/api", routes);

export default app;
