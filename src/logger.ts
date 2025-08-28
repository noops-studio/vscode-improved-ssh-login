import * as vscode from 'vscode';
import { Logger, ExtensionConfig } from './types';

export class ExtensionLogger implements Logger {
  private config: ExtensionConfig;
  private outputChannel: vscode.OutputChannel;

  constructor() {
    this.outputChannel = vscode.window.createOutputChannel('Improved SSH Login');
    this.config = this.getConfig();
    
    // Listen for configuration changes
    vscode.workspace.onDidChangeConfiguration(() => {
      this.config = this.getConfig();
    });
  }

  private getConfig(): ExtensionConfig {
    const config = vscode.workspace.getConfiguration('improvedSshLogin');
    return {
      enableLogging: config.get('enableLogging', true),
      logLevel: config.get('logLevel', 'info')
    };
  }

  private shouldLog(level: string): boolean {
    if (!this.config.enableLogging) {
      return false;
    }

    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevel = levels.indexOf(this.config.logLevel);
    const messageLevel = levels.indexOf(level);
    
    return messageLevel >= currentLevel;
  }

  private formatMessage(level: string, message: string, args: any[]): string {
    const timestamp = new Date().toISOString();
    const formattedArgs = args.length > 0 ? ` ${args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
    ).join(' ')}` : '';
    
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${formattedArgs}`;
  }

  private sanitizeMessage(message: string): string {
    // Remove any potential password-like patterns from log messages
    return message
      .replace(/password[:\s]*[^\s]+/gi, 'password: ***')
      .replace(/passwd[:\s]*[^\s]+/gi, 'passwd: ***')
      .replace(/secret[:\s]*[^\s]+/gi, 'secret: ***')
      .replace(/key[:\s]*[^\s]+/gi, 'key: ***');
  }

  debug(message: string, ...args: any[]): void {
    if (this.shouldLog('debug')) {
      const sanitizedMessage = this.sanitizeMessage(message);
      const formattedMessage = this.formatMessage('debug', sanitizedMessage, args);
      
      console.debug(formattedMessage);
      this.outputChannel.appendLine(formattedMessage);
    }
  }

  info(message: string, ...args: any[]): void {
    if (this.shouldLog('info')) {
      const sanitizedMessage = this.sanitizeMessage(message);
      const formattedMessage = this.formatMessage('info', sanitizedMessage, args);
      
      console.info(formattedMessage);
      this.outputChannel.appendLine(formattedMessage);
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.shouldLog('warn')) {
      const sanitizedMessage = this.sanitizeMessage(message);
      const formattedMessage = this.formatMessage('warn', sanitizedMessage, args);
      
      console.warn(formattedMessage);
      this.outputChannel.appendLine(formattedMessage);
    }
  }

  error(message: string, ...args: any[]): void {
    if (this.shouldLog('error')) {
      const sanitizedMessage = this.sanitizeMessage(message);
      const formattedMessage = this.formatMessage('error', sanitizedMessage, args);
      
      console.error(formattedMessage);
      this.outputChannel.appendLine(formattedMessage);
    }
  }

  /**
   * Show the output channel to the user
   */
  showOutput(): void {
    this.outputChannel.show();
  }

  /**
   * Clear the output channel
   */
  clear(): void {
    this.outputChannel.clear();
  }

  /**
   * Log a security event (always logged regardless of level)
   */
  securityEvent(event: string, details?: any): void {
    const timestamp = new Date().toISOString();
    const message = `[${timestamp}] [SECURITY] ${event}`;
    const detailsStr = details ? ` ${JSON.stringify(details, null, 2)}` : '';
    
    console.log(message + detailsStr);
    this.outputChannel.appendLine(message + detailsStr);
  }

  /**
   * Log connection attempt (with sanitized details)
   */
  logConnectionAttempt(hostname: string, username: string, port: number, success: boolean): void {
    this.info(`SSH connection ${success ? 'succeeded' : 'failed'}`, {
      hostname,
      username,
      port,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Log keychain operation (without sensitive data)
   */
  logKeychainOperation(operation: string, service: string, account: string, success: boolean): void {
    this.info(`Keychain ${operation} ${success ? 'succeeded' : 'failed'}`, {
      operation,
      service,
      account: this.sanitizeAccount(account),
      timestamp: new Date().toISOString()
    });
  }

  private sanitizeAccount(account: string): string {
    // Keep username but mask hostname/IP for privacy
    const parts = account.split('@');
    if (parts.length === 2) {
      const username = parts[0];
      const hostPart = parts[1];
      const hostParts = hostPart.split(':');
      if (hostParts.length === 2) {
        const hostname = hostParts[0];
        const port = hostParts[1];
        // Mask hostname but keep port
        const maskedHostname = hostname.length > 4 ? 
          `${hostname.substring(0, 2)}***${hostname.substring(hostname.length - 2)}` : 
          '***';
        return `${username}@${maskedHostname}:${port}`;
      }
    }
    return '***';
  }
}
