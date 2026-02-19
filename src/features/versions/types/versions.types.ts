/** Version entity */
export interface Version {
  id: string;
  documentId: string;
  content: string;
  author: string;
  commitMessage: string;
  createdAt: string;
}

export interface CreateVersionRequest {
  documentId: string;
  content: string;
  author: string;
  commitMessage: string;
}

export interface GetVersionsResponse {
  data: Version[];
}
