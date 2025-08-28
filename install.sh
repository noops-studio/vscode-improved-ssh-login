#!/bin/bash

# Improved SSH Login VS Code Extension Installation Script
# This script sets up the development environment for the extension

set -e

echo "🚀 Setting up Improved SSH Login VS Code Extension..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16+ is required. Current version: $(node -v)"
    echo "   Please upgrade Node.js and try again."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not available. Please ensure npm is installed with Node.js."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Check if we're on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "⚠️  Warning: This extension is designed for macOS with Keychain support."
    echo "   Development on other platforms may have limited functionality."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Compile the extension
echo "🔨 Compiling extension..."
npm run compile

if [ $? -eq 0 ]; then
    echo "✅ Extension compiled successfully"
else
    echo "❌ Failed to compile extension"
    exit 1
fi

# Run tests
echo "🧪 Running tests..."
npm test

if [ $? -eq 0 ]; then
    echo "✅ Tests passed"
else
    echo "❌ Tests failed"
    echo "   You can still develop the extension, but please fix test issues before contributing."
fi

echo ""
echo "🎉 Setup complete! Here's what you can do next:"
echo ""
echo "1. Open this folder in VS Code"
echo "2. Press F5 to launch the extension in a new Extension Development Host"
echo "3. Use Command Palette (Cmd+Shift+P) and search for 'SSH:' to test commands"
echo "4. Check the Output panel for 'Improved SSH Login' to see logs"
echo ""
echo "📚 For more information, see:"
echo "   - README.md: User guide and features"
echo "   - SECURITY.md: Security model and considerations"
echo "   - CONTRIBUTING.md: Development guidelines"
echo ""
echo "🔒 Security Note: This extension requires macOS Keychain access."
echo "   You may be prompted to allow access when first using it."
echo ""
echo "Happy coding! 🚀"
