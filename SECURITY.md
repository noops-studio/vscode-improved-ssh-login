# Security Model

This document outlines the security architecture and considerations for the Improved SSH Login VS Code extension.

## 🔐 Security Principles

### 1. Zero Plaintext Storage
- **No passwords in files**: Passwords are never stored in plaintext on disk
- **Keychain only**: All secrets are stored exclusively in macOS Keychain
- **Encrypted at rest**: Keychain provides hardware-accelerated encryption

### 2. Biometric Authentication
- **Touch ID required**: Every password retrieval requires biometric approval
- **User presence**: Cannot be bypassed programmatically
- **Fallback support**: macOS login password as backup authentication

### 3. Minimal Memory Exposure
- **Brief existence**: Passwords exist in memory only during SSH operations
- **Explicit cleanup**: Passwords are overwritten after use
- **No caching**: No password retention between operations

## 🏗️ Architecture Security

### Keychain Integration
```
Extension → macOS Keychain → Biometric Prompt → Password Release
```

- **Service isolation**: Each host gets unique service identifiers
- **Account separation**: Username@host:port format prevents collisions
- **Access control**: Keychain enforces biometric requirements

### Memory Management
```typescript
// Password retrieved from Keychain
const password = await keychain.getPassword(service, account);

// Used immediately for SSH operation
await sshConnection.authenticate(password);

// Explicitly cleared
password = password.replace(/./g, '0');
```

## 🛡️ Threat Model

### What We Protect Against
- **File system access**: Passwords not accessible via file browsing
- **Extension inspection**: No plaintext secrets in extension storage
- **Unauthorized access**: Biometric gate prevents silent retrieval
- **Memory dumps**: Passwords cleared immediately after use

### What We Don't Protect Against
- **Physical access**: Device encryption and Keychain protect this
- **Malicious extensions**: VS Code extension isolation handles this
- **OS-level attacks**: Beyond our scope, handled by macOS security

## 🔍 Security Auditing

### Code Review Checklist
- [ ] No `console.log` of sensitive data
- [ ] No password storage in variables
- [ ] Proper error handling without information leakage
- [ ] Input validation and sanitization
- [ ] Secure memory cleanup

### Testing Security
- [ ] Verify Keychain integration
- [ ] Test biometric prompt behavior
- [ ] Validate memory cleanup
- [ ] Check error message security

## 🚨 Security Considerations

### macOS Keychain
- **Enterprise restrictions**: Some managed Macs limit Keychain access
- **Permission model**: Extension must be granted Keychain access
- **Biometric changes**: Fingerprint updates may require re-authentication

### Extension Permissions
- **Keychain access**: Required for password storage
- **Network access**: Needed for SSH connections
- **File system**: Limited to extension workspace

### User Education
- **Strong passwords**: Encourage complex server passwords
- **Regular updates**: Keep extension updated for security patches
- **Access monitoring**: Check Keychain Access app for stored items

## 🔧 Security Configuration

### Extension Settings
```json
{
  "improvedSshLogin.enableLogging": true,
  "improvedSshLogin.logLevel": "info"
}
```

### Logging Security
- **No sensitive data**: Passwords never appear in logs
- **Sanitized output**: Hostnames partially masked for privacy
- **Local only**: Logs never leave the device

## 🆘 Incident Response

### If Compromise is Suspected
1. **Immediate action**: Delete all stored hosts
2. **Keychain reset**: Clear extension's Keychain entries
3. **Password rotation**: Change affected server passwords
4. **Extension review**: Check for unauthorized modifications

### Reporting Security Issues
- **Private disclosure**: Use GitHub security advisories
- **Responsible disclosure**: Allow time for fixes
- **CVE assignment**: Request CVE for significant issues

## 📚 Security Resources

### macOS Security
- [macOS Security Overview](https://support.apple.com/guide/security/welcome/mac)
- [Keychain Services Programming Guide](https://developer.apple.com/documentation/security/keychain_services)
- [Touch ID and Face ID](https://support.apple.com/en-us/HT201371)

### VS Code Security
- [Extension Security](https://code.visualstudio.com/api/extension-guides/web-extensions#security-considerations)
- [Extension Host Security](https://code.visualstudio.com/api/extension-guides/web-extensions#extension-host-security)

### General Security
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Security Best Practices](https://security.microsoft.com/en-us/security-guidance)

---

**Remember**: Security is a continuous process. Regular reviews and updates are essential to maintaining the security posture of this extension.
