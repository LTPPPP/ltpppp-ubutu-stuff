<h1 align="center">Laptop Thermal Controller</h1>

<p align="center">
  <strong>Advanced Temperature & Fan Control for Ubuntu</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#build-deploy">Build & Deploy</a> •
  <a href="#api">API</a> •
  <a href="#troubleshooting">Troubleshooting</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/platform-Linux-orange.svg" alt="Platform">
  <img src="https://img.shields.io/badge/electron-28.0.0-blueviolet.svg" alt="Electron">
  <img src="https://img.shields.io/badge/react-18.2.0-61dafb.svg" alt="React">
  <img src="https://img.shields.io/badge/typescript-5.3.3-3178c6.svg" alt="TypeScript">
</p>

---

## Overview

**Laptop Thermal Controller** is an advanced temperature and fan control application for Ubuntu Linux. Monitor thermal sensors, control fan speeds, and customize cooling profiles to optimize your laptop's performance and noise levels.

Created for laptop enthusiasts who want precise control over their system's thermal management.

---

## Features

| Feature                  | Description                                              |
| ------------------------ | -------------------------------------------------------- |
| **Real-time Monitoring** | Monitor CPU, GPU, and SSD temperatures with live updates |
| **Fan Speed Control**    | Manual and automatic fan speed control (0-100%)          |
| **Custom Fan Curves**    | Create and edit custom fan curve profiles                |
| **Presets System**       | Quick-switch between Silent, Balanced, Performance modes |
| **Safety Mode**          | Automatic fail-safe at critical temperatures (95°C)      |
| **Thermal History**      | View temperature history with interactive charts         |
| **Custom Presets**       | Save and manage unlimited custom cooling profiles        |
| **Log Export**           | Export temperature and fan data to CSV                   |
| **System Tray**          | Background operation with quick status access            |
| **SQLite Storage**       | Persistent storage for logs and presets                  |

---

## Installation

### Prerequisites

| Requirement    | Version       | Installation                                |
| -------------- | ------------- | ------------------------------------------- |
| **Node.js**    | >= 18.x       | `sudo apt install nodejs npm`               |
| **npm**        | >= 9.x        | Included with Node.js                       |
| **lm-sensors** | Latest        | `sudo apt install lm-sensors`               |
| **Linux**      | Ubuntu/Debian | Distributions with systemd support          |
| **Hardware**   | Laptop        | Must have controllable fan (ThinkPad, etc.) |

### Hardware Compatibility

- **ThinkPad laptops**: Full support via `/proc/acpi/ibm/fan`
- **Other laptops**: Requires `fancontrol` from `lm-sensors` (run `pwmconfig`)
- **Desktop**: Limited support (may work with motherboard sensors)

### From Source

```bash
# Clone the repository
git clone https://github.com/example/laptop-thermal-controller.git
cd laptop-thermal-controller

# Install dependencies
npm install

# Run in development mode
npm run dev
```

### From .deb Package

```bash
# Download and install
sudo dpkg -i laptop-thermal-controller_1.0.0_amd64.deb

# Fix any missing dependencies
sudo apt-get install -f
```

### Permissions Setup

Fan control requires elevated permissions. The package includes a Polkit rule for user-group access.

**Manual setup (if needed):**

```bash
# Add user to required groups (for fan control)
sudo usermod -a -G users $USER

# Install Polkit rule manually
sudo cp packaging/99-thermal-controller.rules /etc/polkit-1/rules.d/
sudo chmod 644 /etc/polkit-1/rules.d/99-thermal-controller.rules
sudo chown root:root /etc/polkit-1/rules.d/99-thermal-controller.rules
```

---

## Usage

### Quick Start

1. **Launch** the application from your application menu
2. **Select a preset** (Silent, Balanced, Performance) or create a custom fan curve
3. **Monitor** temperatures in the dashboard
4. **Adjust** fan curves if needed
5. **Save** your custom preset for quick access

### Default Presets

| Preset          | Temp Range | Speed Range | Description                                 |
| --------------- | ---------- | ----------- | ------------------------------------------- |
| **Silent**      | 40-90°C    | 20-100%     | Prioritize quiet operation, slower fan ramp |
| **Balanced**    | 40-85°C    | 30-100%     | Balance between performance and noise       |
| **Performance** | 35-80°C    | 40-100%     | Early fan ramp-up, keep temperatures low    |

### Fan Curve Editor

The fan curve editor allows you to create custom cooling profiles:

1. Click **"New Preset"** in the Preset Manager
2. Add points by clicking on the graph
3. Each point defines: **Temperature (°C)** → **Fan Speed (%)**
4. Drag points to adjust
5. Click **"Save"** to store your preset

**Best Practices:**

- Start fan at 30%+ to prevent stalling
- Max out fan at 85-90°C for safety
- Use gradual slopes for smooth transitions

### Safety Mode

The application includes built-in safety protections:

| Condition      | Action                                  |
| -------------- | --------------------------------------- |
| CPU ≥ 95°C     | **Immediate fail-safe** - max fan speed |
| CPU ≥ 85°C     | **Warning** - alert notification        |
| Max fan change | **Ramp limit** - 10% per second         |

Safety mode activates automatically and cannot be disabled.

### Exporting Logs

Export your thermal history for analysis:

1. Navigate to **Log Viewer** tab
2. Click **"Export to CSV"**
3. Choose file location
4. Open in spreadsheet software (Excel, Google Sheets, etc.)

**CSV Columns:** Timestamp, CPU Temp, GPU Temp, SSD Temp, Fan Speed (%), Fan Mode

---

## Tech Stack

| Component         | Technology     | Version | Purpose                   |
| ----------------- | -------------- | ------- | ------------------------- |
| **Framework**     | Electron       | 28.0.0  | Desktop application shell |
| **UI Library**    | React          | 18.2.0  | User interface components |
| **Language**      | TypeScript     | 5.3.3   | Type-safe development     |
| **Build Tool**    | Vite           | 5.0.8   | Fast bundling & HMR       |
| **Charts**        | Recharts       | 2.10.3  | Data visualization        |
| **Styling**       | Tailwind CSS   | 3.3.6   | Utility-first CSS         |
| **Database**      | better-sqlite3 | 9.2.2   | Local data storage        |
| **Icons**         | lucide-react   | 0.294.0 | Icon set                  |
| **Process Utils** | concurrently   | 8.2.2   | Run multiple npm scripts  |
| **System Info**   | lm-sensors     | System  | Temperature & fan sensors |

---

## Build & Deploy

### Build Commands

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Build .deb package
npm run build:deb

# Quick build script
./build.sh
```

### Build Output

| Directory             | Content                        |
| --------------------- | ------------------------------ |
| `dist/`               | Compiled React application     |
| `dist-electron/main/` | Compiled Electron main process |
| `dist-electron/`      | Final .deb package             |

### Deployment

**Automated Build:**

```bash
./build.sh
```

This script:

1. Installs dependencies (if needed)
2. Builds the application
3. Creates .deb package
4. Outputs to: `dist-electron/laptop-thermal-controller_1.0.0_amd64.deb`

**Manual Install .deb:**

```bash
sudo dpkg -i dist-electron/laptop-thermal-controller_1.0.0_amd64.deb
sudo apt-get install -f  # Fix dependencies
```

**Package Contents:**

- Executable: `/usr/bin/thermal`
- Desktop entry: `/usr/share/applications/laptop-thermal-controller.desktop`
- Polkit rule: `/etc/polkit-1/rules.d/99-thermal-controller.rules`
- Dependencies: `lm-sensors`

**Post-Install Scripts:**

- `packaging/postinst` - Installs Polkit rules, creates desktop entry
- `packaging/postrm` - Cleans up on uninstall

### CI/CD Integration

Example GitHub Actions workflow for automated builds:

```yaml
name: Build .deb Package
on: [push, release]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
      - run: npm install
      - run: npm run build:deb
      - uses: actions/upload-artifact@v3
        with:
          name: package
          path: dist-electron/*.deb
```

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
│  │  TemperatureMonitor │    │    │    Dashboard.tsx    │    │
│  │  (lm-sensors API)   │    │    │   (Main UI)         │    │
│  └──────────┬──────────┘    │    └──────────┬──────────┘    │
│             │               │               │                │
│  ┌──────────▼──────────┐    │    ┌──────────▼──────────┐    │
│  │    FanController    │    │    │   FanCurveEditor.tsx│    │
│  │  (/proc/ibm/fan)    │    │    │   (Curve Editing)   │    │
│  └──────────┬──────────┘    │    └─────────────────────┘    │
│             │               │                                │
│  ┌──────────▼──────────┐    │    ┌─────────────────────┐    │
│  │    SafetyMonitor   │    │    │   TemperatureChart.tsx│    │
│  │   (95°C fail-safe) │    │    │   (Recharts)         │    │
│  └──────────┬──────────┘    │    └─────────────────────┘    │
│             │               │                                │
│  ┌──────────▼──────────┐    │         IPC Bridge             │
│  │      Logger         │◄───┼─── (preload.ts) ───────────────│
│  │   (SQLite Storage)  │    │                                │
│  └──────────┬──────────┘    │                                │
│             │               │                                │
│  ┌──────────▼──────────┐    │                                │
│  │    PresetManager    │    │                                │
│  │  (Save/Load Curves) │    │                                │
│  └─────────────────────┘    │                                │
└─────────────────────────────┴───────────────────────────────┘
```

---

## Project Structure

```
laptop-thermal-controller/
├── src/
│   ├── main/                    # Electron main process
│   │   ├── main.ts             # App entry point & IPC handlers
│   │   ├── temperature-monitor.ts  # lm-sensors integration
│   │   ├── fan-controller.ts   # Fan speed control logic
│   │   ├── safety-monitor.ts   # Fail-safe protections
│   │   ├── preset-manager.ts   # Custom preset management
│   │   ├── logger.ts           # SQLite logging system
│   │   └── preload.ts          # IPC bridge to renderer
│   │
│   ├── renderer/                # React renderer process
│   │   ├── App.tsx             # Main application component
│   │   ├── main.tsx            # React entry point
│   │   ├── components/         # React components
│   │   │   ├── Dashboard.tsx   # Temperature & status display
│   │   │   ├── FanControl.tsx  # Manual fan control
│   │   │   ├── FanCurveEditor.tsx # Fan curve editor
│   │   │   ├── PresetManager.tsx  # Preset management
│   │   │   ├── LogViewer.tsx   # History & CSV export
│   │   │   └── TemperatureChart.tsx # Chart component
│   │   ├── styles/            # CSS/Tailwind styles
│   │   ├── index.html         # HTML template
│   │   └── electron.d.ts       # Electron type definitions
│   │
│   └── shared/                  # Shared code
│       └── types.ts            # TypeScript types & IPC channels
│
├── assets/                      # Static assets
│   └── icon.png                # Application icon
│
├── packaging/                   # Build & packaging scripts
│   ├── 99-thermal-controller.rules  # Polkit rule
│   ├── postinst               # Post-install script
│   └── postrm                 # Post-remove script
│
├── build.sh                    # Quick build script
├── package.json               # Dependencies & scripts
├── tsconfig.json              # TypeScript config
├── tsconfig.main.json         # Main process TS config
├── tsconfig.node.json         # Node/build TS config
├── vite.config.ts             # Vite bundler config
├── tailwind.config.js         # Tailwind CSS config
└── postcss.config.js          # PostCSS config
```

---

## API Reference

### IPC Channels

#### Temperature Monitoring

```typescript
// Start monitoring
ipcRenderer.invoke("temperature:start-monitor");

// Stop monitoring
ipcRenderer.invoke("temperature:stop-monitor");

// Read current temperature (returns TemperatureReading)
ipcRenderer.invoke("temperature:read");

// Listen for updates
ipcRenderer.on("temperature:update", (event, reading) => {
  // reading: TemperatureReading
});
```

#### Fan Control

```typescript
// Get fan status (returns FanStatus)
ipcRenderer.invoke("fan:get-status");

// Set mode: 'auto' or 'manual'
ipcRenderer.invoke("fan:set-mode", { mode: "auto" });

// Set manual speed (0-100%)
ipcRenderer.invoke("fan:set-speed", { speed: 75 });

// Set custom fan curve
ipcRenderer.invoke("fan:set-curve", {
  mode: "auto",
  points: [
    { temp: 50, speed: 40 },
    { temp: 70, speed: 80 },
  ],
});

// Listen for updates
ipcRenderer.on("fan:update", (event, status) => {
  // status: FanStatus
});
```

#### Presets

```typescript
// Get all presets (returns Preset[])
ipcRenderer.invoke('preset:get-all');

// Apply a preset by ID
ipcRenderer.invoke('preset:apply', { presetId: 'silent' });

// Save new preset
ipcRenderer.invoke('preset:save', {
  preset: {
    id: 'custom-1',
    name: 'My Custom Profile',
    curve: { mode: 'auto', points: [...] }
  }
});

// Delete a preset
ipcRenderer.invoke('preset:delete', { presetId: 'custom-1' });
```

#### Logging

```typescript
// Get log history (returns LogEntry[])
ipcRenderer.invoke("log:get-history", {
  startTime: Date.now() - 86400000,
  endTime: Date.now(),
});

// Export to CSV (returns file path)
ipcRenderer.invoke("log:export-csv", {
  startTime: Date.now() - 86400000,
  endTime: Date.now(),
  outputPath: "/home/user/thermal-log.csv",
});
```

#### System Status

```typescript
// Get complete system status (returns SystemStatus)
ipcRenderer.invoke("system:get-status");
```

### Type Definitions

```typescript
interface TemperatureReading {
  timestamp: number;
  cpu: number; // °C
  gpu?: number; // °C
  ssd?: number; // °C
}

interface FanCurvePoint {
  temp: number; // °C
  speed: number; // 0-100%
}

interface FanStatus {
  mode: "auto" | "manual";
  currentSpeed: number; // 0-100%
  targetSpeed: number; // 0-100%
  level?: string; // ThinkPad: "0-7", "auto", "disengaged"
  isActive: boolean;
}

interface SystemStatus {
  temperature: TemperatureReading;
  fan: FanStatus;
  activePreset?: string;
  safetyMode: boolean; // Fail-safe active
  ram?: {
    total: number;
    used: number;
    free: number;
  };
}
```

---

## Troubleshooting

### Fan Control Not Working

**Problem:** Fan speed doesn't change

**Solutions:**

1. **Check permissions:**

   ```bash
   ls -la /proc/acpi/ibm/fan
   # Should be writable by your user
   ```

2. **Verify fan control path:**
   - ThinkPad: `/proc/acpi/ibm/fan`
   - Other laptops: Check `fancontrol` setup via `pwmconfig`

3. **Check Polkit rule:**

   ```bash
   cat /etc/polkit-1/rules.d/99-thermal-controller.rules
   ```

4. **Test manually:**
   ```bash
   # For ThinkPad
   echo level 7 | sudo tee /proc/acpi/ibm/fan
   ```

### Temperature Sensors Not Detected

**Problem:** No temperature readings

**Solutions:**

1. **Install lm-sensors:**

   ```bash
   sudo apt install lm-sensors
   sudo sensors-detect
   sudo sensors
   ```

2. **Check sensor output:**

   ```bash
   sensors
   # Should show CPU, GPU, SSD temperatures
   ```

3. **Restart lm-sensors service:**
   ```bash
   sudo systemctl restart lm-sensors
   ```

### Safety Mode Activating Too Often

**Problem:** Fans ramp up to 100% frequently

**Solutions:**

1. **Check thermal paste** on CPU/GPU
2. **Clean dust** from vents and fans
3. **Adjust fan curve** to be more aggressive at lower temps
4. **Check background processes** consuming CPU

### Application Won't Start

**Problem:** App crashes on startup

**Solutions:**

1. **Check dependencies:**

   ```bash
   sudo apt-get install -f
   ```

2. **View logs:**

   ```bash
   journalctl -u thermal -f
   ```

3. **Rebuild native modules:**
   ```bash
   cd /path/to/app
   npm rebuild
   ```

### Package Build Fails

**Problem:** `npm run build:deb` fails

**Solutions:**

1. **Install build dependencies:**

   ```bash
   sudo apt install build-essential libnss3
   ```

2. **Check Node.js version:**

   ```bash
   node --version  # Should be >= 18.x
   ```

3. **Clean and rebuild:**
   ```bash
   rm -rf node_modules dist dist-electron
   npm install
   npm run build
   ```

---

## Development

### Setting Up Dev Environment

```bash
# Clone repository
git clone https://github.com/example/laptop-thermal-controller.git
cd laptop-thermal-controller

# Install dependencies
npm install

# Start development server (with hot reload)
npm run dev

# Type check
npm run lint

# Build for production
npm run build
```

### Development Workflow

1. Make changes in `src/main/` or `src/renderer/`
2. React hot-reloads automatically
3. Main process requires restart after changes
4. Run `npm run build` to test production build
5. Use `npm run build:deb` to create installable package

### Code Style

- **TypeScript** for type safety
- **React functional components** with hooks
- **Tailwind CSS** for styling
- **ESLint** for linting (run `npm run lint`)

---

## Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork** the repository
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style and patterns
- Add TypeScript types for new features
- Test fan control changes carefully
- Update README for new features
- Ensure backward compatibility

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- [Electron](https://electronjs.org/) - Desktop application framework
- [React](https://reactjs.org/) - UI library
- [lm-sensors](https://github.com/lm-sensors/lm-sensors) - Hardware monitoring
- [Recharts](https://recharts.org/) - Charting library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [lucide-react](https://lucide.dev/) - Icon set

---

## Support

- **Issues:** [GitHub Issues](https://github.com/example/laptop-thermal-controller/issues)
- **Documentation:** This README
- **Email:** support@example.com

---

<p align="center">
  <strong>Laptop Thermal Controller</strong> - Take Control of Your Laptop's Thermals
</p>

<p align="center">
  <a href="https://github.com/example/laptop-thermal-controller">GitHub</a> •
  <a href="https://github.com/example/laptop-thermal-controller/issues">Report Bug</a> •
  <a href="https://github.com/example/laptop-thermal-controller/issues">Request Feature</a>
</p>
