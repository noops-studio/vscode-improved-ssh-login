export interface SshHost {
  id: string;
  label: string;
  hostname: string;
  username: string;
  port: number;
  lastUsed?: Date;
  createdAt: Date;
}

export interface SshCredentials {
  hostname: string;
  username: string;
  port: number;
  password: string;
}

export interface SaveHostRequest {
  hostname: string;
  username: string;
  port: number;
  password: string;
  label?: string;
}

export interface UpdateHostRequest {
  id: string;
  hostname?: string;
  username?: string;
  port?: number;
  password?: string;
  label?: string;
}

export interface KeychainService {
  savePassword(service: string, account: string, password: string): Promise<void>;
  getPassword(service: string, account: string): Promise<string | null>;
  deletePassword(service: string, account: string): Promise<boolean>;
  findCredentials(service: string): Promise<Array<{ account: string; password: string }>>;
}

export interface Logger {
  debug(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
}

export interface ExtensionConfig {
  enableLogging: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export class SshError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'SshError';
  }
}

export const SSH_ERRORS = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  NETWORK_ERROR: 'NETWORK_ERROR',
  KEYCHAIN_ERROR: 'KEYCHAIN_ERROR',
  BIOMETRIC_DENIED: 'BIOMETRIC_DENIED',
  HOST_NOT_FOUND: 'HOST_NOT_FOUND',
  CONNECTION_REFUSED: 'CONNECTION_REFUSED',
  AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
  UNSUPPORTED_AUTH_METHOD: 'UNSUPPORTED_AUTH_METHOD'
} as const;

export type SshErrorCode = typeof SSH_ERRORS[keyof typeof SSH_ERRORS];
