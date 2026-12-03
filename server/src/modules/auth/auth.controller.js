import {
  getAuthenticatedUser,
  registerAccount,
  loginAccount,
} from "./auth.service.js";

import {
  createEmailVerificationOtp,
  verifyEmailOtp,
  findUserForEmailVerification,
} from "./email-verification.service.js";

import {
  verifyGoogleIdToken,
  authenticateWithGoogle,
  linkGoogleAccount,
} from "./google-auth.service.js";

// ==========================================
// ESTABLISH SESSION
// ==========================================

function establishSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenerateError) => {
      if (regenerateError) return reject(regenerateError);

      req.session.user = { id: userId };

      req.session.save((saveError) => {
        if (saveError) return reject(saveError);
        resolve();
      });
    });
  });
}

// ==========================================
// GET CURRENT USER
// ==========================================

export async function getMe(req, res, next) {
  try {
    const userId = req.session?.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Kamu belum login.",
        data: null,
      });
    }

    const user = await getAuthenticatedUser(userId);

    if (!user) {
      req.session.destroy((error) => {
        if (error) console.error("Session destroy error:", error);
      });

      res.clearCookie("ilyon.sid", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      return res.status(401).json({
        success: false,
        message: "Sesi tidak valid atau akun tidak aktif.",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Data pengguna berhasil diambil.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// REGISTER
// ==========================================

export async function register(req, res, next) {
  try {
    const result = await registerAccount(req.validatedBody);

    try {
      await createEmailVerificationOtp(result.user.id);
    } catch (emailError) {
      console.error("Registration verification email error:", emailError);

      return res.status(503).json({
        success: false,
        message:
          "Registrasi berhasil, tetapi email verifikasi belum berhasil dikirim. Silakan coba meminta kode verifikasi kembali setelah beberapa saat.",
        data: {
          user: result.user,
          organization: result.organization,
          subscription: result.subscription,
        },
      });
    }

    return res.status(201).json({
      success: true,
      message:
        "Registrasi berhasil. Kode verifikasi telah dikirim ke email kamu.",
      data: {
        user: result.user,
        organization: result.organization,
        subscription: result.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// REQUEST / RESEND EMAIL VERIFICATION
// ==========================================

export async function requestEmailVerification(req, res, next) {
  try {
    const { email } = req.validatedBody;

    const user = await findUserForEmailVerification(email);

    await createEmailVerificationOtp(user.id);

    return res.status(200).json({
      success: true,
      message: "Kode verifikasi berhasil dikirim ke email kamu.",
      data: {
        email: user.email,
        expiresInMinutes: 5,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// VERIFY EMAIL
// ==========================================

export async function verifyEmail(req, res, next) {
  try {
    const { email, otp } = req.validatedBody;

    const user = await findUserForEmailVerification(email);

    const result = await verifyEmailOtp({
      userId: user.id,
      otp,
    });

    return res.status(200).json({
      success: true,
      message: result.alreadyVerified
        ? "Email sudah terverifikasi."
        : "Email berhasil diverifikasi. Silakan login ke akun kamu.",
      data: {
        user: {
          id: result.user.id,
          fullName: result.user.full_name,
          email: result.user.email,
          status: result.user.status,
          emailVerifiedAt: result.user.email_verified_at,
        },
        alreadyVerified: result.alreadyVerified,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// LOGIN EMAIL & PASSWORD
// ==========================================

export async function login(req, res, next) {
  try {
    const user = await loginAccount(req.validatedBody);

    await establishSession(req, user.id);

    return res.status(200).json({
      success: true,
      message: "Login berhasil.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GOOGLE LOGIN
// ==========================================

export async function googleLogin(req, res, next) {
  try {
    const { idToken } = req.validatedBody;

    const googleUser = await verifyGoogleIdToken(idToken);
    const result = await authenticateWithGoogle(googleUser);

    await establishSession(req, result.user.id);

    return res.status(200).json({
      success: true,
      message: result.isNewUser
        ? "Registrasi dan login dengan Google berhasil."
        : "Login dengan Google berhasil.",
      data: {
        user: result.user,
        isNewUser: result.isNewUser,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GOOGLE ACCOUNT LINK
// ==========================================

export async function googleLink(req, res, next) {
  try {
    const { idToken } = req.validatedBody;

    const googleUser = await verifyGoogleIdToken(idToken);
    const result = await linkGoogleAccount(req.user.id, googleUser);

    return res.status(200).json({
      success: true,
      message: result.alreadyLinked
        ? "Akun Google sudah terhubung."
        : "Akun Google berhasil dihubungkan.",
      data: {
        user: result.user,
        alreadyLinked: result.alreadyLinked,
      },
    });
  } catch (error) {
    next(error);
  }
}
