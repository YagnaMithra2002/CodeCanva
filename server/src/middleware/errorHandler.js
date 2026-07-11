export function errorHandler(err, req, res, next) {
  console.error('[error]', err);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: `File too large. Maximum upload size is ${req.app?.locals?.maxFileSizeMb || 10}MB.`,
      });
    }
    return res.status(400).json({ error: err.message || 'Upload failed' });
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
