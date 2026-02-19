import { useQuery } from "@tanstack/react-query";
import { DocumentsService } from "../services/documents.service";

export const documentsQueryKey = ["documents"] as const;

export function useGetDocuments() {
  return useQuery({
    queryKey: documentsQueryKey,
    queryFn: () => DocumentsService.getList(),
  });
}
