import { z } from "zod";

// ==========================================
// GOOGLE AUTH VALIDATION
// ==========================================

export const googleAuthSchema = z.object({
  idToken: z
    .string()
    .min(1, "Google ID Token wajib diisi.")
    .max(8192, "Google ID Token terlalu panjang."),
});

export const googleLinkSchema = z.object({
  idToken: z
    .string()
    .min(1, "Google ID Token wajib diisi.")
    .max(8192, "Google ID Token terlalu panjang."),
});

// ==========================================
// REGISTER VALIDATION
// ==========================================

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),

  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(255, "Email maksimal 255 karakter.")
    .transform((value) => value.toLowerCase()),

  organizationName: z
    .string()
    .trim()
    .min(3, "Nama organisasi minimal 3 karakter.")
    .max(150, "Nama organisasi maksimal 150 karakter."),

  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(128, "Password maksimal 128 karakter."),
});

// ==========================================
// LOGIN VALIDATION
// ==========================================

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(255, "Email maksimal 255 karakter.")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password wajib diisi.")
    .max(128, "Password maksimal 128 karakter."),
});

// ==========================================
// REQUEST EMAIL VERIFICATION VALIDATION
// ==========================================

export const requestEmailVerificationSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(255, "Email maksimal 255 karakter.")
    .transform((value) => value.toLowerCase()),
});

// ==========================================
// VERIFY EMAIL VALIDATION
// ==========================================

export const verifyEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(255, "Email maksimal 255 karakter.")
    .transform((value) => value.toLowerCase()),

  otp: z
    .string()
    .regex(/^\d{6}$/, "Kode OTP harus terdiri dari 6 digit angka."),
});

// ==========================================
// VALIDATION MIDDLEWARE
// ==========================================

export function validateAuthBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Data yang dikirim tidak valid.",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.validatedBody = result.data;

    next();
  };
}
