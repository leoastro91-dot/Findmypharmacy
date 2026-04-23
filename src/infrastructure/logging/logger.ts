export interface Logger {
  info: (message: string, metadata?: Record<string, unknown>) => void;
  warn: (message: string, metadata?: Record<string, unknown>) => void;
  error: (message: string, metadata?: Record<string, unknown>) => void;
}

const log = (level: 'info' | 'warn' | 'error', message: string, metadata?: Record<string, unknown>) => {
  console[level](
    JSON.stringify({
      level,
      message,
      metadata,
      timestamp: new Date().toISOString()
    })
  );
};

export const logger: Logger = {
  info: (message, metadata) => log('info', message, metadata),
  warn: (message, metadata) => log('warn', message, metadata),
  error: (message, metadata) => log('error', message, metadata)
};
