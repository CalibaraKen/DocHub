import { useQuery } from "@tanstack/react-query";
import API from "@/utils/axios";
import type { AuditLogEntry } from "../types/audit-log.types";

export const auditLogQueryKey = (documentId: string) =>
  ["audit-log", documentId] as const;

export function useGetAuditLog(documentId: string) {
  return useQuery({
    queryKey: auditLogQueryKey(documentId),
    queryFn: async () => {
      const res = await API.get<{ data: AuditLogEntry[] }>(
        `/api/documents/${documentId}/audit-log`
      );
      return res.data;
    },
    enabled: !!documentId,
  });
}
