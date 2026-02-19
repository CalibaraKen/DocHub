/** Review action */
export type ReviewAction = "approve" | "reject" | "comment";

/** Review entity */
export interface Review {
  id: string;
  changeRequestId: string;
  reviewer: string;
  action: ReviewAction;
  comment: string | null;
  createdAt: string;
}

export interface CreateReviewRequest {
  changeRequestId: string;
  reviewer: string;
  action: ReviewAction;
  comment?: string;
}

export interface GetReviewsResponse {
  data: Review[];
}
