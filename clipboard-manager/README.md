<p align="center">
  <img src="assets/icons/icon.png" width="120" height="120" alt="LTPaste Logo">
</p>

<h1 align="center">LTPaste</h1>

<p align="center">
  <strong>A Modern Clipboard History Manager for Linux</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#download">Download</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#api">API</a> •
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/platform-Linux-orange.svg" alt="Platform">
  <img src="https://img.shields.io/badge/electron-28.2.0-blueviolet.svg" alt="Electron">
  <img src="https://img.shields.io/badge/react-18.2.0-61dafb.svg" alt="React">
  <img src="https://img.shields.io/badge/typescript-5.3.3-3178c6.svg" alt="TypeScript">
</p>

---

## Download

<p align="center">
  <a href="https://github.com/ltpppp/ltpaste/releases/latest/download/ltpaste_1.0.0_amd64.deb">
    <img src="https://img.shields.io/badge/Download-.deb%20Package-blue?style=for-the-badge&logo=debian" alt="Download .deb">
  </a>
</p>

| Package | Architecture | Download |
|---------|--------------|----------|
| ltpaste_1.0.0_amd64.deb | x64 (amd64) | [Download Latest](https://github.com/ltpppp/ltpaste/releases/latest/download/ltpaste_1.0.0_amd64.deb) |

---

## Overview

**LTPaste** is a lightweight, performant clipboard history manager built with Electron and React. It automatically captures your clipboard history (text and images), allowing you to search, pin, and quickly access your copied content.

Created by **LTPPPP**

---

## Features

| Feature | Description |
|---------|-------------|
| **Text History** | Automatically saves all copied text with deduplication |
| **Image History** | Captures clipboard images with thumbnails |
| **Full-text Search** | Instantly search through your clipboard history |
| **Pin Items** | Pin important items to keep them at the top |
| **Global Shortcut** | Access clipboard with `Ctrl+Alt+V` from anywhere |
| **SQLite Storage** | Fast, reliable local storage with WAL mode |
| **System Tray** | Runs quietly in the background |
| **Auto-start** | Option to start with your system |
| **Export History** | Export your history to JSON |
| **Dark Theme** | Beautiful dark UI that's easy on the eyes |
| **Virtual Scrolling** | Handles thousands of items smoothly |

---

## Installation

### Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- **Linux** (Ubuntu, Debian, Arch, etc.)

### From Source

```bash
# Clone the repository
git clone https://github.com/ltpppp/ltpaste.git
cd ltpaste

# Install dependencies
npm install

# Run in development mode
npm run dev
```

### Build for Production

```bash
# Build .deb package
npm run dist

# Build AppImage
npm run dist:appimage
```

Output files will be in `dist-electron/` directory.

### Install .deb Package

```bash
sudo dpkg -i dist-electron/ltpaste_1.0.0_amd64.deb
```

---

## Usage

### Quick Start

1. **Launch LTPaste** from your application menu or terminal
2. **Copy anything** - LTPaste automatically saves it
3. Press **`Ctrl+Alt+V`** to quickly access your clipboard history
4. **Click any item** to copy it back to your clipboard

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Alt+V` | Toggle LTPaste window |
| `Esc` | Hide window |
| `Ctrl+F` | Focus search bar |

### System Tray

Right-click the tray icon for quick actions:
- Show/Hide window
- Toggle auto-start
- Clear history
- Quit

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Electron Application                     │
├─────────────────────────────┬───────────────────────────────┤
│      Main Process           │      Renderer Process          │
│       (Node.js)             │         (React)                │
├─────────────────────────────┼───────────────────────────────┤
│  ┌─────────────────────┐    │    ┌─────────────────────┐    │
│  │  ClipboardWatcher   │    │    │       App.tsx       │    │
│  │  (500ms polling)    │    │    │   (Main Component)  │    │
│  └──────────┬──────────┘    │    └──────────┬──────────┘    │
│             │               │               │                │
│  ┌──────────▼──────────┐    │    ┌──────────▼──────────┐    │
│  │      Storage        │◄───┼───►│    TextTab.tsx      │    │
│  │   (SQLite + WAL)    │    │    │    ImageTab.tsx     │    │
│  └──────────┬──────────┘    │    └─────────────────────┘    │
│             │               │                                │
│  ┌──────────▼──────────┐    │         IPC Bridge             │
│  │    TrayManager      │◄───┼────── (preload.ts) ────-------│
│  │   (System Tray)     │    │                                │
│  └─────────────────────┘    │                                │
└─────────────────────────────┴───────────────────────────────┘
```

---

## API Reference

### Quick Example

```typescript
// Get text history
const history = await window.clipboardAPI.getTextHistory(50, 0);

// Copy item back to clipboard
await window.clipboardAPI.copyTextItem(itemId);

// Search history
const results = await window.clipboardAPI.searchHistory('keyword');

// Pin an item
await window.clipboardAPI.pinItem(itemId, 'text');
```

---

## Project Structure

```
ltpaste/
├── src/
│   ├── main/               # Main process (Electron)
│   │   ├── main.ts         # App entry point
│   │   ├── clipboardWatcher.ts  # Clipboard monitoring
│   │   ├── storage.ts      # SQLite database operations
│   │   ├── tray.ts         # System tray management
│   │   └── preload.ts      # IPC bridge
│   │
│   ├── renderer/           # Renderer process (React)
│   │   ├── App.tsx         # Main React component
│   │   ├── pages/          # Page components
│   │   │   ├── TextTab.tsx
│   │   │   └── ImageTab.tsx
│   │   ├── components/     # Reusable components
│   │   └── styles/         # CSS styles
│   │
│   └── shared/             # Shared types & constants
│       └── types.ts
│
├── assets/                 # Static assets
│   └── icons/              # App icons
│
├── docs/                   # Documentation
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── COMPONENTS.md
│   ├── STORAGE.md
│   ├── DEVELOPMENT.md
│   └── CHANGELOG.md
│
├── electron-builder.yml    # Build configuration
├── package.json
├── tsconfig.json
├── tsconfig.main.json
└── vite.config.ts
```

---

## Development

### Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development mode |
| `npm run build` | Build for production |
| `npm run dist` | Build .deb package |
| `npm run dist:appimage` | Build AppImage |
| `npm run test` | Run tests |
| `npm run typecheck` | TypeScript type checking |

### Tech Stack

- **Electron 28** - Cross-platform desktop framework
- **React 18** - UI library with hooks
- **TypeScript 5** - Type-safe JavaScript
- **Vite 5** - Fast build tool
- **SQLite (better-sqlite3)** - Embedded database
- **react-window** - Virtual scrolling

---

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style and patterns
- Use TypeScript for type safety
- Add tests for new features
- Update README for new features
- Ensure backward compatibility

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- [Electron](https://electronjs.org/) - Desktop framework
- [React](https://reactjs.org/) - UI library
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) - SQLite binding
- [react-window](https://github.com/bvaughn/react-window) - Virtual scrolling

---

<p align="center">
  Made by <strong>LTPPPP</strong>
</p>

<p align="center">
  <a href="https://github.com/ltpppp">GitHub</a> •
  <a href="https://github.com/ltpppp/ltpaste/issues">Report Bug</a> •
  <a href="https://github.com/ltpppp/ltpaste/issues">Request Feature</a>
</p>
