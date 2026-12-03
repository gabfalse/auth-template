export function errorMiddleware(error, req, res, next) {
  console.error("API Error:", {
    method: req.method,
    path: req.originalUrl,
    message: error.message,
    stack: error.stack,
  });

  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;

  const message =
    statusCode === 500
      ? "Terjadi kesalahan pada server."
      : error.message || "Permintaan tidak dapat diproses.";

  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
}
