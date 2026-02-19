# Architecture Rules

## Feature-Based Structure (MANDATORY)

### Correct Structure
```
src/features/[feature-name]/
├── components/          # Feature UI components
│   ├── component-one.tsx
│   ├── component-two.tsx
│   └── index.ts        # Barrel exports
├── hooks/              # Custom React hooks
│   └── useFeatureName.ts
├── services/           # API service layer
│   └── feature-name.service.ts
├── types/              # TypeScript definitions
│   └── feature-name.types.ts
├── index.ts            # Feature barrel exports
└── README.md           # Documentation (complex features)
```

### Folder Rules

✅ **DO**:
- Put ALL feature code in `src/features/[feature-name]/`
- Co-locate related files (components, hooks, services, types)
- Create proper subdirectories
- Export through barrel files (`index.ts`)

❌ **DON'T**:
- Put feature code in `src/components/` (shared components only)
- Mix feature concerns
- Use flat structure
- Skip folder organization

### File Locations

| Type | Location | Example |
|------|----------|---------|
| Feature components | `src/features/[feature]/components/` | `user-profile.tsx` |
| Feature hooks | `src/features/[feature]/hooks/` | `useUserProfile.ts` |
| Feature services | `src/features/[feature]/services/` | `user-profile.service.ts` |
| Feature types | `src/features/[feature]/types/` | `user-profile.types.ts` |
| Shared components | `src/components/` | `data-table.tsx` |
| UI primitives | `src/components/ui/` | `button.tsx` |
| Global services | `src/services/` | `auth.service.ts` |
| Global types | `src/types/` | `global.types.ts` |
| Pages | `src/pages/` | `dashboard.tsx` |
| Routes | `src/routes/` | `index.tsx` |

## File Naming Conventions

- **Components**: `kebab-case.tsx` → `user-profile.tsx`
- **Hooks**: `camelCase.ts` → `useUserProfile.ts` (with 'use' prefix)
- **Services**: `kebab-case.service.ts` → `user-profile.service.ts`
- **Types**: `kebab-case.types.ts` → `user-profile.types.ts`
- **Utils**: `kebab-case.ts` → `format-date.ts`

## Barrel Exports

Always create `index.ts` files for clean imports:

```typescript
// src/features/user-profile/components/index.ts
export { UserProfile } from "./user-profile";
export { UserAvatar } from "./user-avatar";
export { UserSettings } from "./user-settings";

// src/features/user-profile/index.ts
export * from "./components";
export * from "./hooks";
export * from "./types";
```

## Reference

See complete details in `AI_DEVELOPMENT_RULES.md` Section 1

