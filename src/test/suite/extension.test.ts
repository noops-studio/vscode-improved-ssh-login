import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('your-publisher-name.vscode-improved-ssh-login'));
    });

    test('Should activate', async () => {
        const ext = vscode.extensions.getExtension('your-publisher-name.vscode-improved-ssh-login');
        if (ext) {
            await ext.activate();
            assert.strictEqual(ext.isActive, true);
        }
    });

    test('Should register all commands', async () => {
        const commands = await vscode.commands.getCommands();
        const sshCommands = commands.filter(cmd => cmd.startsWith('improved-ssh-login.'));

        assert.strictEqual(sshCommands.length, 5);
        assert.ok(sshCommands.includes('improved-ssh-login.saveHost'));
        assert.ok(sshCommands.includes('improved-ssh-login.connectToHost'));
        assert.ok(sshCommands.includes('improved-ssh-login.listHosts'));
        assert.ok(sshCommands.includes('improved-ssh-login.updateHost'));
        assert.ok(sshCommands.includes('improved-ssh-login.deleteHost'));
    });
});
