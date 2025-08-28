import * as vscode from 'vscode';
import { SshHost, SaveHostRequest, UpdateHostRequest, SshError, SSH_ERRORS } from './types';

export class UIService {
  private readonly logger: vscode.OutputChannel;

  constructor() {
    this.logger = vscode.window.createOutputChannel('Improved SSH Login');
  }

  /**
   * Show input form for saving a new host
   */
  async showSaveHostForm(): Promise<SaveHostRequest | undefined> {
    try {
      const hostname = await vscode.window.showInputBox({
        prompt: 'Enter hostname or IP address',
        placeHolder: '192.168.1.100 or server.example.com',
        validateInput: this.validateHostname
      });

      if (!hostname) return undefined;

      const username = await vscode.window.showInputBox({
        prompt: 'Enter username',
        placeHolder: 'admin',
        validateInput: this.validateUsername
      });

      if (!username) return undefined;

      const portStr = await vscode.window.showInputBox({
        prompt: 'Enter port number',
        placeHolder: '22',
        value: '22',
        validateInput: this.validatePort
      });

      if (!portStr) return undefined;

      const port = parseInt(portStr, 10);

      const password = await vscode.window.showInputBox({
        prompt: 'Enter password',
        placeHolder: 'Enter your SSH password',
        password: true,
        validateInput: this.validatePassword
      });

      if (!password) return undefined;

      const label = await vscode.window.showInputBox({
        prompt: 'Enter a label for this host (optional)',
        placeHolder: `${username}@${hostname}:${port}`,
        value: `${username}@${hostname}:${port}`
      });

      return {
        hostname: hostname.trim(),
        username: username.trim(),
        port,
        password,
        label: label?.trim()
      };

    } catch (error) {
      vscode.window.showErrorMessage(`Failed to get host information: ${error}`);
      return undefined;
    }
  }

  /**
   * Show host selection dialog
   */
  async showHostSelection(hosts: SshHost[]): Promise<SshHost | undefined> {
    if (hosts.length === 0) {
      vscode.window.showInformationMessage('No saved hosts found. Please save a host first.');
      return undefined;
    }

    const items = hosts.map(host => ({
      label: host.label,
      description: `${host.username}@${host.hostname}:${host.port}`,
      detail: host.lastUsed ? `Last used: ${host.lastUsed.toLocaleString()}` : 'Never used',
      host
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select a host to connect to',
      matchOnDescription: true,
      matchOnDetail: true
    });

    return selected?.host;
  }

  /**
   * Show update host form
   */
  async showUpdateHostForm(host: SshHost): Promise<UpdateHostRequest | undefined> {
    try {
      const hostname = await vscode.window.showInputBox({
        prompt: 'Enter new hostname or IP address',
        placeHolder: '192.168.1.100 or server.example.com',
        value: host.hostname,
        validateInput: this.validateHostname
      });

      if (!hostname) return undefined;

      const username = await vscode.window.showInputBox({
        prompt: 'Enter new username',
        placeHolder: 'admin',
        value: host.username,
        validateInput: this.validateUsername
      });

      if (!username) return undefined;

      const portStr = await vscode.window.showInputBox({
        prompt: 'Enter new port number',
        placeHolder: '22',
        value: host.port.toString(),
        validateInput: this.validatePort
      });

      if (!portStr) return undefined;

      const port = parseInt(portStr, 10);

      const updatePassword = await vscode.window.showQuickPick(['Yes', 'No'], {
        placeHolder: 'Do you want to update the password?'
      });

      let password: string | undefined;
      if (updatePassword === 'Yes') {
        password = await vscode.window.showInputBox({
          prompt: 'Enter new password',
          placeHolder: 'Enter your new SSH password',
          password: true,
          validateInput: this.validatePassword
        });

        if (!password) return undefined;
      }

      const label = await vscode.window.showInputBox({
        prompt: 'Enter a new label for this host (optional)',
        placeHolder: `${username}@${hostname}:${port}`,
        value: host.label
      });

      return {
        id: host.id,
        hostname: hostname.trim(),
        username: username.trim(),
        port,
        password,
        label: label?.trim()
      };

    } catch (error) {
      vscode.window.showErrorMessage(`Failed to get update information: ${error}`);
      return undefined;
    }
  }

  /**
   * Show confirmation dialog for deleting a host
   */
  async showDeleteConfirmation(host: SshHost): Promise<boolean> {
    const message = `Are you sure you want to delete "${host.label}"?\n\nThis will permanently remove the host and its stored password from Keychain.`;
    
    const result = await vscode.window.showWarningMessage(
      message,
      { modal: true },
      'Delete',
      'Cancel'
    );

    return result === 'Delete';
  }

  /**
   * Show success message
   */
  showSuccess(message: string): void {
    vscode.window.showInformationMessage(message);
  }

  /**
   * Show error message with details
   */
  showError(error: Error | SshError, title?: string): void {
    let message = title || 'Error';
    
    if (error instanceof SshError) {
      message += `: ${error.message}`;
      
      // Provide helpful suggestions based on error code
      switch (error.code) {
        case SSH_ERRORS.BIOMETRIC_DENIED:
          message += '\n\nPlease try again with Touch ID or your macOS login password.';
          break;
        case SSH_ERRORS.KEYCHAIN_ERROR:
          message += '\n\nPlease check your Keychain Access permissions and try again.';
          break;
        case SSH_ERRORS.AUTHENTICATION_FAILED:
          message += '\n\nPlease verify your username and password are correct.';
          break;
        case SSH_ERRORS.CONNECTION_REFUSED:
          message += '\n\nPlease check if the server is running and accessible.';
          break;
        case SSH_ERRORS.HOST_NOT_FOUND:
          message += '\n\nPlease check the hostname and try again.';
          break;
      }
    } else {
      message += `: ${error.message}`;
    }

    vscode.window.showErrorMessage(message);
    this.logger.appendLine(`Error: ${message}`);
  }

  /**
   * Show warning message
   */
  showWarning(message: string): void {
    vscode.window.showWarningMessage(message);
  }

  /**
   * Show information message
   */
  showInfo(message: string): void {
    vscode.window.showInformationMessage(message);
  }

  /**
   * Show progress with cancellation
   */
  async showProgress<T>(
    title: string,
    task: (progress: vscode.Progress<{ message?: string; increment?: number }>, token: vscode.CancellationToken) => Promise<T>
  ): Promise<T> {
    return vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title,
        cancellable: true
      },
      task
    );
  }

  /**
   * Show hosts list in a readable format
   */
  showHostsList(hosts: SshHost[]): void {
    if (hosts.length === 0) {
      this.showInfo('No saved hosts found.');
      return;
    }

    const message = hosts.map(host => {
      const lastUsed = host.lastUsed ? 
        `Last used: ${host.lastUsed.toLocaleString()}` : 
        'Never used';
      return `• ${host.label}\n  ${host.username}@${host.hostname}:${host.port}\n  ${lastUsed}`;
    }).join('\n\n');

    this.logger.show();
    this.logger.appendLine('Saved SSH Hosts:');
    this.logger.appendLine(message);
    
    this.showInfo(`Found ${hosts.length} saved host(s). Check the output panel for details.`);
  }

  // Validation methods
  private validateHostname(value: string): string | undefined {
    if (!value || value.trim() === '') {
      return 'Hostname is required';
    }
    
    // Basic hostname validation
    const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$|^(\d{1,3}\.){3}\d{1,3}$/;
    
    if (!hostnameRegex.test(value.trim())) {
      return 'Please enter a valid hostname or IP address';
    }
    
    return undefined;
  }

  private validateUsername(value: string): string | undefined {
    if (!value || value.trim() === '') {
      return 'Username is required';
    }
    
    if (value.length > 32) {
      return 'Username must be 32 characters or less';
    }
    
    return undefined;
  }

  private validatePort(value: string): string | undefined {
    const port = parseInt(value, 10);
    
    if (isNaN(port)) {
      return 'Port must be a number';
    }
    
    if (port < 1 || port > 65535) {
      return 'Port must be between 1 and 65535';
    }
    
    return undefined;
  }

  private validatePassword(value: string): string | undefined {
    if (!value || value.trim() === '') {
      return 'Password is required';
    }
    
    return undefined;
  }
}
