import { useQuery } from "@tanstack/react-query";
import { ChangeRequestsService } from "../services/change-requests.service";

export const changeRequestsQueryKey = (documentId?: string) =>
  documentId ? ["change-requests", documentId] : (["change-requests"] as const);

export function useGetChangeRequests(documentId?: string) {
  return useQuery({
    queryKey: changeRequestsQueryKey(documentId),
    queryFn: () => ChangeRequestsService.getList(documentId),
  });
}
