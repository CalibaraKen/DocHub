import API from "@/utils/axios";
import type {
  ChangeRequest,
  CreateChangeRequestRequest,
  UpdateChangeRequestStatusRequest,
  GetChangeRequestsResponse,
  GetChangeRequestResponse,
} from "../types/change-requests.types";

const ChangeRequestsService = {
  getList: async (documentId?: string): Promise<GetChangeRequestsResponse> => {
    const url = documentId
      ? `/api/change-requests?documentId=${encodeURIComponent(documentId)}`
      : "/api/change-requests";
    const res = await API.get<GetChangeRequestsResponse>(url);
    return res.data;
  },

  getById: async (id: string): Promise<GetChangeRequestResponse> => {
    const res = await API.get<GetChangeRequestResponse>(
      `/api/change-requests/${id}`
    );
    return res.data;
  },

  create: async (
    payload: CreateChangeRequestRequest
  ): Promise<GetChangeRequestResponse> => {
    const res = await API.post<GetChangeRequestResponse>(
      "/api/change-requests",
      payload
    );
    return res.data;
  },

  updateStatus: async (
    id: string,
    payload: UpdateChangeRequestStatusRequest
  ): Promise<GetChangeRequestResponse> => {
    const res = await API.patch<GetChangeRequestResponse>(
      `/api/change-requests/${id}`,
      payload
    );
    return res.data;
  },
};

export default ChangeRequestsService;
export { ChangeRequestsService };
