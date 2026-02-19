# React Component Patterns

## Component Structure (Standard)

```typescript
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "../types/feature.types";

export function ComponentName({ prop1, prop2, className }: ComponentProps) {
  // 1. Hooks (at the top)
  const [state, setState] = useState<string>("");
  const { data, isLoading } = useGetData();
  
  // 2. Effects
  useEffect(() => {
    // Side effects
  }, [dependencies]);
  
  // 3. Handlers
  const handleClick = () => {
    // Handle action
  };
  
  const handleSubmit = async () => {
    // Handle async action
  };
  
  // 4. Render logic
  if (isLoading) {
    return <Skeleton />;
  }
  
  // 5. Main render
  return (
    <div className={cn("base-classes", className)}>
      <Button onClick={handleClick}>Action</Button>
    </div>
  );
}
```

## Component Rules

### DO ✅

```typescript
// ✅ Use export function
export function UserProfile({ user }: UserProfileProps) {
  return <div>{user.name}</div>;
}

// ✅ Destructure props
export function Card({ title, children, className }: CardProps) {
  return <div className={cn("card", className)}>{children}</div>;
}

// ✅ Use cn() for conditional classes
<div className={cn(
  "base-classes",
  isActive && "active-classes",
  className
)}>

// ✅ Show loading states
{isLoading ? <Skeleton /> : <Content data={data} />}

// ✅ Show error states
{error && <ErrorMessage error={error} />}

// ✅ Show empty states
{items.length === 0 && <EmptyState />}
```

### DON'T ❌

```typescript
// ❌ export const for components
export const UserProfile = ({ user }: UserProfileProps) => {
  return <div>{user.name}</div>;
};

// ❌ Props without destructuring
export function Card(props: CardProps) {
  return <div>{props.title}</div>;
}

// ❌ Inline styles
<div style={{ padding: '16px', color: 'blue' }}>

// ❌ String concatenation for classes
<div className={"base " + (isActive ? "active" : "")}>

// ❌ No loading states
{data && <Content data={data} />}
```

## Hook Usage Patterns

### State Management

```typescript
// ✅ Typed useState
const [count, setCount] = useState<number>(0);
const [user, setUser] = useState<User | null>(null);

// ✅ React Query for API data
const { data, isLoading, error } = useQuery({
  queryKey: ['users'],
  queryFn: UserService.getUsers,
});

// ✅ Custom hooks for complex logic
const { users, createUser, deleteUser } = useUsers();
```

### Effect Patterns

```typescript
// ✅ Proper dependencies
useEffect(() => {
  fetchData();
}, [dependency1, dependency2]);

// ✅ Cleanup functions
useEffect(() => {
  const subscription = subscribe();
  return () => subscription.unsubscribe();
}, []);

// ❌ Missing dependencies
useEffect(() => {
  fetchData(userId); // userId not in deps
}, []);
```

## Conditional Rendering

```typescript
// ✅ Loading states
{isLoading && <Skeleton />}
{!isLoading && data && <Content data={data} />}

// ✅ Error states
{error && (
  <Alert variant="destructive">
    <AlertDescription>{error.message}</AlertDescription>
  </Alert>
)}

// ✅ Empty states
{items.length === 0 ? (
  <EmptyState message="No items found" />
) : (
  <ItemList items={items} />
)}

// ✅ Multiple conditions
{isLoading ? (
  <Skeleton />
) : error ? (
  <ErrorMessage error={error} />
) : items.length === 0 ? (
  <EmptyState />
) : (
  <ItemList items={items} />
)}
```

## Component Composition

```typescript
// ✅ Compound components
export function Card({ children, className }: CardProps) {
  return <div className={cn("card", className)}>{children}</div>;
}

Card.Header = function CardHeader({ children }: CardHeaderProps) {
  return <div className="card-header">{children}</div>;
};

Card.Body = function CardBody({ children }: CardBodyProps) {
  return <div className="card-body">{children}</div>;
};

// Usage
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
</Card>
```

## Performance Optimization

```typescript
// ✅ Memoization for expensive computations
const sortedItems = useMemo(
  () => items.sort((a, b) => a.name.localeCompare(b.name)),
  [items]
);

// ✅ Callback memoization
const handleClick = useCallback(() => {
  doSomething(value);
}, [value]);

// ✅ Component memoization
export const ExpensiveComponent = React.memo(({ data }: Props) => {
  // Complex rendering
});
```

## Reference

See complete details in `AI_DEVELOPMENT_RULES.md` Section 3

