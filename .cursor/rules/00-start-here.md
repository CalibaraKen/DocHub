# 🚨 START HERE - Critical Instructions

## BEFORE ANY CODE CHANGES

You MUST read these documents in order:

1. **AI_DEVELOPMENT_RULES.md** (root) - PRIMARY REFERENCE ⭐⭐⭐
   - 8,000+ words of comprehensive guidelines
   - 15 sections covering everything
   - MANDATORY reading before any code changes

2. **docs/AI_QUICK_REFERENCE.md** - Quick patterns reference
   - Code snippets and templates
   - Common patterns
   - Daily reference

3. **CONTRIBUTING.md** (root) - Workflow and guidelines
   - Development process
   - Code review checklist
   - Testing requirements

## Quick Rules Summary

### Architecture
- ALL features in `src/features/[feature-name]/`
- Co-locate: components, hooks, services, types
- Follow feature-based structure

### TypeScript
- Define ALL types in `.types.ts` files
- NEVER use `any` type
- Use strict TypeScript

### Imports
- ALWAYS use `@/` path alias
- NEVER use relative paths (../)

### React
- `export function` for components
- React Query for ALL API calls
- Redux ONLY for global state

### Styling
- Use Tailwind CSS
- Use `cn()` for conditional classes
- No inline styles

## Reference Features

Study these for patterns:
- `src/features/onboarding/`
- `src/features/job-posting/`
- `src/features/archive/`
- `src/features/room-builder/`

## When In Doubt

1. Check AI_DEVELOPMENT_RULES.md
2. Look at similar existing features
3. Follow existing patterns exactly
4. Ask for clarification

**Remember**: Consistency > Cleverness

