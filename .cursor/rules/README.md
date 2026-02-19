# Cursor Rules - Quick Index

## 📚 Rule Files Overview

This `.cursor/rules/` directory contains organized development rules for the Employee Management System. Each file focuses on a specific aspect of development.

### File Structure

| # | File | Focus | Priority |
|---|------|-------|----------|
| **00** | `start-here.md` | Critical instructions & overview | 🚨 **READ FIRST** |
| **01** | `architecture.md` | Feature-based structure, file organization | ⭐⭐⭐ High |
| **02** | `typescript.md` | TypeScript standards, imports, types | ⭐⭐⭐ High |
| **03** | `react-patterns.md` | Component patterns, hooks, rendering | ⭐⭐⭐ High |
| **04** | `api-services.md` | Service layer, React Query, API calls | ⭐⭐⭐ High |
| **05** | `styling.md` | Tailwind CSS, cn() utility, responsive design | ⭐⭐ Medium |
| **06** | `forms.md` | React Hook Form, Zod validation | ⭐⭐ Medium |

## 🎯 Quick Navigation

### I'm starting a task...
→ Read `00-start-here.md` first

### I'm creating a new feature...
→ `01-architecture.md` → `02-typescript.md` → `04-api-services.md`

### I'm building a component...
→ `03-react-patterns.md` → `05-styling.md`

### I'm creating a form...
→ `06-forms.md` → `03-react-patterns.md`

### I'm making API calls...
→ `04-api-services.md` → `02-typescript.md`

### I'm styling something...
→ `05-styling.md`

## 📖 Primary Documentation

These rule files are CONDENSED versions. For comprehensive details, see:

1. **AI_DEVELOPMENT_RULES.md** (root) - Complete 15-section guide ⭐⭐⭐
2. **docs/AI_QUICK_REFERENCE.md** - Code patterns and examples
3. **CONTRIBUTING.md** (root) - Contributing workflow
4. **docs/DOCUMENTATION_INDEX.md** - Complete navigation

## 🎓 Learning Order

### For New AI Assistants

**Day 1**: Foundation
1. Read `00-start-here.md`
2. Read `AI_DEVELOPMENT_RULES.md` (root)
3. Skim all `.cursor/rules/*.md` files

**Day 2**: Patterns
1. Study `01-architecture.md`
2. Study `02-typescript.md`
3. Study `03-react-patterns.md`

**Day 3**: Integration
1. Study `04-api-services.md`
2. Study `05-styling.md`
3. Study `06-forms.md`

**Day 4+**: Practice
1. Examine reference features:
   - `src/features/onboarding/`
   - `src/features/job-posting/`
   - `src/features/archive/`
2. Start making contributions

## 🚨 Golden Rules (Never Break)

From across all rule files:

1. **Architecture**: ALL features in `src/features/[feature-name]/`
2. **TypeScript**: NEVER use `any` type
3. **Imports**: ALWAYS use `@/` alias (no relative paths)
4. **Components**: `export function` (not `export const`)
5. **API**: React Query for ALL API calls
6. **Services**: Handle errors in hooks, not services
7. **Styling**: Use `cn()` for conditional classes
8. **Forms**: React Hook Form + Zod

## 📋 Quick Reference

### File Naming
- Components: `kebab-case.tsx`
- Hooks: `camelCase.ts` (with 'use' prefix)
- Services: `kebab-case.service.ts`
- Types: `kebab-case.types.ts`

### Import Order
1. React imports
2. External libraries
3. Internal components
4. Internal utils/hooks
5. Types (with `import type`)

### Component Structure
1. Hooks (at top)
2. Effects
3. Handlers
4. Render logic
5. Main render

## 🔗 Related Documentation

### In This Repo
- `/AI_DEVELOPMENT_RULES.md` - Comprehensive guide
- `/docs/AI_QUICK_REFERENCE.md` - Code patterns
- `/CONTRIBUTING.md` - Workflow
- `/docs/DOCUMENTATION_INDEX.md` - Full index
- `/docs/DOCUMENTATION_STRUCTURE.md` - Doc structure
- `/.cursorrules` - Cursor-specific rules

### External
- [React Docs](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Tailwind CSS](https://tailwindcss.com/)
- [Shadcn/ui](https://ui.shadcn.com/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod](https://zod.dev/)

## 🎯 Before Every Commit

Check these:
- [ ] Followed feature-based architecture?
- [ ] All types defined in `.types.ts`?
- [ ] No `any` types used?
- [ ] Used `@/` imports?
- [ ] Components use `export function`?
- [ ] React Query for API calls?
- [ ] Error handling in hooks?
- [ ] Loading/error states shown?
- [ ] Used `cn()` for classes?
- [ ] No console.log statements?
- [ ] Tests added/updated?
- [ ] Documentation updated?

## 💡 Pro Tips

1. **Start with types** - Define `.types.ts` first
2. **Build service next** - API layer before UI
3. **Create hooks** - Wrap services with React Query
4. **Then components** - UI comes last
5. **Test as you go** - Don't leave testing for later
6. **Reference existing** - Look at similar features

## 🆘 When Stuck

1. Check relevant rule file in `.cursor/rules/`
2. Read `AI_DEVELOPMENT_RULES.md` section
3. Look at reference features
4. Check `AI_QUICK_REFERENCE.md`
5. Use `DOCUMENTATION_INDEX.md` to find answers

## 📊 Statistics

- **Total Rule Files**: 7
- **Total Documentation Files**: 10+
- **Words of Guidelines**: 20,000+
- **Code Examples**: 100+
- **Reference Features**: 4

## ✨ Remember

> **Consistency over cleverness**  
> **Patterns over perfection**  
> **Documentation over assumptions**

---

**Last Updated**: November 2025  
**Maintained By**: Development Team

For questions or suggestions about these rules, create a documentation issue using `.github/ISSUE_TEMPLATE/documentation.md`.

