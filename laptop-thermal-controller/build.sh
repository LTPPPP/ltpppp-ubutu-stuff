#!/bin/bash
# Build script for Laptop Thermal Controller .deb package

set -e

echo "Building Laptop Thermal Controller..."

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Build application
echo "Building application..."
npm run build

# Build .deb package
echo "Building .deb package..."
npm run build:deb

echo "Build complete!"
echo "Package location: dist-electron/laptop-thermal-controller_1.0.0_amd64.deb"
