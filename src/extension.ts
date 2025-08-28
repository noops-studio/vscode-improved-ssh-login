import * as vscode from 'vscode';
import { MacOSKeychainService } from './keychain';
import { ExtensionLogger } from './logger';
import { SshManager } from './ssh-manager';
import { UIService } from './ui';
import { SshError, SSH_ERRORS } from './types';

export function activate(context: vscode.ExtensionContext) {
  console.log('Improved SSH Login extension is now active!');

  // Initialize services
  const logger = new ExtensionLogger();
  const keychain = new MacOSKeychainService(logger);
  const sshManager = new SshManager(keychain, logger, context.globalState);
  const ui = new UIService();

  // Register commands
  const saveHostCommand = vscode.commands.registerCommand('improved-ssh-login.saveHost', async () => {
    try {
      logger.info('Save host command executed');
      
      const request = await ui.showSaveHostForm();
      if (!request) {
        logger.info('Save host cancelled by user');
        return;
      }

      await ui.showProgress('Saving SSH host...', async (progress) => {
        progress.report({ message: 'Storing credentials in Keychain...' });
        const host = await sshManager.saveHost(request);
        progress.report({ message: 'Host saved successfully!' });
        return host;
      });

      ui.showSuccess(`Host "${request.hostname}" saved successfully!`);
      logger.info('Host saved successfully', { hostname: request.hostname });

    } catch (error) {
      logger.error('Failed to save host', { error });
      ui.showError(error instanceof Error ? error : new Error(String(error)), 'Failed to Save Host');
    }
  });

  const connectToHostCommand = vscode.commands.registerCommand('improved-ssh-login.connectToHost', async () => {
    try {
      logger.info('Connect to host command executed');
      
      const hosts = sshManager.getAllHosts();
      const selectedHost = await ui.showHostSelection(hosts);
      
      if (!selectedHost) {
        logger.info('Host selection cancelled by user');
        return;
      }

      await ui.showProgress('Connecting to SSH host...', async (progress, token) => {
        progress.report({ message: 'Retrieving credentials from Keychain...' });
        
        // This will trigger Touch ID prompt
        const credentials = await sshManager.getCredentials(selectedHost.id);
        
        if (token.isCancellationRequested) {
          throw new Error('Connection cancelled by user');
        }

        progress.report({ message: 'Establishing SSH connection...' });
        
        // In a real implementation, you would establish the SSH connection here
        // For now, we'll just simulate the connection
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (token.isCancellationRequested) {
          throw new Error('Connection cancelled by user');
        }

        progress.report({ message: 'Connection established!' });
        return credentials;
      });

      ui.showSuccess(`Connected to ${selectedHost.label} successfully!`);
      logger.info('SSH connection established', { hostId: selectedHost.id });

    } catch (error) {
      logger.error('Failed to connect to host', { error });
      
      if (error instanceof SshError && error.code === SSH_ERRORS.BIOMETRIC_DENIED) {
        ui.showError(error, 'Biometric Authentication Failed');
      } else {
        ui.showError(error instanceof Error ? error : new Error(String(error)), 'Connection Failed');
      }
    }
  });

  const listHostsCommand = vscode.commands.registerCommand('improved-ssh-login.listHosts', async () => {
    try {
      logger.info('List hosts command executed');
      
      const hosts = sshManager.getAllHosts();
      ui.showHostsList(hosts);

    } catch (error) {
      logger.error('Failed to list hosts', { error });
      ui.showError(error instanceof Error ? error : new Error(String(error)), 'Failed to List Hosts');
    }
  });

  const updateHostCommand = vscode.commands.registerCommand('improved-ssh-login.updateHost', async () => {
    try {
      logger.info('Update host command executed');
      
      const hosts = sshManager.getAllHosts();
      if (hosts.length === 0) {
        ui.showInfo('No saved hosts found. Please save a host first.');
        return;
      }

      const selectedHost = await ui.showHostSelection(hosts);
      if (!selectedHost) {
        logger.info('Host selection cancelled by user');
        return;
      }

      const request = await ui.showUpdateHostForm(selectedHost);
      if (!request) {
        logger.info('Update host cancelled by user');
        return;
      }

      await ui.showProgress('Updating SSH host...', async (progress) => {
        progress.report({ message: 'Updating credentials in Keychain...' });
        const updatedHost = await sshManager.updateHost(request);
        progress.report({ message: 'Host updated successfully!' });
        return updatedHost;
      });

      ui.showSuccess(`Host "${selectedHost.label}" updated successfully!`);
      logger.info('Host updated successfully', { hostId: selectedHost.id });

    } catch (error) {
      logger.error('Failed to update host', { error });
      ui.showError(error instanceof Error ? error : new Error(String(error)), 'Failed to Update Host');
    }
  });

  const deleteHostCommand = vscode.commands.registerCommand('improved-ssh-login.deleteHost', async () => {
    try {
      logger.info('Delete host command executed');
      
      const hosts = sshManager.getAllHosts();
      if (hosts.length === 0) {
        ui.showInfo('No saved hosts found.');
        return;
      }

      const selectedHost = await ui.showHostSelection(hosts);
      if (!selectedHost) {
        logger.info('Host selection cancelled by user');
        return;
      }

      const confirmed = await ui.showDeleteConfirmation(selectedHost);
      if (!confirmed) {
        logger.info('Delete host cancelled by user');
        return;
      }

      await ui.showProgress('Deleting SSH host...', async (progress) => {
        progress.report({ message: 'Removing credentials from Keychain...' });
        const result = await sshManager.deleteHost(selectedHost.id);
        progress.report({ message: 'Host deleted successfully!' });
        return result;
      });

      ui.showSuccess(`Host "${selectedHost.label}" deleted successfully!`);
      logger.info('Host deleted successfully', { hostId: selectedHost.id });

    } catch (error) {
      logger.error('Failed to delete host', { error });
      ui.showError(error instanceof Error ? error : new Error(String(error)), 'Failed to Delete Host');
    }
  });

  // Add commands to context
  context.subscriptions.push(
    saveHostCommand,
    connectToHostCommand,
    listHostsCommand,
    updateHostCommand,
    deleteHostCommand
  );

  // Show welcome message on first activation
  const isFirstActivation = context.globalState.get('isFirstActivation', true);
  if (isFirstActivation) {
    vscode.window.showInformationMessage(
      'Improved SSH Login extension activated! Use the Command Palette (Cmd+Shift+P) and search for "SSH:" to get started.',
      'Show Commands',
      'Dismiss'
    ).then(selection => {
      if (selection === 'Show Commands') {
        vscode.commands.executeCommand('workbench.action.showCommands');
      }
    });

    context.globalState.update('isFirstActivation', false);
  }

  // Log activation
  logger.info('Improved SSH Login extension activated successfully');
  logger.securityEvent('Extension activated', {
    version: '0.1.0',
    timestamp: new Date().toISOString()
  });
}

export function deactivate() {
  console.log('Improved SSH Login extension is now deactivated!');
}
