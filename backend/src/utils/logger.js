/**
 * Structured logger utility.
 * Provides log levels, timestamps, and consistent formatting.
 * In production, replace console.* calls with this logger for
 * structured JSON output.
 */

const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

const currentLevel = LOG_LEVELS[process.env.LOG_LEVEL] ?? LOG_LEVELS.info;

function formatTimestamp() {
  return new Date().toISOString();
}

function formatMessage(level, message, meta) {
  const entry = {
    timestamp: formatTimestamp(),
    level,
    message,
    ...meta
  };
  return JSON.stringify(entry);
}

const logger = {
  debug(message, meta = {}) {
    if (currentLevel <= LOG_LEVELS.debug) {
      console.debug(formatMessage('DEBUG', message, meta));
    }
  },

  info(message, meta = {}) {
    if (currentLevel <= LOG_LEVELS.info) {
      console.log(formatMessage('INFO', message, meta));
    }
  },

  warn(message, meta = {}) {
    if (currentLevel <= LOG_LEVELS.warn) {
      console.warn(formatMessage('WARN', message, meta));
    }
  },

  error(message, meta = {}) {
    if (currentLevel <= LOG_LEVELS.error) {
      console.error(formatMessage('ERROR', message, meta));
    }
  },

  /**
   * Express middleware that attaches a request ID and logs incoming requests.
   */
  requestLogger(req, res, next) {
    const start = Date.now();
    const requestId = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    req.requestId = requestId;

    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info(`${req.method} ${req.originalUrl}`, {
        requestId,
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration: `${duration}ms`
      });
    });

    next();
  }
};

module.exports = logger;
