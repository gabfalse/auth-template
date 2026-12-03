import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./database.js";

const PgSession = connectPgSimple(session);

const isProduction = process.env.NODE_ENV === "production";

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET belum dikonfigurasi.");
}

const sessionStore = new PgSession({
  pool,
  tableName: "user_sessions",
  createTableIfMissing: false,
  pruneSessionInterval: 15 * 60,
});

const sessionMiddleware = session({
  store: sessionStore,
  name: "ilyon.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  },
});

export default sessionMiddleware;
