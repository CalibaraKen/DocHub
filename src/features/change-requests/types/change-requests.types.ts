/** Change request status */
export type ChangeRequestStatus =
  | "draft"
  | "open"
  | "in_review"
  | "approved"
  | "rejected"
  | "merged";

/** ChangeRequest entity */
export interface ChangeRequest {
  id: string;
  documentId: string;
  title: string;
  description: string;
  proposedContent: string;
  author: string;
  status: ChangeRequestStatus;
  createdAt: string;
  updatedAt: string;
  baseVersionId: string;
}

export interface CreateChangeRequestRequest {
  documentId: string;
  title: string;
  description: string;
  proposedContent: string;
  author: string;
  baseVersionId: string;
}

export interface UpdateChangeRequestStatusRequest {
  status: ChangeRequestStatus;
}

export interface GetChangeRequestsResponse {
  data: ChangeRequest[];
}

export interface GetChangeRequestResponse {
  data: ChangeRequest;
}
