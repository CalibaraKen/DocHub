/** Document entity from API/DB */
export interface Document {
  id: string;
  title: string;
  description: string;
  roles: string;
  createdAt: string;
  updatedAt: string;
}

/** Create document request */
export interface CreateDocumentRequest {
  title: string;
  description: string;
  roles: string;
}

/** List documents response */
export interface GetDocumentsResponse {
  data: Document[];
}

/** Single document response */
export interface GetDocumentResponse {
  data: Document;
}

/** Document with latest version content (for display) */
export interface DocumentWithContent extends Document {
  latestContent?: string;
  latestVersionId?: string;
}
