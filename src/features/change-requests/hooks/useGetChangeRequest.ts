import { useQuery } from "@tanstack/react-query";
import { ChangeRequestsService } from "../services/change-requests.service";

export const changeRequestQueryKey = (id: string) =>
  ["change-request", id] as const;

export function useGetChangeRequest(id: string) {
  return useQuery({
    queryKey: changeRequestQueryKey(id),
    queryFn: () => ChangeRequestsService.getById(id),
    enabled: !!id,
  });
}
