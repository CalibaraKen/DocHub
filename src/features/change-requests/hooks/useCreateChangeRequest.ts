import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChangeRequestsService } from "../services/change-requests.service";
import type { CreateChangeRequestRequest } from "../types/change-requests.types";
import { changeRequestsQueryKey } from "./useGetChangeRequests";

export function useCreateChangeRequest(
  documentId: string,
  onSuccess?: (id: string) => void,
  onError?: (message: string) => void
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<CreateChangeRequestRequest, "documentId">) =>
      ChangeRequestsService.create({ ...payload, documentId }),

    onSuccess: (data) => {
      toast.success("Change request created");
      queryClient.invalidateQueries({
        queryKey: changeRequestsQueryKey(documentId),
      });
      queryClient.invalidateQueries({ queryKey: changeRequestsQueryKey() });
      onSuccess?.(data.data.id);
    },

    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to create change request";
      toast.error(message);
      onError?.(message);
    },
  });
}
