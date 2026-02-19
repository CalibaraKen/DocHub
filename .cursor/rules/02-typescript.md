# TypeScript Rules

## Type Definitions (STRICT)

### Golden Rules

✅ **ALWAYS**:
- Define types in dedicated `.types.ts` files
- Use strict TypeScript mode
- Type all function parameters and returns
- Use `interface` for object shapes
- Use `type` for unions and intersections
- Export all types from barrel files

❌ **NEVER**:
- Use `any` type (use `unknown` or proper typing)
- Skip type definitions
- Use loose typing
- Leave types implicit where unclear

### Type File Structure

```typescript
// feature-name.types.ts

// Core entities
export interface Entity {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

// Request/Response types
export interface CreateRequest {
  name: string;
}

export interface CreateResponse {
  success: boolean;
  data: Entity;
  message: string;
}

// Component props
export interface ComponentProps {
  data: Entity[];
  onAction: (id: string) => void;
  className?: string;
}

// State types
export interface FeatureState {
  items: Entity[];
  selectedId: string | null;
  isLoading: boolean;
}
```

## Import Patterns

### Correct Imports

```typescript
// ✅ Use @ alias
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { User } from "@/types/user.types";

// ✅ Use 'import type' for types
import type { ComponentProps } from "../types/feature.types";

// ✅ Group imports properly
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import type { User } from "@/types/user.types";
```

### Incorrect Imports

```typescript
// ❌ Relative paths
import { Button } from "../../../../components/ui/button";

// ❌ Missing 'type' keyword
import { ComponentProps } from "../types/feature.types";

// ❌ Default imports for types
import User from "@/types/user.types";
```

## Type Safety Best Practices

### Function Typing

```typescript
// ✅ Explicit return types
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString();
}

// ✅ Typed parameters
export const useGetUser = (userId: string) => {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: () => UserService.getUser(userId),
  });
};

// ❌ No return type
export function formatDate(date: string) {
  return new Date(date).toLocaleDateString();
}
```

### Component Prop Typing

```typescript
// ✅ Proper interface
interface UserCardProps {
  user: User;
  onEdit: (id: string) => void;
  className?: string;
}

export function UserCard({ user, onEdit, className }: UserCardProps) {
  // Implementation
}

// ❌ Inline types
export function UserCard({ user, onEdit }: { user: any; onEdit: Function }) {
  // Bad practice
}
```

### Union Types

```typescript
// ✅ Use type for unions
export type Status = "pending" | "approved" | "rejected";
export type Theme = "light" | "dark" | "system";

// ✅ Discriminated unions
export type Response =
  | { success: true; data: User }
  | { success: false; error: string };
```

## Import Order (Standard)

```typescript
// 1. React imports
import { useState, useEffect } from "react";

// 2. External libraries
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

// 3. Internal components
import { Button } from "@/components/ui/button";

// 4. Internal utils/hooks
import { cn } from "@/lib/utils";

// 5. Types (always with 'import type')
import type { User } from "@/types/user.types";
import type { ComponentProps } from "../types/feature.types";
```

## Reference

See complete details in `AI_DEVELOPMENT_RULES.md` Section 2

