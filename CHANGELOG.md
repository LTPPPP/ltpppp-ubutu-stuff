# Changelog

All notable changes to Ubuntu/Linux Toolbox will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- Initial project setup with LTPaste and Laptop Thermal Controller
- Comprehensive documentation (README, CONTRIBUTING, CODE_OF_CONDUCT)
- Build scripts for .deb package creation
- Development workflow documentation
- Troubleshooting guides
- API documentation
- Architecture documentation

### LTPaste (Clipboard Manager)

#### Added
- Clipboard history monitoring for text and images
- SQLite database with WAL mode for performance
- Global shortcut (Ctrl+Alt+V) for quick access
- Full-text search through clipboard history
- Pin important items to keep them at the top
- System tray integration with quick actions
- Auto-start option
- Export history to JSON
- Dark theme UI
- Virtual scrolling for performance with thousands of items
- Deduplication using xxhash-wasm
- Better error handling and logging

### Laptop Thermal Controller

#### Added
- Real-time temperature monitoring (CPU, GPU, SSD)
- Fan speed control (manual and automatic modes)
- Custom fan curve editor
- Preset system with 3 default profiles (Silent, Balanced, Performance)
- Safety mode with automatic fail-safe at 95°C
- Thermal history charts using Recharts
- Log export to CSV functionality
- System tray integration
- SQLite-based logging system
- Polkit rules for user-level fan control permissions
- Build scripts for .deb packaging
- Safety thresholds (95°C critical, 85°C warning)
- Fan ramp limiting (10% per second max change)

### Documentation

#### Added
- Project READMEs with installation, usage, and troubleshooting
- Contributing guidelines with development workflow
- Code of conduct for community guidelines
- Architecture documentation
- API reference documentation
- Troubleshooting guides
- Roadmap for future features
- Support documentation

### Build & Deploy

#### Added
- Electron Builder configuration for .deb and AppImage packages
- Post-install scripts for Polkit rules and desktop entries
- Build scripts for both projects
- Development server setup with hot reload
- TypeScript configuration for type safety
- Vite bundler configuration
- Tailwind CSS setup

---

## [1.0.0] - 2024-01-20

### LTPaste (Clipboard Manager)

#### Added
- Initial clipboard history manager
- Text and image capture
- SQLite storage
- Search and pinning
- Global shortcut support
- System tray

#### Changed
- React 18 with hooks
- TypeScript 5 for type safety
- Vite 5 for fast builds

### Laptop Thermal Controller

#### Added
- Initial thermal monitoring and fan control
- Temperature sensor integration (lm-sensors)
- Fan speed control for ThinkPad laptops
- Basic fan curve presets
- Temperature history logging
- Safety mode implementation

---

## [Unreleased] LTPaste

### Planned
- [ ] Sync clipboard history across devices
- [ ] Cloud backup for clipboard items
- [ ] OCR for images (extract text from screenshots)
- [ ] Custom themes and color schemes
- [ ] Clipboard item categorization
- [ ] Automatic cleanup of old items
- [ ] Browser extension integration
- [ ] Command-line interface
- [ ] Plugin system for extensions
- [ ] Analytics and usage statistics

---

## [Unreleased] Laptop Thermal Controller

### Planned
- [ ] Support for more laptop brands (Dell, HP, Asus)
- [ ] Fan curve templates for different usage scenarios (gaming, coding, media)
- [ ] Per-application thermal profiles
- [ ] GPU fan control
- [ ] Temperature alerts via notifications
- [ ] Remote monitoring (mobile app)
- [ ] Integration with system power profiles
- [ ] Automatic fan curve optimization
- [ ] Community preset sharing
- [ ] Advanced diagnostics and benchmarking

---

## Version Summary

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-01-20 | Initial release of both projects |
| Unreleased | TBD | Ongoing development |

---

## Contributing

To contribute to the changelog, please update the `[Unreleased]` section when making changes.

---

## Release Process

1. Update version numbers in `package.json` files
2. Update CHANGELOG.md
3. Create git tag: `git tag v1.0.0`
4. Build release packages: `npm run dist`
5. Create GitHub release with changelog notes
6. Push tag: `git push origin v1.0.0`

---

## Links

- [GitHub Releases](https://github.com/ltpppp/ltpppp-ubutu-stuff/releases)
- [GitHub Issues](https://github.com/ltpppp/ltpppp-ubutu-stuff/issues)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Roadmap](ROADMAP.md)

---

**Note:** This changelog follows the [Keep a Changelog](https://keepachangelog.com/) format.
