import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { IdeaCaptureService } from "../services/idea-capture.service";
import type { GenerateDraftRequest } from "../types/idea-capture.types";

export function useGenerateDraft(
  onSuccess?: (data: { title: string; description: string; content: string; roles: string }) => void,
  onError?: (message: string) => void
) {
  return useMutation({
    mutationFn: (payload: GenerateDraftRequest) =>
      IdeaCaptureService.generateDraft(payload),

    onSuccess: (data) => {
      toast.success("Draft generated");
      onSuccess?.(data.data);
    },

    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to generate draft";
      toast.error(message);
      onError?.(message);
    },
  });
}
