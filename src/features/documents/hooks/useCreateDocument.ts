import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DocumentsService } from "../services/documents.service";
import type { CreateDocumentPayload } from "../services/documents.service";
import { documentsQueryKey } from "./useGetDocuments";

export function useCreateDocument(
  onSuccess?: (id: string) => void,
  onError?: (message: string) => void
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDocumentPayload) =>
      DocumentsService.create(payload),

    onSuccess: (data) => {
      toast.success("Document created");
      queryClient.invalidateQueries({ queryKey: documentsQueryKey });
      onSuccess?.(data.data.id);
    },

    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to create document";
      toast.error(message);
      onError?.(message);
    },
  });
}
