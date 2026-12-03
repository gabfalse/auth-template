import { randomInt, createHash, timingSafeEqual } from "node:crypto";
import { sendVerificationEmail } from "./email.service.js";
import { findUserByEmail, findUserById } from "./auth.repository.js";

import {
  createEmailVerificationToken,
  findActiveEmailVerificationToken,
  incrementEmailVerificationAttempt,
  activateUserAfterEmailVerification,
} from "./email-verification.repository.js";

// ==========================================
// CONFIGURATION
// ==========================================

const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 5;

// ==========================================
// GENERATE OTP
// ==========================================

function generateOtp() {
  return randomInt(0, 1000000).toString().padStart(6, "0");
}

// ==========================================
// HASH OTP
// ==========================================

function hashOtp(otp) {
  return createHash("sha256").update(otp).digest("hex");
}

// ==========================================
// SAFE HASH COMPARISON
// ==========================================

function compareOtpHash(inputHash, storedHash) {
  const inputBuffer = Buffer.from(inputHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  if (inputBuffer.length !== storedBuffer.length) {
    return false;
  }

  return timingSafeEqual(inputBuffer, storedBuffer);
}

// ==========================================
// CREATE EMAIL VERIFICATION OTP
// ==========================================

export async function createEmailVerificationOtp(userId) {
  const user = await findUserById(userId);

  if (!user) {
    const error = new Error("Pengguna tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  if (user.status !== "pending_verification") {
    const error = new Error("Akun tidak memerlukan verifikasi email.");
    error.statusCode = 400;
    throw error;
  }

  const otp = generateOtp();
  const tokenHash = hashOtp(otp);

  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  const result = await createEmailVerificationToken({
    userId,
    tokenHash,
    expiresAt,
  });

  if (result.cooldown) {
    const error = new Error(
      `Silakan tunggu ${result.remainingSeconds} detik sebelum meminta OTP baru.`,
    );
    error.statusCode = 429;
    throw error;
  }

  await sendVerificationEmail({
    email: user.email,
    fullName: user.full_name,
    otp,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
    },
    expiresAt,
  };
}

// ==========================================
// VERIFY EMAIL OTP
// ==========================================

export async function verifyEmailOtp({ userId, otp }) {
  const user = await findUserById(userId);

  if (!user) {
    const error = new Error("Pengguna tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  if (user.status === "active") {
    return {
      alreadyVerified: true,
      user,
    };
  }

  if (user.status !== "pending_verification") {
    const error = new Error("Akun tidak dapat diverifikasi.");
    error.statusCode = 403;
    throw error;
  }

  const token = await findActiveEmailVerificationToken(userId);

  if (!token) {
    const error = new Error("OTP tidak ditemukan. Silakan minta OTP baru.");
    error.statusCode = 400;
    throw error;
  }

  if (new Date(token.expires_at).getTime() <= Date.now()) {
    const error = new Error("OTP sudah kedaluwarsa. Silakan minta OTP baru.");
    error.statusCode = 400;
    throw error;
  }

  if (token.attempt_count >= MAX_OTP_ATTEMPTS) {
    const error = new Error(
      "Batas percobaan OTP sudah tercapai. Silakan minta OTP baru.",
    );
    error.statusCode = 429;
    throw error;
  }

  const inputHash = hashOtp(otp);

  if (!compareOtpHash(inputHash, token.token_hash.trim())) {
    await incrementEmailVerificationAttempt(token.id);

    const error = new Error("Kode OTP tidak sesuai.");
    error.statusCode = 400;
    throw error;
  }

  const verifiedUser = await activateUserAfterEmailVerification({
    userId,
    tokenId: token.id,
  });

  if (!verifiedUser) {
    const error = new Error("Verifikasi gagal. Silakan minta OTP baru.");
    error.statusCode = 400;
    throw error;
  }

  return {
    alreadyVerified: false,
    user: verifiedUser,
  };
}

// ==========================================
// FIND USER FOR EMAIL VERIFICATION
// ==========================================

export async function findUserForEmailVerification(email) {
  const user = await findUserByEmail(email);

  if (!user) {
    const error = new Error("Data akun tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    status: user.status,
  };
}
