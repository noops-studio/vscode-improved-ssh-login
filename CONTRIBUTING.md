# Contributing to Improved SSH Login

Thank you for your interest in contributing to the Improved SSH Login VS Code extension! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- VS Code 1.74+
- macOS (for development and testing)
- Git

### Development Setup
1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Compile the extension: `npm run compile`
4. Press F5 in VS Code to launch the extension

## 🏗️ Project Structure

```
src/
├── types.ts          # TypeScript type definitions
├── keychain.ts       # macOS Keychain integration
├── logger.ts         # Logging service
├── ssh-manager.ts    # SSH operations management
├── ui.ts            # User interface components
├── extension.ts     # Main extension entry point
└── test/            # Test files
```

## 🔧 Development Workflow

### Code Style
- Use TypeScript strict mode
- Follow ESLint configuration
- Use meaningful variable and function names
- Add JSDoc comments for public APIs

### Testing
- Write tests for new functionality
- Ensure existing tests pass: `npm test`
- Test on actual macOS devices with Touch ID

### Security Considerations
- Never log sensitive information
- Validate all user inputs
- Use secure memory practices
- Follow the security model in SECURITY.md

## 🐛 Bug Reports

### Before Reporting
1. Check existing issues
2. Verify the issue on a clean installation
3. Check VS Code and extension logs

### Bug Report Template
```markdown
**Description**
Brief description of the issue

**Steps to Reproduce**
1. Step 1
2. Step 2
3. Step 3

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- macOS version:
- VS Code version:
- Extension version:
- Touch ID enabled: Yes/No

**Additional Information**
Screenshots, logs, or other relevant details
```

## 💡 Feature Requests

### Feature Request Guidelines
- Explain the problem you're solving
- Describe your proposed solution
- Consider security implications
- Check if it aligns with project goals

### Feature Request Template
```markdown
**Problem**
Describe the problem you're experiencing

**Proposed Solution**
Describe your proposed solution

**Alternatives Considered**
What other solutions did you consider?

**Additional Context**
Any other context or screenshots
```

## 🔒 Security Contributions

### Security Issue Reporting
- **DO NOT** create public issues for security problems
- Use GitHub Security Advisories
- Provide detailed reproduction steps
- Allow time for fixes before disclosure

### Security Review Process
1. Submit security issue privately
2. Maintainer reviews and acknowledges
3. Fix is developed and tested
4. Security advisory is published
5. Fix is released to users

## 📝 Pull Request Process

### Before Submitting
1. Ensure all tests pass
2. Update documentation if needed
3. Test on macOS with Touch ID
4. Verify security implications

### PR Guidelines
- Clear, descriptive title
- Detailed description of changes
- Link to related issues
- Include screenshots for UI changes

### Review Process
1. Automated checks must pass
2. Code review by maintainers
3. Security review for sensitive changes
4. Testing on target platforms

## 🧪 Testing

### Test Types
- **Unit tests**: Individual function testing
- **Integration tests**: Service interaction testing
- **Manual testing**: Touch ID and Keychain testing

### Testing Checklist
- [ ] All tests pass
- [ ] Touch ID prompts work correctly
- [ ] Keychain operations succeed
- [ ] Error handling works properly
- [ ] UI components function correctly

### Test Environment
- macOS with Touch ID enabled
- VS Code stable and insiders
- Different macOS versions (if possible)

## 📚 Documentation

### Documentation Standards
- Clear, concise explanations
- Code examples where helpful
- Security considerations noted
- Screenshots for UI features

### Documentation Areas
- README.md: User guide
- SECURITY.md: Security model
- API documentation: Code comments
- User guides: Step-by-step instructions

## 🚀 Release Process

### Version Management
- Semantic versioning (MAJOR.MINOR.PATCH)
- Changelog for each release
- Release notes with user impact

### Release Checklist
- [ ] All tests pass
- [ ] Documentation updated
- [ ] Security review completed
- [ ] Changelog updated
- [ ] Version bumped
- [ ] Release notes prepared

## 🤝 Community Guidelines

### Code of Conduct
- Be respectful and inclusive
- Focus on technical discussions
- Help newcomers learn
- Constructive feedback only

### Communication Channels
- GitHub Issues: Bug reports and features
- GitHub Discussions: General questions
- Pull Requests: Code contributions
- Security Advisories: Security issues

## 📋 Contributor Checklist

Before contributing, ensure you have:
- [ ] Read the project documentation
- [ ] Understood the security model
- [ ] Set up development environment
- [ ] Reviewed existing issues and PRs
- [ ] Tested on macOS with Touch ID

## 🎯 Contribution Areas

### High Priority
- Bug fixes and stability improvements
- Security enhancements
- Touch ID integration improvements
- Error handling and user feedback

### Medium Priority
- Performance optimizations
- Additional configuration options
- Enhanced logging and debugging
- Cross-platform considerations

### Low Priority
- UI/UX improvements
- Additional SSH features
- Integration with other tools
- Documentation improvements

## 📞 Getting Help

### Questions and Support
- Check existing documentation
- Search existing issues
- Create a discussion for questions
- Tag maintainers for urgent issues

### Mentoring
- New contributors welcome
- Code review feedback
- Architecture discussions
- Security guidance

---

Thank you for contributing to making SSH more secure and convenient! 🚀
