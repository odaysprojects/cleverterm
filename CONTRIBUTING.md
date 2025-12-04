# Contributing to CleverTerm

Thank you for your interest in contributing to CleverTerm! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

## How to Contribute

### Reporting Bugs

Before creating a bug report, please check existing issues to avoid duplicates. When creating a bug report, include:

- A clear, descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Screenshots if applicable
- Your environment (OS, Node.js version, browser)

### Suggesting Features

Feature requests are welcome! Please:

- Check existing issues and discussions first
- Describe the problem you're trying to solve
- Explain your proposed solution
- Consider alternatives you've thought about

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Install dependencies**: `pnpm install`
3. **Make your changes** following our coding standards
4. **Test your changes**: Ensure existing tests pass
5. **Update documentation** if needed
6. **Submit a pull request** with a clear description

## Development Setup

### Prerequisites

- Node.js 18+
- pnpm 8+
- Redis (for job queue)
- Supabase account (for database)
- Google Cloud account (for Document AI)
- OpenAI API key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/cleverterm.git
cd cleverterm

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env
# Edit .env with your configuration

# Build packages
pnpm --filter @cleverterm/types build
pnpm --filter @cleverterm/db build
pnpm --filter @cleverterm/ui build

# Start development servers
pnpm dev
```

### Project Structure

```
cleverterm/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # Fastify API server
│   └── worker/       # BullMQ document processor
├── packages/
│   ├── types/        # Shared TypeScript types
│   ├── db/           # Database utilities
│   └── ui/           # React component library
└── ios/              # iOS app (SwiftUI)
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define types in `@cleverterm/types` for shared data structures
- Use Zod for runtime validation at API boundaries

### Formatting

- We use Prettier for code formatting
- Run `pnpm format` before committing

### Commits

- Use clear, descriptive commit messages
- Reference issue numbers when applicable
- Keep commits focused and atomic

### Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Include both unit and integration tests where appropriate

## Areas for Contribution

We especially welcome contributions in these areas:

- **Documentation**: Improve README, add tutorials, translate docs
- **Testing**: Increase test coverage, add E2E tests
- **Accessibility**: Improve a11y across the UI
- **Performance**: Optimize document processing pipeline
- **Internationalization**: Add support for more languages

## Questions?

- Open a [GitHub Discussion](https://github.com/yourusername/cleverterm/discussions)
- Check existing issues for answers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
