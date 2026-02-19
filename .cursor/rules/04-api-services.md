# API & Services Patterns

## Service Layer (MANDATORY Pattern)

### Service Structure

```typescript
// src/features/[feature]/services/feature-name.service.ts
import API from "@/utils/axios";
import type {
  GetItemsResponse,
  GetItemsParams,
  CreateItemRequest,
  CreateItemResponse,
  UpdateItemRequest,
  UpdateItemResponse,
} from "../types/feature-name.types";

export const FeatureService = {
  // GET request
  getItems: async (params: GetItemsParams): Promise<GetItemsResponse> => {
    const res = await API.get("/endpoint", { params });
    return res.data;
  },
  
  // GET by ID
  getItem: async (id: string): Promise<GetItemsResponse> => {
    const res = await API.get(`/endpoint/${id}`);
    return res.data;
  },
  
  // POST request
  createItem: async (data: CreateItemRequest): Promise<CreateItemResponse> => {
    const res = await API.post("/endpoint", data);
    return res.data;
  },
  
  // PUT/PATCH request
  updateItem: async (
    id: string,
    data: UpdateItemRequest
  ): Promise<UpdateItemResponse> => {
    const res = await API.put(`/endpoint/${id}`, data);
    return res.data;
  },
  
  // DELETE request
  deleteItem: async (id: string): Promise<void> => {
    await API.delete(`/endpoint/${id}`);
  },
};

export default FeatureService;
```

### Service Rules

✅ **DO**:
- Create service objects with methods
- Use centralized `API` from `@/utils/axios`
- Type ALL requests and responses
- Return `res.data` from service methods
- Export as both named and default

❌ **DON'T**:
- Make direct axios calls in components
- Handle errors in services (handle in hooks)
- Use inconsistent patterns
- Skip type definitions

## React Query Hooks (MANDATORY)

### Query Hook Pattern

```typescript
// src/features/[feature]/hooks/useGetItems.ts
import { useQuery } from "@tanstack/react-query";
import { FeatureService } from "../services/feature-name.service";
import type { GetItemsParams } from "../types/feature-name.types";

export const useGetItems = (params?: GetItemsParams) => {
  return useQuery({
    queryKey: ['items', params],
    queryFn: () => FeatureService.getItems(params),
  });
};

// With options
export const useGetItem = (id: string) => {
  return useQuery({
    queryKey: ['item', id],
    queryFn: () => FeatureService.getItem(id),
    enabled: !!id, // Only run if id exists
  });
};
```

### Mutation Hook Pattern

```typescript
// src/features/[feature]/hooks/useCreateItem.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FeatureService } from "../services/feature-name.service";

export const useCreateItem = (
  onSuccessCallback?: () => void,
  onErrorCallback?: (message: string) => void
) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: FeatureService.createItem,
    
    onSuccess: (response) => {
      // Show success message
      toast.success("Item created successfully");
      
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['items'] });
      
      // Call callback if provided
      onSuccessCallback?.();
      
      console.log("Item created:", response);
    },
    
    onError: (error: any) => {
      // Extract error message
      const message =
        error?.response?.data?.message ||
        "Failed to create item. Please try again.";
      
      // Show error toast
      toast.error(message);
      
      // Call error callback if provided
      onErrorCallback?.(message);
      
      console.error("Create error:", error);
    },
  });
};

// Usage in component
export function CreateItemForm() {
  const { mutate: createItem, isPending } = useCreateItem(
    () => {
      // Success: close modal, reset form, etc.
      onClose();
    },
    (message) => {
      // Error: show in form, log, etc.
      console.error(message);
    }
  );
  
  const handleSubmit = (data: FormData) => {
    createItem(data);
  };
}
```

## Cache Invalidation Patterns

```typescript
// ✅ Invalidate related queries after mutation
export const useUpdateItem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: FeatureService.updateItem,
    onSuccess: (response, variables) => {
      // Invalidate list
      queryClient.invalidateQueries({ queryKey: ['items'] });
      
      // Invalidate specific item
      queryClient.invalidateQueries({ queryKey: ['item', variables.id] });
      
      // Or update cache directly
      queryClient.setQueryData(['item', variables.id], response.data);
    },
  });
};

// ✅ Multiple related queries
export const useDeleteItem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: FeatureService.deleteItem,
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['item', deletedId] });
      queryClient.invalidateQueries({ queryKey: ['related-items'] });
    },
  });
};
```

## Error Handling (In Hooks Only)

```typescript
// ✅ Handle errors in hooks, not services
export const useCreateItem = () => {
  return useMutation({
    mutationFn: FeatureService.createItem,
    onError: (error: any) => {
      // Extract message
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "An error occurred";
      
      // Show user-friendly message
      toast.error(message);
      
      // Log for debugging
      console.error("API Error:", error);
      
      // Handle specific status codes
      if (error?.response?.status === 401) {
        // Handle unauthorized
      }
    },
  });
};

// ❌ DON'T handle errors in services
export const FeatureService = {
  createItem: async (data) => {
    try {
      const res = await API.post("/endpoint", data);
      return res.data;
    } catch (error) {
      // DON'T do this - handle in hooks
      toast.error("Error");
    }
  },
};
```

## Loading States

```typescript
// ✅ Show loading states in components
export function ItemList() {
  const { data, isLoading, error } = useGetItems();
  
  if (isLoading) {
    return <Skeleton />;
  }
  
  if (error) {
    return <ErrorMessage error={error} />;
  }
  
  return <div>{/* Render data */}</div>;
}

// ✅ Disable actions during mutations
export function CreateItemButton() {
  const { mutate, isPending } = useCreateItem();
  
  return (
    <Button
      onClick={() => mutate(data)}
      disabled={isPending}
    >
      {isPending ? "Creating..." : "Create Item"}
    </Button>
  );
}
```

## Query Keys (Consistent)

```typescript
// ✅ Use consistent query keys
const queryKeys = {
  items: ['items'] as const,
  item: (id: string) => ['item', id] as const,
  itemsByCategory: (category: string) => ['items', 'category', category] as const,
};

// Usage
useQuery({
  queryKey: queryKeys.items,
  queryFn: FeatureService.getItems,
});

useQuery({
  queryKey: queryKeys.item(itemId),
  queryFn: () => FeatureService.getItem(itemId),
});
```

## Reference

See complete details in `AI_DEVELOPMENT_RULES.md` Section 5

