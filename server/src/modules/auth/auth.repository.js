import { randomBytes } from "node:crypto";
import { pool } from "../../config/database.js";

// ==========================================
// FIND USER BY ID
// ==========================================

export async function findUserById(userId) {
  const query = `
    SELECT
      id,
      full_name,
      email,
      phone,
      status,
      email_verified_at,
      last_login_at,
      created_at,
      updated_at
    FROM users
    WHERE id = $1
      AND deleted_at IS NULL
    LIMIT 1
  `;

  const result = await pool.query(query, [userId]);

  return result.rows[0] || null;
}

// ==========================================
// FIND USER BY EMAIL
// ==========================================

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
      last_login_at,
      created_at,
      updated_at
    FROM users
    WHERE LOWER(email) = LOWER($1)
      AND deleted_at IS NULL
    LIMIT 1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0] || null;
}

// ==========================================
// UPDATE LAST LOGIN
// ==========================================

export async function updateLastLogin(userId) {
  const query = `
    UPDATE users
    SET
      last_login_at = NOW(),
      updated_at = NOW()
    WHERE id = $1
      AND deleted_at IS NULL
    RETURNING last_login_at
  `;

  const result = await pool.query(query, [userId]);

  return result.rows[0] || null;
}

// ==========================================
// REGISTER ORGANIZATION ACCOUNT
// ==========================================

export async function registerOrganizationAccount({
  fullName,
  email,
  passwordHash,
  organizationName,
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find active Free subscription plan

    const planResult = await client.query(
      `
        SELECT id
        FROM subscription_plans
        WHERE code = 'free'
          AND is_active = TRUE
          AND is_public = TRUE
        LIMIT 1
        FOR SHARE
      `,
    );

    if (planResult.rowCount === 0) {
      throw new Error("Paket Free belum tersedia atau tidak aktif.");
    }

    const freePlanId = planResult.rows[0].id;

    // 2. Create user account

    const userResult = await client.query(
      `
        INSERT INTO users (
          full_name,
          email,
          password_hash,
          status
        )
        VALUES ($1, $2, $3, 'pending_verification')
        RETURNING
          id,
          full_name,
          email,
          status,
          created_at
      `,
      [fullName.trim(), email.trim().toLowerCase(), passwordHash],
    );

    const user = userResult.rows[0];

    // 3. Generate organization slug

    const slugBase = organizationName
      .trim()
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);

    const organizationSlug = `${
      slugBase || "organisasi"
    }-${randomBytes(4).toString("hex")}`;

    // 4. Create organization

    const organizationResult = await client.query(
      `
        INSERT INTO organizations (
          name,
          slug,
          status
        )
        VALUES ($1, $2, 'active')
        RETURNING
          id,
          name,
          slug,
          status,
          created_at
      `,
      [organizationName.trim(), organizationSlug],
    );

    const organization = organizationResult.rows[0];

    // 5. Assign user as organization Owner

    await client.query(
      `
        INSERT INTO organization_members (
          organization_id,
          user_id,
          role,
          status,
          joined_at
        )
        VALUES ($1, $2, 'owner', 'active', NOW())
      `,
      [organization.id, user.id],
    );

    // 6. Create Free subscription

    const subscriptionResult = await client.query(
      `
        INSERT INTO subscriptions (
          organization_id,
          plan_id,
          status,
          billing_cycle,
          started_at
        )
        VALUES ($1, $2, 'active', 'free', NOW())
        RETURNING
          id,
          organization_id,
          plan_id,
          status,
          billing_cycle,
          started_at
      `,
      [organization.id, freePlanId],
    );

    const subscription = subscriptionResult.rows[0];

    // 7. Record subscription history

    await client.query(
      `
        INSERT INTO subscription_history (
          subscription_id,
          organization_id,
          previous_plan_id,
          new_plan_id,
          action,
          notes,
          created_by
        )
        VALUES (
          $1,
          $2,
          NULL,
          $3,
          'created',
          $4,
          $5
        )
      `,
      [
        subscription.id,
        organization.id,
        freePlanId,
        "Organisasi memulai langganan menggunakan paket Free.",
        user.id,
      ],
    );

    // 8. Commit transaction

    await client.query("COMMIT");

    return {
      user,
      organization,
      subscription,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
