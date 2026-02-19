import { useQuery } from "@tanstack/react-query";
import { ReviewsService } from "../services/reviews.service";

export const reviewsQueryKey = (changeRequestId: string) =>
  ["reviews", changeRequestId] as const;

export function useGetReviews(changeRequestId: string) {
  return useQuery({
    queryKey: reviewsQueryKey(changeRequestId),
    queryFn: () => ReviewsService.getList(changeRequestId),
    enabled: !!changeRequestId,
  });
}
