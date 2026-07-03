export enum LogLevel {
  ERROR = 'ERROR',
  WARN = 'WARN',
  INFO = 'INFO',
  DEBUG = 'DEBUG'
}

export class Logger {
  private static isDevelopment = process.env.NODE_ENV === 'development';

  static error(message: string, error?: any): void {
    console.error(`[${LogLevel.ERROR}] ${message}`, error);
  }

  static warn(message: string, data?: any): void {
    console.warn(`[${LogLevel.WARN}] ${message}`, data);
  }

  static info(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.log(`[${LogLevel.INFO}] ${message}`, data);
    }
  }

  static debug(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.log(`[${LogLevel.DEBUG}] ${message}`, data);
    }
  }
}
