import API from "@/utils/axios";
import type {
  Document,
  CreateDocumentRequest,
  GetDocumentsResponse,
  GetDocumentResponse,
  DocumentWithContent,
} from "../types/documents.types";

export interface CreateDocumentPayload extends CreateDocumentRequest {
  initialContent?: string;
  author?: string;
  commitMessage?: string;
}

const DocumentsService = {
  getList: async (): Promise<GetDocumentsResponse> => {
    const res = await API.get<GetDocumentsResponse>("/api/documents");
    return res.data;
  },

  getById: async (id: string): Promise<{ data: DocumentWithContent }> => {
    const res = await API.get<{ data: DocumentWithContent }>(`/api/documents/${id}`);
    return res.data;
  },

  create: async (
    payload: CreateDocumentPayload
  ): Promise<GetDocumentResponse> => {
    const res = await API.post<GetDocumentResponse>("/api/documents", {
      title: payload.title,
      description: payload.description,
      roles: payload.roles,
      initialContent: payload.initialContent,
      author: payload.author,
      commitMessage: payload.commitMessage,
    });
    return res.data;
  },
};

export default DocumentsService;
export { DocumentsService };
