import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChangeRequestsService } from "../services/change-requests.service";
import type { ChangeRequestStatus } from "../types/change-requests.types";
import { changeRequestQueryKey } from "./useGetChangeRequest";
import { changeRequestsQueryKey } from "./useGetChangeRequests";

export function useUpdateChangeRequestStatus(
  id: string,
  documentId?: string,
  onSuccess?: () => void
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: ChangeRequestStatus) =>
      ChangeRequestsService.updateStatus(id, { status }),

    onSuccess: (_, status) => {
      toast.success(`Status updated to ${status}`);
      queryClient.invalidateQueries({ queryKey: changeRequestQueryKey(id) });
      if (documentId) {
        queryClient.invalidateQueries({
          queryKey: changeRequestsQueryKey(documentId),
        });
      }
      queryClient.invalidateQueries({ queryKey: changeRequestsQueryKey() });
      onSuccess?.();
    },

    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to update status";
      toast.error(message);
    },
  });
}
