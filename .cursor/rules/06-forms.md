# Forms & Validation

## React Hook Form + Zod (MANDATORY Pattern)

### Complete Form Pattern

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

// 1. Define Zod schema
const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.number().min(18, "Must be 18 or older").optional(),
});

// 2. Infer TypeScript type from schema
type FormData = z.infer<typeof formSchema>;

// 3. Component
export function MyForm() {
  // 4. Initialize form
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
    },
  });

  // 5. Submit handler
  const onSubmit = async (data: FormData) => {
    try {
      // Call API
      await createUser(data);
      toast.success("User created successfully");
      form.reset();
    } catch (error) {
      toast.error("Failed to create user");
    }
  };

  // 6. Render form
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="email@example.com" {...field} />
              </FormControl>
              <FormDescription>
                We'll never share your email.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Submitting..." : "Submit"}
        </Button>
      </form>
    </Form>
  );
}
```

## Validation Patterns

### Common Zod Validators

```typescript
// String validations
z.string()
  .min(3, "Minimum 3 characters")
  .max(100, "Maximum 100 characters")
  .email("Invalid email")
  .url("Invalid URL")
  .regex(/^[A-Z]/, "Must start with capital letter")
  .trim()
  .toLowerCase()
  .optional()

// Number validations
z.number()
  .min(0, "Must be positive")
  .max(100, "Maximum 100")
  .int("Must be integer")
  .positive("Must be positive")
  .nonnegative("Cannot be negative")

// Date validations
z.date()
  .min(new Date("2000-01-01"), "Date too early")
  .max(new Date(), "Cannot be future date")

// Array validations
z.array(z.string())
  .min(1, "At least one item required")
  .max(10, "Maximum 10 items")
  .nonempty("Array cannot be empty")

// Object validations
z.object({
  name: z.string(),
  age: z.number(),
})

// Union types
z.union([z.string(), z.number()])
z.enum(["admin", "user", "guest"])

// Custom refinements
z.string().refine((val) => val !== "admin", {
  message: "Username cannot be 'admin'",
})

// Password confirmation
z.object({
  password: z.string().min(6),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})
```

### Complex Schema Example

```typescript
const jobPostingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  
  department: z.string().optional(),
  
  location: z.string().min(1, "Location is required"),
  
  workplaceType: z.enum(["onsite", "remote", "hybrid"]),
  
  employmentType: z.enum([
    "full_time",
    "part_time",
    "contract",
    "temporary",
    "internship",
  ]),
  
  seniorityLevel: z.enum([
    "entry_level",
    "junior",
    "mid_level",
    "senior",
    "manager",
    "director",
    "executive",
  ]).optional(),
  
  description: z.string().min(50, "Description must be at least 50 characters"),
  
  qualifications: z.string().optional(),
  
  salaryRange: z.string().optional(),
  
  applicationDeadline: z.string().optional(),
  
  screeningQuestions: z.array(z.string()).optional(),
  
  publicationStatus: z.enum(["save_as_draft", "publish_immediately"]),
});

type JobPostingFormData = z.infer<typeof jobPostingSchema>;
```

## Form with React Query Mutation

```typescript
import { useCreateItem } from "../hooks/useCreateItem";

export function CreateItemForm({ onSuccess }: { onSuccess?: () => void }) {
  const { mutate: createItem, isPending } = useCreateItem(onSuccess);
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  const onSubmit = (data: FormData) => {
    createItem(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Form fields */}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating..." : "Create"}
        </Button>
      </form>
    </Form>
  );
}
```

## Select Field Pattern

```typescript
<FormField
  control={form.control}
  name="employmentType"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Employment Type</FormLabel>
      <Select onValueChange={field.onChange} defaultValue={field.value}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="full_time">Full Time</SelectItem>
          <SelectItem value="part_time">Part Time</SelectItem>
          <SelectItem value="contract">Contract</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )}
/>
```

## Textarea Field Pattern

```typescript
<FormField
  control={form.control}
  name="description"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Description</FormLabel>
      <FormControl>
        <Textarea
          placeholder="Enter description..."
          className="min-h-[120px]"
          {...field}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

## Checkbox Field Pattern

```typescript
<FormField
  control={form.control}
  name="acceptTerms"
  render={({ field }) => (
    <FormItem className="flex items-center space-x-2">
      <FormControl>
        <Checkbox
          checked={field.value}
          onCheckedChange={field.onChange}
        />
      </FormControl>
      <FormLabel className="!mt-0">
        I accept the terms and conditions
      </FormLabel>
      <FormMessage />
    </FormItem>
  )}
/>
```

## File Upload Pattern

```typescript
const fileSchema = z.object({
  file: z.instanceof(File).refine((file) => file.size <= 5000000, {
    message: "File size must be less than 5MB",
  }),
});

<FormField
  control={form.control}
  name="file"
  render={({ field: { value, onChange, ...field } }) => (
    <FormItem>
      <FormLabel>Upload File</FormLabel>
      <FormControl>
        <Input
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onChange(file);
          }}
          {...field}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

## Form Actions

```typescript
// Reset form
form.reset();

// Reset with values
form.reset({ email: "new@example.com" });

// Set individual field
form.setValue("email", "new@example.com");

// Get field value
const email = form.getValues("email");

// Get all values
const allValues = form.getValues();

// Trigger validation
form.trigger("email");
form.trigger(); // All fields

// Check form state
form.formState.isSubmitting
form.formState.isValid
form.formState.errors
form.formState.isDirty
form.formState.dirtyFields
```

## Error Handling

```typescript
// Set manual error
form.setError("email", {
  type: "manual",
  message: "This email is already taken",
});

// Clear errors
form.clearErrors("email");
form.clearErrors(); // All errors

// Display errors
{form.formState.errors.email && (
  <p className="text-sm text-destructive">
    {form.formState.errors.email.message}
  </p>
)}
```

## Reference

See complete details in `AI_DEVELOPMENT_RULES.md` Section 7

