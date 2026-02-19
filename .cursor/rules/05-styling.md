# Styling Rules

## Tailwind CSS (MANDATORY)

### Using cn() Utility

```typescript
import { cn } from "@/lib/utils";

// ✅ Basic usage
<div className={cn("px-4 py-2 rounded-lg")}>

// ✅ Conditional classes
<div className={cn(
  "base-classes px-4 py-2",
  isActive && "bg-blue-500 text-white",
  isDisabled && "opacity-50 cursor-not-allowed"
)}>

// ✅ With prop className
<div className={cn(
  "default-classes",
  variant === "primary" && "bg-blue-500",
  variant === "secondary" && "bg-gray-500",
  className // Allow override
)}>

// ✅ Complex conditions
<Button
  className={cn(
    "px-4 py-2 rounded-md font-medium transition",
    variant === "default" && "bg-primary text-primary-foreground hover:bg-primary/90",
    variant === "destructive" && "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    variant === "outline" && "border border-input bg-background hover:bg-accent",
    variant === "ghost" && "hover:bg-accent hover:text-accent-foreground",
    size === "sm" && "h-9 px-3",
    size === "lg" && "h-11 px-8",
    disabled && "pointer-events-none opacity-50",
    className
  )}
>
```

### DON'T ❌

```typescript
// ❌ String concatenation
<div className={"base " + (isActive ? "active" : "")}>

// ❌ Template literals without cn()
<div className={`base ${isActive ? 'active' : ''}`}>

// ❌ Inline styles
<div style={{ padding: '16px', color: 'blue' }}>

// ❌ CSS modules
import styles from './Component.module.css';
<div className={styles.container}>
```

## Responsive Design (Mobile-First)

```typescript
// ✅ Mobile-first approach
<div className="
  px-4           // Base (mobile)
  md:px-6        // Tablet
  lg:px-8        // Desktop
  xl:px-12       // Large desktop
">

// ✅ Responsive grid
<div className="
  grid
  grid-cols-1      // Mobile: 1 column
  md:grid-cols-2   // Tablet: 2 columns
  lg:grid-cols-3   // Desktop: 3 columns
  gap-4            // Consistent gap
">

// ✅ Responsive flex
<div className="
  flex
  flex-col         // Mobile: stack vertically
  md:flex-row      // Tablet+: horizontal
  items-center
  gap-4
">

// ✅ Show/hide on different screens
<div className="
  hidden           // Hidden on mobile
  md:block         // Show on tablet+
">

<div className="
  block            // Show on mobile
  md:hidden        // Hide on tablet+
">
```

## Color Patterns

```typescript
// ✅ Use semantic colors from theme
<div className="
  bg-background
  text-foreground
  border-border
">

// ✅ Use variants
<div className="
  bg-primary text-primary-foreground
  bg-secondary text-secondary-foreground
  bg-destructive text-destructive-foreground
  bg-muted text-muted-foreground
">

// ✅ Opacity modifiers
<div className="
  bg-primary/90      // 90% opacity
  hover:bg-primary   // Full opacity on hover
">

// ❌ Arbitrary hex colors
<div className="bg-[#3b82f6]"> // Avoid unless necessary
```

## Spacing & Layout

```typescript
// ✅ Consistent spacing scale
<div className="
  p-4        // padding: 1rem (16px)
  px-6       // padding-x: 1.5rem (24px)
  py-2       // padding-y: 0.5rem (8px)
  m-4        // margin: 1rem
  gap-4      // gap: 1rem
  space-y-4  // vertical spacing between children
">

// ✅ Flexbox layout
<div className="
  flex
  items-center      // vertical center
  justify-between   // space between
  gap-4            // gap between items
">

// ✅ Grid layout
<div className="
  grid
  grid-cols-3
  gap-6
  place-items-center
">
```

## Typography

```typescript
// ✅ Text sizing
<h1 className="text-4xl font-bold">
<h2 className="text-3xl font-semibold">
<h3 className="text-2xl font-medium">
<p className="text-base leading-relaxed">
<span className="text-sm text-muted-foreground">

// ✅ Text utilities
<p className="
  text-center       // Center align
  text-lg          // Large text
  font-medium      // Medium weight
  leading-relaxed  // Line height
  tracking-tight   // Letter spacing
  truncate         // Single line with ellipsis
  line-clamp-2     // 2 lines with ellipsis
">
```

## Shadcn/ui Components

```typescript
// ✅ Use Shadcn/ui components
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ✅ Extend with className
<Button
  variant="default"
  size="lg"
  className="w-full" // Additional classes
>
  Submit
</Button>

// ✅ Compose components
<Dialog>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
    </DialogHeader>
    <div className="space-y-4">
      <Label>Name</Label>
      <Input placeholder="Enter name" />
    </div>
  </DialogContent>
</Dialog>
```

## Component Variants Pattern

```typescript
// ✅ Create reusable variants
interface ButtonProps {
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Button({ variant = "default", size = "md", className }: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-md font-medium transition-colors",
        // Base styles
        "focus-visible:outline-none focus-visible:ring-2",
        // Variants
        variant === "default" && "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "outline" && "border border-input hover:bg-accent",
        variant === "ghost" && "hover:bg-accent hover:text-accent-foreground",
        // Sizes
        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-10 px-4",
        size === "lg" && "h-11 px-8 text-lg",
        className
      )}
    />
  );
}
```

## Accessibility

```typescript
// ✅ Focus states
<button className="
  focus:outline-none
  focus:ring-2
  focus:ring-primary
  focus:ring-offset-2
">

// ✅ Dark mode support
<div className="
  bg-white dark:bg-gray-900
  text-gray-900 dark:text-gray-100
  border-gray-200 dark:border-gray-700
">
```

## Reference

See complete details in `AI_DEVELOPMENT_RULES.md` Section 3.3

