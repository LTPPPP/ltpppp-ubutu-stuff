# Ubuntu/Linux Toolbox

Personal Ubuntu/Linux toolbox – libraries, apps, and utilities I built for daily use, customization, and system optimization.

---

## Table of Contents

- [Projects](#projects)
- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Tech Stack](#tech-stack)
- [Development](#development)
- [Build & Deploy](#build--deploy)
- [Contributing](#contributing)
- [License](#license)

---

## Projects

### [LTPaste](./clipboard-manager/) - Clipboard History Manager

A lightweight, performant clipboard history manager built with Electron and React. Automatically captures clipboard history (text and images), allowing you to search, pin, and quickly access your copied content.

**Key Features:**
- Global shortcut (Ctrl+Alt+V) for quick access
- SQLite storage with deduplication
- Text and image support with thumbnails
- Full-text search and pinning
- System tray integration
- Export history to JSON
- Virtual scrolling for thousands of items

**Tech Stack:** Electron 28, React 18, TypeScript 5, Vite 5, SQLite, Tailwind CSS

**Installation:**
```bash
# From source
cd clipboard-manager
npm install
npm run dev

# From .deb package
sudo dpkg -i dist-electron/ltpaste_1.0.0_amd64.deb
```

**Documentation:** [Read Full README](./clipboard-manager/README.md)

---

### [Laptop Thermal Controller](./laptop-thermal-controller/) - Temperature & Fan Control

Advanced laptop temperature and fan control for Ubuntu. Monitor thermal sensors, control fan speeds, and customize cooling profiles with custom fan curves and presets.

**Key Features:**
- Real-time temperature monitoring (CPU, GPU, SSD)
- Manual and automatic fan speed control
- Custom fan curve editor
- Preset system (Silent, Balanced, Performance)
- Safety mode with automatic fail-safe (95°C)
- Thermal history charts with Recharts
- Log export to CSV
- System tray integration
- SQLite-based logging system

**Tech Stack:** Electron 28, React 18, TypeScript 5, Vite 5, Recharts, Tailwind CSS, better-sqlite3, lm-sensors

**Installation:**
```bash
# From source
cd laptop-thermal-controller
npm install
npm run dev

# From .deb package
sudo dpkg -i dist-electron/laptop-thermal-controller_1.0.0_amd64.deb
sudo apt-get install -f
```

**Requirements:**
- Node.js >= 18.x
- lm-sensors package
- Laptop with controllable fans (ThinkPad or with fancontrol support)
- Polkit permissions for fan control

**Documentation:** [Read Full README](./laptop-thermal-controller/README.md)

---

## Quick Start

### Clone Repository

```bash
git clone https://github.com/ltpppp/ltpppp-ubutu-stuff.git
cd ltpppp-ubutu-stuff
```

### Install All Projects

```bash
# Install clipboard manager dependencies
cd clipboard-manager
npm install

# Install thermal controller dependencies
cd ../laptop-thermal-controller
npm install
```

### Run Development Mode

```bash
# Clipboard manager
cd clipboard-manager
npm run dev

# Thermal controller (in another terminal)
cd laptop-thermal-controller
npm run dev
```

---

## Prerequisites

### System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| **OS** | Ubuntu 20.04 LTS | Ubuntu 22.04 LTS or newer |
| **Node.js** | 18.x | 20.x (LTS) |
| **npm** | 9.x | 10.x |
| **RAM** | 4 GB | 8 GB |
| **Disk** | 2 GB free | 5 GB free |

### Install Node.js & npm

```bash
# Using NodeSource (recommended)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version
npm --version
```

### Install Linux Dependencies

```bash
# For clipboard manager
sudo apt install libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils libatspi2.0-0

# For thermal controller
sudo apt install lm-sensors

# Setup lm-sensors
sudo sensors-detect
sudo systemctl restart lm-sensors
```

### Build Tools

```bash
# Install build tools for native modules
sudo apt install build-essential python3 make g++
```

---

## Tech Stack

### Core Technologies

| Technology | Version | Purpose | Used By |
|------------|---------|---------|---------|
| **Electron** | 28.2.0 | Cross-platform desktop framework | Both projects |
| **React** | 18.2.0 | UI library with hooks | Both projects |
| **TypeScript** | 5.3.3 | Type-safe JavaScript | Both projects |
| **Vite** | 5.0.x | Fast build tool & dev server | Both projects |

### Clipboard Manager Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **better-sqlite3** | 9.4.3 | Embedded SQLite database |
| **react-window** | 1.8.10 | Virtual scrolling for performance |
| **electron-store** | 8.1.0 | Persistent settings storage |
| **xxhash-wasm** | 1.0.2 | Fast hash generation for deduplication |
| **Tailwind CSS** | 3.x | Utility-first CSS framework |

### Thermal Controller Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **better-sqlite3** | 9.2.2 | Log and preset storage |
| **Recharts** | 2.10.3 | Temperature history charts |
| **lucide-react** | 0.294.0 | Icon library |
| **Tailwind CSS** | 3.3.6 | Styling |
| **lm-sensors** | System | Hardware sensor access |

### Build & Development Tools

| Technology | Purpose |
|------------|---------|
| **electron-builder** | Package applications as .deb/AppImage |
| **concurrently** | Run multiple npm scripts in parallel |
| **cross-env** | Set environment variables cross-platform |
| **wait-on** | Wait for resources to become available |
| **ESLint** | Linting and code quality |
| **Vitest** | Unit testing framework |

---

## Development

### Development Workflow

```bash
# 1. Clone repository
git clone https://github.com/ltpppp/ltpppp-ubutu-stuff.git
cd ltpppp-ubutu-stuff

# 2. Navigate to project directory
cd clipboard-manager  # or laptop-thermal-controller

# 3. Install dependencies
npm install

# 4. Start development mode
npm run dev

# 5. Make changes (hot-reload enabled for React)

# 6. Type checking
npm run typecheck  # or npm run lint

# 7. Build for production
npm run build
```

### Project Scripts

#### Clipboard Manager

```bash
npm run dev              # Start development mode
npm run build            # Build for production
npm run dist             # Build .deb package
npm run dist:appimage    # Build AppImage
npm run test             # Run tests
npm run typecheck        # TypeScript type checking
```

#### Thermal Controller

```bash
npm run dev              # Start development mode
npm run build            # Build for production
npm run build:deb        # Build .deb package
./build.sh               # Quick build script
npm run lint             # Run ESLint
```

### Code Style

- **TypeScript** for type safety across both projects
- **React functional components** with hooks
- **Tailwind CSS** for styling
- **ESLint** for code quality
- Follow existing code patterns and conventions

### Testing

```bash
# Clipboard manager
cd clipboard-manager
npm run test

# Thermal controller (add tests as needed)
cd laptop-thermal-controller
# npm run test
```

---

## Build & Deploy

### Build for Production

```bash
# Clipboard manager
cd clipboard-manager
npm run build
# Output: dist/, dist-electron/

# Thermal controller
cd laptop-thermal-controller
npm run build
# Output: dist/, dist-electron/
```

### Package as .deb

```bash
# Clipboard manager
cd clipboard-manager
npm run dist
# Output: dist-electron/ltpaste_1.0.0_amd64.deb

# Thermal controller
cd laptop-thermal-controller
npm run build:deb
# Output: dist-electron/laptop-thermal-controller_1.0.0_amd64.deb
```

### Install .deb Package

```bash
# Install package
sudo dpkg -i <package-name>_<version>_amd64.deb

# Fix missing dependencies
sudo apt-get install -f

# Verify installation
dpkg -l | grep <package-name>
```

### Deployment Steps

1. **Build the package:**
   ```bash
   npm run dist  # or npm run build:deb
   ```

2. **Test the package:**
   ```bash
   sudo dpkg -i dist-electron/*.deb
   # Launch from application menu or terminal
   ```

3. **Upload to repository:**
   - Create GitHub release
   - Upload .deb artifact
   - Tag version (e.g., v1.0.0)

4. **User installation:**
   ```bash
   wget https://github.com/ltpppp/ltpppp-ubutu-stuff/releases/latest/download/<package>.deb
   sudo dpkg -i <package>.deb
   sudo apt-get install -f
   ```

### CI/CD Integration

Example GitHub Actions workflow for automated builds:

```yaml
name: Build & Publish
on:
  push:
    tags:
      - 'v*'
  release:
    types: [published]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Build packages
        run: |
          cd clipboard-manager
          npm ci
          npm run dist
          cd ../laptop-thermal-controller
          npm ci
          npm run build:deb

      - name: Upload artifacts
        uses: actions/upload-artifact@v3
        with:
          name: packages
          path: |
            clipboard-manager/dist-electron/*.deb
            laptop-thermal-controller/dist-electron/*.deb

      - name: Release
        uses: softprops/action-gh-release@v1
        with:
          files: |
            clipboard-manager/dist-electron/*.deb
            laptop-thermal-controller/dist-electron/*.deb
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## Project Structure

### Clipboard Manager

```
clipboard-manager/
├── src/
│   ├── main/                 # Electron main process
│   │   ├── main.ts          # App entry point
│   │   ├── clipboardWatcher.ts  # Clipboard monitoring
│   │   ├── storage.ts       # SQLite database
│   │   ├── tray.ts          # System tray
│   │   └── preload.ts       # IPC bridge
│   ├── renderer/            # React renderer process
│   │   ├── App.tsx          # Main component
│   │   ├── pages/           # TextTab, ImageTab
│   │   └── components/      # Reusable components
│   └── shared/              # Shared types & constants
├── assets/icons/            # Application icons
├── package.json
├── tsconfig.json
├── vite.config.ts
└── electron-builder.yml     # Build configuration
```

### Thermal Controller

```
laptop-thermal-controller/
├── src/
│   ├── main/                 # Electron main process
│   │   ├── main.ts          # App entry point & IPC
│   │   ├── temperature-monitor.ts   # lm-sensors
│   │   ├── fan-controller.ts        # Fan control
│   │   ├── safety-monitor.ts       # Fail-safe
│   │   ├── preset-manager.ts       # Presets
│   │   ├── logger.ts        # SQLite logging
│   │   └── preload.ts       # IPC bridge
│   ├── renderer/            # React renderer process
│   │   ├── App.tsx          # Main component
│   │   └── components/      # Dashboard, FanControl, etc.
│   └── shared/              # Shared types
├── assets/icon.png          # Application icon
├── packaging/               # Build scripts
│   ├── 99-thermal-controller.rules  # Polkit rule
│   ├── postinst            # Post-install
│   └── postrm              # Post-remove
├── build.sh                # Quick build script
└── package.json
```

---

## Contributing

Contributions are welcome! Here's how to get started:

### Setting Up

1. Fork the repository
2. Clone your fork locally
3. Create a feature branch

### Development Guidelines

- Follow existing code style and patterns
- Use TypeScript for type safety
- Add tests for new features
- Update READMEs for documentation
- Ensure backward compatibility

### Submitting Changes

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **Make your changes:**
   - Write clean, well-documented code
   - Follow existing patterns
   - Test thoroughly

3. **Commit your changes:**
   ```bash
   git commit -m 'Add amazing feature'
   ```

4. **Push to your fork:**
   ```bash
   git push origin feature/amazing-feature
   ```

5. **Create a Pull Request:**
   - Describe your changes
   - Reference related issues
   - Ensure CI passes

### Reporting Issues

- Use GitHub Issues
- Provide detailed information:
  - OS version and distribution
  - Node.js and npm versions
  - Steps to reproduce
  - Expected vs actual behavior
  - Error messages or logs

---

## License

This repository is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

**Summary:**
- Free to use for personal and commercial projects
- Modifications and redistribution allowed
- Must include the original license and copyright notice

---

## Acknowledgments

### Clipboard Manager
- [Electron](https://electronjs.org/) - Desktop framework
- [React](https://reactjs.org/) - UI library
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) - SQLite binding
- [react-window](https://github.com/bvaughn/react-window) - Virtual scrolling

### Thermal Controller
- [Electron](https://electronjs.org/) - Desktop framework
- [React](https://reactjs.org/) - UI library
- [Recharts](https://recharts.org/) - Charting library
- [lm-sensors](https://github.com/lm-sensors/lm-sensors) - Hardware monitoring
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [lucide-react](https://lucide.dev/) - Icons

---

## Support

### Getting Help

- **Documentation:** Check individual project READMEs
- **Issues:** [GitHub Issues](https://github.com/ltpppp/ltpppp-ubutu-stuff/issues)
- **Email:** Support email (if available)

### Project Links

- **Repository:** https://github.com/ltpppp/ltpppp-ubutu-stuff
- **LTPaste:** https://github.com/ltpppp/ltpaste
- **Issues:** https://github.com/ltpppp/ltpppp-ubutu-stuff/issues

---

<p align="center">
  <strong>Made by LTPPPP</strong>
</p>

<p align="center">
  Personal Ubuntu/Linux Toolbox – Libraries, Apps, and Utilities
</p>

<p align="center">
  <a href="https://github.com/ltpppp">GitHub</a> •
  <a href="https://github.com/ltpppp/ltpppp-ubutu-stuff/issues">Report Bug</a> •
  <a href="https://github.com/ltpppp/ltpppp-ubutu-stuff/issues">Request Feature</a>
</p>
