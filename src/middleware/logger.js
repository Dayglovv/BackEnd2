'use strict';

function logger(req, res, next) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const timestamp = new Date().toISOString();
    const duration = Date.now() - startedAt;
    const shortId = req.id.slice(0, 8);
    console.log(`[${timestamp}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });
  next();
}

module.exports = logger;
