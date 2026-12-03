import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { testDatabaseConnection } from "./config/database.js";
import sessionMiddleware from "./config/session.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

// routing
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
// ==========================================
// GLOBAL MIDDLEWARE
// ==========================================

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session
app.use(sessionMiddleware);

// ==========================================
// AUTH ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

// ==========================================
// API HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: `${process.env.APP_NAME || "Authentication API"} is running`,
    version: "1.0.0",
  });
});

// ==========================================
// DATABASE HEALTH CHECK
// ==========================================

app.get("/api/health/database", async (req, res) => {
  try {
    const database = await testDatabaseConnection();

    res.status(200).json({
      success: true,
      message: "Database connection successful",
      data: database,
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use(errorMiddleware);

export default app;
