import { Router } from "express";

import {
  getMe,
  register,
  login,
  googleLogin,
  googleLink,
  requestEmailVerification,
  verifyEmail,
} from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
  googleAuthSchema,
  googleLinkSchema,
  requestEmailVerificationSchema,
  verifyEmailSchema,
  validateAuthBody,
} from "./auth.validation.js";

import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Current authenticated user
router.get("/me", getMe);

// Organization registration
router.post("/register", validateAuthBody(registerSchema), register);

// Email and password login
router.post("/login", validateAuthBody(loginSchema), login);

// ==========================================
// EMAIL VERIFICATION ROUTES
// ==========================================

// Request or resend verification OTP
router.post(
  "/email-verification/request",
  validateAuthBody(requestEmailVerificationSchema),
  requestEmailVerification,
);

// Verify email using OTP
router.post(
  "/email-verification/verify",
  validateAuthBody(verifyEmailSchema),
  verifyEmail,
);

// ==========================================
// GOOGLE AUTHENTICATION ROUTES
// ==========================================

// Google login / registration
router.post("/google", validateAuthBody(googleAuthSchema), googleLogin);

// Connect Google account
router.post(
  "/google/link",
  requireAuth,
  validateAuthBody(googleLinkSchema),
  googleLink,
);

export default router;
