# Contributing Guide

## Development Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Write/update tests
4. Ensure all tests pass: `npm run test:all`
5. Run type checking: `npm run type-check`
6. Submit a pull request

## Code Style

- Use TypeScript for all new code
- Follow existing patterns for Redux slices
- Use Zod for runtime validation
- Keep Contentful logic isolated in adapter
- Write accessible components (WCAG 2.2 AAA)

## Testing Requirements

- Unit tests for schema validation and SemVer logic
- E2E tests for critical user flows
- Accessibility tests must pass
- All tests must pass in CI

## Commit Messages

Use conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `test:` Tests
- `refactor:` Code refactoring
- `chore:` Maintenance

Example: `feat: add drag-and-drop section reordering`

