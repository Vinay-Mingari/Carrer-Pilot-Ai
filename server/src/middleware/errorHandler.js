export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error?.name === 'MulterError') {
    return res.status(error.code === 'LIMIT_FILE_SIZE' ? 400 : 400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Resume PDF must be 5MB or smaller.' : error.message });
  }
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  const status = Number(error?.status) || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ message: status >= 500 ? 'An unexpected server error occurred.' : error.message });
}
