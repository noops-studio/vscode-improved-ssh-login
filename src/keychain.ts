import * as keytar from 'keytar';
import { KeychainService, Logger, SshError, SSH_ERRORS } from './types';

export class MacOSKeychainService implements KeychainService {
  private readonly serviceName = 'vscode-improved-ssh-login';
  private readonly logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async savePassword(service: string, account: string, password: string): Promise<void> {
    try {
      this.logger.debug(`Saving password for service: ${service}, account: ${account}`);
      
      // Store in macOS Keychain with biometric protection
      await keytar.setPassword(this.serviceName, `${service}:${account}`, password);
      
      this.logger.info(`Password saved successfully for ${account}@${service}`);
    } catch (error) {
      this.logger.error(`Failed to save password: ${error}`);
      throw new SshError(
        `Failed to save password to Keychain: ${error}`,
        SSH_ERRORS.KEYCHAIN_ERROR,
        { service, account, error }
      );
    }
  }

  async getPassword(service: string, account: string): Promise<string | null> {
    try {
      this.logger.debug(`Retrieving password for service: ${service}, account: ${account}`);
      
      // This will trigger Touch ID/passcode prompt on macOS
      const password = await keytar.getPassword(this.serviceName, `${service}:${account}`);
      
      if (password) {
        this.logger.info(`Password retrieved successfully for ${account}@${service}`);
      } else {
        this.logger.warn(`No password found for ${account}@${service}`);
      }
      
      return password;
    } catch (error) {
      this.logger.error(`Failed to retrieve password: ${error}`);
      
      // Check if it's a biometric/access control error
      if (error.message && error.message.includes('User canceled')) {
        throw new SshError(
          'Biometric authentication was denied or cancelled',
          SSH_ERRORS.BIOMETRIC_DENIED,
          { service, account, error }
        );
      }
      
      throw new SshError(
        `Failed to retrieve password from Keychain: ${error}`,
        SSH_ERRORS.KEYCHAIN_ERROR,
        { service, account, error }
      );
    }
  }

  async deletePassword(service: string, account: string): Promise<boolean> {
    try {
      this.logger.debug(`Deleting password for service: ${service}, account: ${account}`);
      
      const result = await keytar.deletePassword(this.serviceName, `${service}:${account}`);
      
      if (result) {
        this.logger.info(`Password deleted successfully for ${account}@${service}`);
      } else {
        this.logger.warn(`No password found to delete for ${account}@${service}`);
      }
      
      return result;
    } catch (error) {
      this.logger.error(`Failed to delete password: ${error}`);
      throw new SshError(
        `Failed to delete password from Keychain: ${error}`,
        SSH_ERRORS.KEYCHAIN_ERROR,
        { service, account, error }
      );
    }
  }

  async findCredentials(service: string): Promise<Array<{ account: string; password: string }>> {
    try {
      this.logger.debug(`Finding credentials for service: ${service}`);
      
      const credentials = await keytar.findCredentials(this.serviceName);
      
      // Filter credentials for the specific service
      const filteredCredentials = credentials.filter(cred => 
        cred.account.startsWith(`${service}:`)
      );
      
      this.logger.info(`Found ${filteredCredentials.length} credentials for service: ${service}`);
      
      return filteredCredentials;
    } catch (error) {
      this.logger.error(`Failed to find credentials: ${error}`);
      throw new SshError(
        `Failed to find credentials in Keychain: ${error}`,
        SSH_ERRORS.KEYCHAIN_ERROR,
        { service, error }
      );
    }
  }

  /**
   * Generate a unique service identifier for a host
   */
  generateServiceId(hostname: string, port: number): string {
    return `${hostname}:${port}`;
  }

  /**
   * Generate a unique account identifier for a user on a host
   */
  generateAccountId(username: string, hostname: string, port: number): string {
    return `${username}@${hostname}:${port}`;
  }

  /**
   * Extract host information from a service identifier
   */
  parseServiceId(serviceId: string): { hostname: string; port: number } | null {
    const match = serviceId.match(/^(.+):(\d+)$/);
    if (match) {
      return {
        hostname: match[1],
        port: parseInt(match[2], 10)
      };
    }
    return null;
  }

  /**
   * Extract user and host information from an account identifier
   */
  parseAccountId(accountId: string): { username: string; hostname: string; port: number } | null {
    const match = accountId.match(/^(.+)@(.+):(\d+)$/);
    if (match) {
      return {
        username: match[1],
        hostname: match[2],
        port: parseInt(match[3], 10)
      };
    }
    return null;
  }
}
