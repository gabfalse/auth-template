import argon2 from "argon2";

import {
  findUserById,
  findUserByEmail,
  updateLastLogin,
  registerOrganizationAccount,
} from "./auth.repository.js";

// ==========================================
// GET AUTHENTICATED USER
// ==========================================

export async function getAuthenticatedUser(userId) {
  if (!userId) return null;

  const user = await findUserById(userId);

  if (!user || user.status !== "active") {
    return null;
  }

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    phone: user.phone,
    status: user.status,
    emailVerifiedAt: user.email_verified_at,
    lastLoginAt: user.last_login_at,
    createdAt: user.created_at,
  };
}

// ==========================================
// REGISTER ORGANIZATION ACCOUNT
// ==========================================

export async function registerAccount(data) {
  const passwordHash = await argon2.hash(data.password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  try {
    const result = await registerOrganizationAccount({
      fullName: data.fullName,
      email: data.email,
      organizationName: data.organizationName,
      passwordHash,
    });

    return {
      user: {
        id: result.user.id,
        fullName: result.user.full_name,
        email: result.user.email,
        status: result.user.status,
        createdAt: result.user.created_at,
      },
      organization: {
        id: result.organization.id,
        name: result.organization.name,
        slug: result.organization.slug,
        status: result.organization.status,
      },
      subscription: {
        id: result.subscription.id,
        status: result.subscription.status,
        billingCycle: result.subscription.billing_cycle,
      },
    };
  } catch (error) {
    if (error.code === "23505") {
      if (error.constraint === "uq_users_email_lower") {
        const conflictError = new Error(
          "Email sudah terdaftar. Silakan gunakan email lain.",
        );
        conflictError.statusCode = 409;
        throw conflictError;
      }

      if (error.constraint === "uq_one_active_organization_per_owner") {
        const conflictError = new Error("Akun ini sudah memiliki organisasi.");
        conflictError.statusCode = 409;
        throw conflictError;
      }
    }

    throw error;
  }
}
// ==========================================
// LOGIN ACCOUNT
// ==========================================

export async function loginAccount({ email, password }) {
  const user = await findUserByEmail(email);

  if (!user || !user.password_hash) {
    const error = new Error("Email atau password tidak sesuai.");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== "active") {
    const error = new Error(
      user.status === "pending_verification"
        ? "Akun belum diverifikasi. Silakan verifikasi email terlebih dahulu."
        : "Akun tidak dapat digunakan.",
    );

    error.statusCode = 403;
    throw error;
  }

  const passwordIsValid = await argon2.verify(user.password_hash, password);

  if (!passwordIsValid) {
    const error = new Error("Email atau password tidak sesuai.");
    error.statusCode = 401;
    throw error;
  }

  await updateLastLogin(user.id);

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    phone: user.phone,
    status: user.status,
    emailVerifiedAt: user.email_verified_at,
    lastLoginAt: new Date(),
    createdAt: user.created_at,
  };
}
