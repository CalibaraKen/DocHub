export interface GenerateDraftRequest {
  idea: string;
  roles: string[];
}

export interface GenerateDraftResponse {
  data: {
    title: string;
    description: string;
    content: string;
    roles: string;
  };
}

export const DEFAULT_ROLES = [
  "Product Manager",
  "Front-end Developer",
  "Back-end Developer",
  "HR",
  "Legal",
  "Design",
  "QA",
  "DevOps",
] as const;
