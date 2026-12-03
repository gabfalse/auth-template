import { pool } from "../../config/database.js";

// ==========================================
// FIND LATEST EMAIL VERIFICATION TOKEN
// ==========================================

export async function findLatestEmailVerificationToken(userId) {
  const result = await pool.query(
    `
      SELECT
        id,
        user_id,
        token_hash,
        expires_at,
        consumed_at,
        attempt_count,
        created_at
      FROM email_verification_tokens
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [userId],
  );

  return result.rows[0] || null;
}

// ==========================================
// CREATE EMAIL VERIFICATION TOKEN
// ==========================================

export async function createEmailVerificationToken({
  userId,
  tokenHash,
  expiresAt,
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock user row to serialize token creation
    const userResult = await client.query(
      `
        SELECT id, status
        FROM users
        WHERE id = $1
          AND deleted_at IS NULL
        FOR UPDATE
      `,
      [userId],
    );

    if (userResult.rowCount === 0) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    if (userResult.rows[0].status !== "pending_verification") {
      throw new Error("Akun tidak memerlukan verifikasi email.");
    }

    // Check resend cooldown
    const latestResult = await client.query(
      `
        SELECT created_at
        FROM email_verification_tokens
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 1
      `,
      [userId],
    );

    if (latestResult.rowCount > 0) {
      const createdAt = new Date(latestResult.rows[0].created_at);
      const elapsedSeconds = (Date.now() - createdAt.getTime()) / 1000;

      if (elapsedSeconds < 60) {
        await client.query("ROLLBACK");

        return {
          cooldown: true,
          remainingSeconds: Math.ceil(60 - elapsedSeconds),
        };
      }
    }

    // Invalidate previous unused tokens
    await client.query(
      `
        UPDATE email_verification_tokens
        SET consumed_at = NOW()
        WHERE user_id = $1
          AND consumed_at IS NULL
      `,
      [userId],
    );

    // Insert new token
    const tokenResult = await client.query(
      `
        INSERT INTO email_verification_tokens (
          user_id,
          token_hash,
          expires_at
        )
        VALUES ($1, $2, $3)
        RETURNING
          id,
          user_id,
          expires_at,
          attempt_count,
          created_at
      `,
      [userId, tokenHash, expiresAt],
    );

    await client.query("COMMIT");

    return {
      cooldown: false,
      token: tokenResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// ==========================================
// FIND ACTIVE VERIFICATION TOKEN
// ==========================================

export async function findActiveEmailVerificationToken(userId) {
  const result = await pool.query(
    `
      SELECT
        id,
        user_id,
        token_hash,
        expires_at,
        consumed_at,
        attempt_count,
        created_at
      FROM email_verification_tokens
      WHERE user_id = $1
        AND consumed_at IS NULL
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [userId],
  );

  return result.rows[0] || null;
}

// ==========================================
// INCREMENT VERIFICATION ATTEMPT
// ==========================================

export async function incrementEmailVerificationAttempt(tokenId) {
  const result = await pool.query(
    `
      UPDATE email_verification_tokens
      SET attempt_count = attempt_count + 1
      WHERE id = $1
        AND consumed_at IS NULL
        AND attempt_count < 5
      RETURNING attempt_count
    `,
    [tokenId],
  );

  return result.rows[0] || null;
}

// ==========================================
// ACTIVATE USER AFTER VERIFICATION
// ==========================================

export async function activateUserAfterEmailVerification({ userId, tokenId }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const tokenResult = await client.query(
      `
        SELECT id
        FROM email_verification_tokens
        WHERE id = $1
          AND user_id = $2
          AND consumed_at IS NULL
          AND expires_at > NOW()
          AND attempt_count < 5
        FOR UPDATE
      `,
      [tokenId, userId],
    );

    if (tokenResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const userResult = await client.query(
      `
        UPDATE users
        SET
          status = 'active',
          email_verified_at = NOW(),
          updated_at = NOW()
        WHERE id = $1
          AND status = 'pending_verification'
          AND deleted_at IS NULL
        RETURNING
          id,
          full_name,
          email,
          status,
          email_verified_at
      `,
      [userId],
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      `
        UPDATE email_verification_tokens
        SET consumed_at = NOW()
        WHERE id = $1
      `,
      [tokenId],
    );

    await client.query("COMMIT");

    return userResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
