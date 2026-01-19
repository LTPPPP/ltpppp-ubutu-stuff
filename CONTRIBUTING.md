# Contributing to Ubuntu/Linux Toolbox

Thank you for your interest in contributing to the Ubuntu/Linux Toolbox! This document provides guidelines and instructions for contributors.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Pull Request Guidelines](#pull-request-guidelines)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)
- [Reporting Issues](#reporting-issues)

---

## Code of Conduct

### Our Pledge

We are committed to making participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards

Examples of behavior that contributes to creating a positive environment include:

- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

Examples of unacceptable behavior include:

- The use of sexualized language or imagery
- Personal attacks or insulting comments
- Trolling or insulting/derogatory comments
- Public or private harassment
- Publishing others' private information
- Other unethical or unprofessional conduct

### Enforcement

Project maintainers have the right and responsibility to remove, edit, or reject comments, commits, code, wiki edits, issues, and other contributions that are not aligned with this Code of Conduct.

---

## Getting Started

### Prerequisites

Before contributing, ensure you have the following installed:

```bash
# Node.js and npm
node --version  # Should be >= 18.x
npm --version   # Should be >= 9.x

# Linux dependencies (Ubuntu/Debian)
sudo apt install build-essential python3 make g++
sudo apt install libgtk-3-0 libnotify4 libnss3
```

### Setting Up Your Development Environment

1. **Fork the repository**
   ```bash
   # Fork on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/ltpppp-ubutu-stuff.git
   cd ltpppp-ubutu-stuff
   ```

2. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/ltpppp/ltpppp-ubutu-stuff.git
   ```

3. **Install dependencies**
   ```bash
   # For clipboard manager
   cd clipboard-manager
   npm install

   # For thermal controller
   cd ../laptop-thermal-controller
   npm install
   ```

4. **Run development servers**
   ```bash
   # In one terminal
   cd clipboard-manager
   npm run dev

   # In another terminal
   cd laptop-thermal-controller
   npm run dev
   ```

---

## Development Workflow

### 1. Create a Branch

Create a new branch for your contribution:

```bash
# Sync with upstream first
git fetch upstream
git checkout master
git merge upstream/master

# Create a feature branch
git checkout -b feature/your-feature-name
```

Branch naming conventions:
- `feature/` - New features
- `bugfix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or updates

### 2. Make Your Changes

- Follow the [Coding Standards](#coding-standards)
- Write clear, descriptive commit messages
- Add tests for new features
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run tests
cd clipboard-manager
npm run test

cd ../laptop-thermal-controller
# npm run test (when tests are added)

# Type checking
npm run typecheck

# Linting
npm run lint
```

### 4. Commit Your Changes

Follow conventional commit format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Example:**
```
feat(clipboard-manager): add keyboard shortcut for quick access

Implemented Ctrl+Alt+V global shortcut to toggle clipboard history window.
Added system tray icon for quick access and status indication.

Closes #42
```

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

---

## Pull Request Guidelines

### PR Title

Use a clear, descriptive title following the conventional commit format:
- `feat: add dark mode support`
- `fix: resolve memory leak in clipboard watcher`
- `docs: update installation instructions`

### PR Description

Include:

1. **Summary** - Brief description of changes
2. **Related Issues** - Link to related issues (#123)
3. **Changes Made** - Bullet list of changes
4. **Testing** - How you tested your changes
5. **Screenshots** - For UI changes
6. **Breaking Changes** - If applicable

**Template:**

```markdown
## Summary
Brief description of what this PR does.

## Related Issues
Fixes #123

## Changes Made
- Added new feature X
- Fixed bug Y
- Updated documentation Z

## Testing
- [ ] Unit tests pass
- [ ] Manual testing performed
- [ ] Code reviewed

## Screenshots
(If applicable)

## Breaking Changes
(List any breaking changes)
```

### PR Review Process

1. **Automated Checks** - CI must pass
2. **Code Review** - At least one maintainer approval
3. **Testing** - Manual testing by maintainers
4. **Approval** - Final approval from maintainer

---

## Coding Standards

### General Guidelines

- **Write clear, self-documenting code**
- **Keep functions small and focused**
- **DRY (Don't Repeat Yourself)** - Extract common logic
- **KISS (Keep It Simple, Stupid)** - Avoid over-engineering
- **Use meaningful variable and function names**

### TypeScript

```typescript
// ✅ Good
interface ClipboardItem {
  id: number;
  content: string;
  timestamp: number;
}

function getClipboardHistory(limit: number): ClipboardItem[] {
  return storage.getClipboardItems(limit);
}

// ❌ Bad
const a = (b: any) => storage.g(b);
```

### React

```tsx
// ✅ Good - Functional component with hooks
const ClipboardList: React.FC<{ items: ClipboardItem[] }> = ({ items }) => {
  const [selectedItem, setSelectedItem] = useState<ClipboardItem | null>(null);

  return (
    <div className="clipboard-list">
      {items.map(item => (
        <ClipboardItem
          key={item.id}
          item={item}
          onSelect={setSelectedItem}
        />
      ))}
    </div>
  );
};

// ❌ Bad - Class component (prefer hooks)
class ClipboardList extends React.Component {
  // ...
}
```

### Error Handling

```typescript
// ✅ Good
try {
  await storage.saveClipboardItem(item);
} catch (error) {
  logger.error('Failed to save clipboard item', error);
  showErrorToast('Unable to save item');
}

// ❌ Bad
await storage.saveClipboardItem(item);
```

### Comments

```typescript
// ✅ Good - Explain WHY, not WHAT
// Use WAL mode for better concurrency performance
const db = new Database('clipboard.db', { mode: 'wal' });

// ❌ Bad - Obvious comment
// Create database
const db = new Database('clipboard.db');
```

### File Naming

- **Components**: PascalCase (`ClipboardItem.tsx`)
- **Utilities**: camelCase (`clipboardHelper.ts`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_HISTORY_SIZE`)
- **Types**: PascalCase (`ClipboardTypes.ts`)

---

## Testing

### Writing Tests

```typescript
// clipboard-manager/src/__tests__/storage.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Storage } from '../main/storage';

describe('Storage', () => {
  let storage: Storage;

  beforeEach(() => {
    storage = new Storage(':memory:');
  });

  it('should save and retrieve clipboard items', () => {
    const item = {
      id: 1,
      content: 'Hello, World!',
      timestamp: Date.now()
    };

    storage.saveTextItem(item);
    const retrieved = storage.getTextItem(1);

    expect(retrieved).toEqual(item);
  });
});
```

### Running Tests

```bash
# Clipboard manager
cd clipboard-manager
npm run test

# Thermal controller
cd laptop-thermal-controller
npm run test

# Watch mode
npm run test -- --watch

# Coverage
npm run test -- --coverage
```

### Test Coverage Goals

- Aim for **80%+ code coverage**
- Test critical paths and edge cases
- Mock external dependencies (file system, network)
- Test both happy path and error scenarios

---

## Documentation

### When to Update Documentation

- **README** - Update when adding features, changing installation, or major changes
- **API.md** - Update when changing IPC channels or data structures
- **CONTRIBUTING.md** - Update when changing development workflow
- **CHANGELOG.md** - Update for every release

### Documentation Style

- Use **clear, concise language**
- Include **code examples**
- Add **screenshots** for UI changes
- Keep **documentation in sync** with code

---

## Reporting Issues

### Before Creating an Issue

1. **Search existing issues** - Your issue may already be reported
2. **Check the documentation** - The solution might be documented
3. **Reproduce the bug** - Ensure you can reproduce it consistently

### Issue Template

```markdown
## Type
- [ ] Bug report
- [ ] Feature request
- [ ] Documentation issue
- [ ] Other

## Description
Clear and concise description of the problem or feature request.

## Steps to Reproduce (for bugs)
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

## Expected Behavior
What you expected to happen.

## Actual Behavior
What actually happened.

## Screenshots
(If applicable)

## Environment
- OS: Ubuntu 22.04 LTS
- Node.js: v18.19.0
- Project Version: 1.0.0

## Additional Context
Any other relevant information.
```

---

## Getting Help

If you need help with contributions:

- **GitHub Issues** - For bug reports and feature requests
- **Discussions** - For questions and ideas
- **Email** - maintainer@example.com

---

## Recognition

Contributors will be:
- Listed in the [CONTRIBUTORS.md](CONTRIBUTORS.md) file
- Mentioned in release notes
- Recognized in project documentation

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing! 🎉**

We appreciate your time and effort in improving the Ubuntu/Linux Toolbox project. Every contribution helps make these tools better for everyone.
