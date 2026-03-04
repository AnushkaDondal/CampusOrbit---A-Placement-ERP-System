import { config } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.path}:`, err.message);
  if (config.NODE_ENV === 'development') console.error(err.stack);

  const status = err.status || err.statusCode || 500;
  const message = config.NODE_ENV === 'production' && status === 500
    ? 'Internal server error'
    : err.message;

  res.status(status).json({ success: false, error: message });
}
