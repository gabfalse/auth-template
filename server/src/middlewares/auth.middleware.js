import { getAuthenticatedUser } from "../modules/auth/auth.service.js";

export async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Silakan login terlebih dahulu.",
        data: null,
      });
    }

    const user = await getAuthenticatedUser(userId);

    if (!user) {
      return req.session.destroy((error) => {
        if (error) {
          return next(error);
        }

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
      });
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}
