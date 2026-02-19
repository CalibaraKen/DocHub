import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const DEFAULT_ROLES = [
  "Legal",
  "Marketing",
  "Engineering",
  "Product",
  "Sales",
  "Customer Support",
];

type AddRoleResult =
  | { ok: true }
  | { ok: false; message: string };

interface RolesState {
  roles: string[];
  addRole: (role: string) => AddRoleResult;
  removeRole: (role: string) => AddRoleResult;
  resetRoles: () => void;
}

function normalizeRole(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}

export const useRolesStore = create<RolesState>()(
  persist(
    (set, get) => ({
      roles: DEFAULT_ROLES,
      addRole: (role) => {
        const normalized = normalizeRole(role);
        if (!normalized) {
          return { ok: false, message: "Role name cannot be empty" };
        }

        if (normalized.length > 60) {
          return { ok: false, message: "Role name is too long" };
        }

        const exists = get().roles.some(
          (r) => r.toLowerCase() === normalized.toLowerCase()
        );
        if (exists) {
          return { ok: false, message: "Role already exists" };
        }

        set((state) => ({ roles: [...state.roles, normalized] }));
        return { ok: true };
      },
      removeRole: (role) => {
        const normalized = normalizeRole(role);
        const current = get().roles;
        if (current.length <= 1) {
          return { ok: false, message: "At least one role is required" };
        }

        set({
          roles: current.filter(
            (r) => r.toLowerCase() !== normalized.toLowerCase()
          ),
        });
        return { ok: true };
      },
      resetRoles: () => set({ roles: DEFAULT_ROLES }),
    }),
    {
      name: "docshub-roles",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ roles: state.roles }),
    }
  )
);
