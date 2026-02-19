import API from "@/utils/axios";
import type {
  Review,
  CreateReviewRequest,
  GetReviewsResponse,
} from "../types/reviews.types";

const ReviewsService = {
  getList: async (changeRequestId: string): Promise<GetReviewsResponse> => {
    const res = await API.get<GetReviewsResponse>(
      `/api/change-requests/${changeRequestId}/reviews`
    );
    return res.data;
  },

  create: async (
    payload: CreateReviewRequest
  ): Promise<{ data: Review }> => {
    const res = await API.post<{ data: Review }>(
      `/api/change-requests/${payload.changeRequestId}/reviews`,
      {
        reviewer: payload.reviewer,
        action: payload.action,
        comment: payload.comment,
      }
    );
    return res.data;
  },
};

export default ReviewsService;
export { ReviewsService };
