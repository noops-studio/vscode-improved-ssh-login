# Improved SSH Login for VS Code

A secure VS Code extension that manages SSH passwords using macOS Keychain with biometric authentication (Touch ID). Your passwords are never stored in plaintext and are only accessible after biometric approval.

## 🔐 Security First

- **Zero plaintext storage**: Passwords are encrypted by macOS Keychain
- **Biometric gating**: Every connection requires Touch ID approval
- **Minimal memory exposure**: Passwords exist in memory only briefly during login
- **No cloud sync**: All secrets stay on your local device

## 🚀 Features

- **Save host credentials** with one-time setup
- **Connect with Touch ID** - no password typing needed
- **Manage saved hosts** - update, rename, or delete entries
- **Secure by default** - follows macOS security best practices

## 📋 Requirements

- macOS 10.13+ (High Sierra or later)
- VS Code 1.74+
- Touch ID enabled device (or macOS login password as fallback)

## 🛠️ Installation

1. Clone this repository
2. Run `npm install`
3. Run `npm run compile`
4. Press F5 in VS Code to launch the extension

## 📖 Usage

### Save a New Host

1. Open Command Palette (`Cmd+Shift+P`)
2. Run "SSH: Save Host Credentials"
3. Enter host details:
   - Hostname/IP address
   - Username
   - Port (default: 22)
   - Password
4. The password is securely stored in Keychain

### Connect to a Host

1. Open Command Palette (`Cmd+Shift+P`)
2. Run "SSH: Connect to Host"
3. Select your saved host
4. Approve with Touch ID when prompted
5. Connection established!

### Manage Hosts

- **List hosts**: "SSH: List Saved Hosts"
- **Update credentials**: "SSH: Update Host Credentials"
- **Delete host**: "SSH: Delete Host"

## 🔒 Security Model

### At Rest
- Passwords encrypted by macOS Keychain
- Never stored in extension files
- Protected by device encryption

### On Access
- Requires user presence (Touch ID/passcode)
- Cannot be silently retrieved
- Biometric verification enforced

### In Memory
- Plaintext exists briefly during SSH login
- Explicitly cleared after use
- Minimized exposure window

## ⚠️ Limitations

- **macOS only**: Designed for macOS Keychain integration
- **Memory exposure**: Unavoidable for password-based SSH
- **Enterprise constraints**: Some managed Macs may restrict Keychain access

## 🛡️ Best Practices

1. **Use SSH keys when possible**: This extension is for legacy servers that require passwords
2. **Regular updates**: Keep the extension updated for security patches
3. **Monitor access**: Check Keychain Access app for stored items
4. **Strong passwords**: Use complex passwords for your servers

## 🔧 Configuration

The extension supports these settings:

- `improvedSshLogin.enableLogging`: Enable local operation logging
- `improvedSshLogin.logLevel`: Set logging verbosity

## 🚧 Troubleshooting

### Touch ID Not Working
- Ensure Touch ID is enabled in System Preferences
- Check if your fingerprints are enrolled
- Try using your macOS login password as fallback

### Keychain Access Denied
- Check Keychain Access app for permission issues
- Ensure the extension has necessary permissions
- Try resetting Keychain if problems persist

### Connection Failures
- Verify host details (IP, username, port)
- Check network connectivity
- Ensure server accepts password authentication

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## ⚡ Roadmap

- **v1.1**: Import from existing SSH config
- **v1.2**: Better error handling and MFA support
- **v2.0**: Windows Hello support
- **v2.1**: Linux keyring integration

## 🆘 Support

- Open an issue on GitHub
- Check the troubleshooting section above
- Review VS Code extension documentation

---

**Note**: This extension is designed for developers who must use password-based SSH. For better security, consider using SSH keys with passphrases when possible.
