import { useQuery } from "@tanstack/react-query";
import API from "@/utils/axios";
import type { Version } from "../types/versions.types";

export const versionsQueryKey = (documentId: string) =>
  ["versions", documentId] as const;

export function useGetVersions(documentId: string) {
  return useQuery({
    queryKey: versionsQueryKey(documentId),
    queryFn: async () => {
      const res = await API.get<{ data: Version[] }>(
        `/api/documents/${documentId}/versions`
      );
      return res.data;
    },
    enabled: !!documentId,
  });
}
