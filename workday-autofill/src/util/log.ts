import path from 'path';
import { createLogger, format, transports } from 'winston';
import { ensureDir } from './files';

export async function buildLogger(runDir: string) {
  await ensureDir(runDir);
  const logPath = path.join(runDir, 'run.log');

  return createLogger({
    level: 'info',
    format: format.combine(
      format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      format.printf((info) => `${info.timestamp} [${info.level}] ${info.message}`)
    ),
    transports: [
      new transports.Console({
        format: format.combine(format.colorize(), format.simple()),
      }),
      new transports.File({ filename: logPath }),
    ],
  });
}
