import API from "@/utils/axios";
import type {
  GenerateDraftRequest,
  GenerateDraftResponse,
} from "../types/idea-capture.types";

const IdeaCaptureService = {
  generateDraft: async (
    payload: GenerateDraftRequest
  ): Promise<GenerateDraftResponse> => {
    const res = await API.post<GenerateDraftResponse>(
      "/api/generate-draft",
      payload
    );
    return res.data;
  },
};

export default IdeaCaptureService;
export { IdeaCaptureService };
