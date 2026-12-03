import { pool } from "../../config/database.js";

export async function findGoogleProvider(providerUserId) {
  const query = `
    SELECT
      p.id AS provider_id,
      p.user_id,
      p.provider_email,
      p.provider_email_verified,
      u.full_name,
      u.email,
      u.phone,
      u.status,
      u.email_verified_at,
      u.deleted_at
    FROM user_auth_providers p
    JOIN users u ON u.id = p.user_id
    WHERE p.provider = 'google'
      AND p.provider_user_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [providerUserId]);

  return result.rows[0] || null;
}

export async function findUserByEmail(email) {
  const query = `
    SELECT
      id,
      full_name,
      email,
      phone,
      password_hash,
      status,
      email_verified_at,
      deleted_at
    FROM users
    WHERE LOWER(email) = LOWER($1)
    LIMIT 1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0] || null;
}

export async function createGoogleUser(connection, googleUser) {
  const query = `
    INSERT INTO users (
      full_name,
      email,
      password_hash,
      status,
      email_verified_at,
      created_at,
      updated_at
    )
    VALUES ($1, $2, NULL, 'active', NOW(), NOW(), NOW())
    RETURNING id, full_name, email, status
  `;

  const result = await connection.query(query, [
    googleUser.fullName,
    googleUser.email,
  ]);

  return result.rows[0];
}

export async function createGoogleProvider(connection, userId, googleUser) {
  const query = `
    INSERT INTO user_auth_providers (
      user_id,
      provider,
      provider_user_id,
      provider_email,
      provider_email_verified,
      created_at,
      updated_at
    )
    VALUES ($1, 'google', $2, $3, $4, NOW(), NOW())
    RETURNING id
  `;

  const result = await connection.query(query, [
    userId,
    googleUser.providerUserId,
    googleUser.email,
    googleUser.emailVerified,
  ]);

  return result.rows[0];
}
