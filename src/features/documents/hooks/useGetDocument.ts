import { useQuery } from "@tanstack/react-query";
import { DocumentsService } from "../services/documents.service";

export const documentQueryKey = (id: string) => ["document", id] as const;

export function useGetDocument(id: string) {
  return useQuery({
    queryKey: documentQueryKey(id),
    queryFn: () => DocumentsService.getById(id),
    enabled: !!id,
  });
}
