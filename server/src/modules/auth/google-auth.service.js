import { OAuth2Client } from "google-auth-library";
import { pool } from "../../config/database.js";

import {
  findGoogleProvider,
  findUserByEmail,
  createGoogleUser,
  createGoogleProvider,
} from "./google-auth.repository.js";

const googleClient = new OAuth2Client();

function authError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// ==========================================
// VERIFY GOOGLE ID TOKEN
// ==========================================

export async function verifyGoogleIdToken(idToken) {
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID belum dikonfigurasi.");
  }

  if (!idToken || typeof idToken !== "string") {
    throw authError("Google ID Token tidak valid.");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: clientId,
  });

  const payload = ticket.getPayload();

  if (
    !payload ||
    !payload.sub ||
    !payload.email ||
    payload.email_verified !== true
  ) {
    throw authError(
      "Identitas Google tidak valid atau belum terverifikasi.",
      401,
    );
  }

  return {
    provider: "google",
    providerUserId: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: true,
    fullName: payload.name || null,
    picture: payload.picture || null,
  };
}

// ==========================================
// GOOGLE LOGIN / REGISTER
// ==========================================

export async function authenticateWithGoogle(googleUser) {
  // 1. Cari identitas Google yang sudah terhubung
  const existingProvider = await findGoogleProvider(googleUser.providerUserId);

  if (existingProvider) {
    if (existingProvider.deleted_at) {
      throw authError("Akun ini sudah tidak tersedia.", 403);
    }

    if (existingProvider.status !== "active") {
      throw authError("Akun tidak aktif atau ditangguhkan.", 403);
    }

    return {
      user: {
        id: existingProvider.user_id,
        fullName: existingProvider.full_name,
        email: existingProvider.email,
        status: existingProvider.status,
      },
      isNewUser: false,
    };
  }

  // 2. Periksa apakah email sudah digunakan akun Ilyon
  const existingUser = await findUserByEmail(googleUser.email);

  if (existingUser) {
    if (existingUser.deleted_at) {
      throw authError(
        "Email ini terdaftar pada akun yang sudah dihapus. Silakan hubungi administrator.",
        409,
      );
    }

    throw authError(
      "Email sudah memiliki akun Ilyon. Silakan login menggunakan akun lama, kemudian hubungkan Google melalui Pengaturan Akun.",
      409,
    );
  }

  // 3. Buat akun baru dan identitas Google dalam satu transaksi
  const connection = await pool.connect();

  try {
    await connection.query("BEGIN");

    const user = await createGoogleUser(connection, {
      ...googleUser,
      fullName: googleUser.fullName || googleUser.email.split("@")[0],
    });

    await createGoogleProvider(connection, user.id, googleUser);

    await connection.query("COMMIT");

    return {
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        status: user.status,
      },
      isNewUser: true,
    };
  } catch (error) {
    await connection.query("ROLLBACK");

    if (error.code === "23505") {
      throw authError(
        "Akun sudah terdaftar atau sedang diproses. Silakan coba login kembali.",
        409,
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

// ==========================================
// LINK GOOGLE TO EXISTING ACCOUNT
// ==========================================

export async function linkGoogleAccount(userId, googleUser) {
  if (!userId) {
    throw authError("Pengguna belum login.", 401);
  }

  const connection = await pool.connect();

  try {
    await connection.query("BEGIN");

    // 1. Pastikan akun Ilyon aktif
    const userResult = await connection.query(
      `
        SELECT id, full_name, email, status
        FROM users
        WHERE id = $1
          AND status = 'active'
          AND deleted_at IS NULL
        FOR UPDATE
      `,
      [userId],
    );

    const user = userResult.rows[0];

    if (!user) {
      throw authError("Akun Ilyon tidak ditemukan atau tidak aktif.", 403);
    }

    // 2. Pastikan identitas Google belum terhubung ke akun lain
    const providerResult = await connection.query(
      `
        SELECT id, user_id
        FROM user_auth_providers
        WHERE provider = 'google'
          AND provider_user_id = $1
        FOR UPDATE
      `,
      [googleUser.providerUserId],
    );

    const existingProvider = providerResult.rows[0];

    if (existingProvider) {
      if (existingProvider.user_id !== userId) {
        throw authError(
          "Akun Google ini sudah terhubung ke akun Ilyon lain.",
          409,
        );
      }

      await connection.query("COMMIT");

      return {
        alreadyLinked: true,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
        },
      };
    }

    // 3. Jangan hubungkan jika email dimiliki akun Ilyon lain
    const emailResult = await connection.query(
      `
        SELECT id
        FROM users
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1
      `,
      [googleUser.email],
    );

    const emailOwner = emailResult.rows[0];

    if (emailOwner && emailOwner.id !== userId) {
      throw authError("Email Google ini sudah digunakan akun Ilyon lain.", 409);
    }

    // 4. Hubungkan Google ke akun yang sedang login
    await createGoogleProvider(connection, userId, googleUser);

    await connection.query("COMMIT");

    return {
      alreadyLinked: false,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    };
  } catch (error) {
    await connection.query("ROLLBACK");

    if (error.code === "23505") {
      throw authError("Akun Google sudah terhubung atau sedang diproses.", 409);
    }

    throw error;
  } finally {
    connection.release();
  }
}
