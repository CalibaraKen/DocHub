import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ReviewsService } from "../services/reviews.service";
import type { CreateReviewRequest } from "../types/reviews.types";
import { reviewsQueryKey } from "./useGetReviews";

export function useCreateReview(changeRequestId: string, onSuccess?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<CreateReviewRequest, "changeRequestId">) =>
      ReviewsService.create({ ...payload, changeRequestId }),

    onSuccess: () => {
      toast.success("Review submitted");
      queryClient.invalidateQueries({
        queryKey: reviewsQueryKey(changeRequestId),
      });
      onSuccess?.();
    },

    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to submit review";
      toast.error(message);
    },
  });
}
