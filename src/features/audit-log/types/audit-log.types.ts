/** AuditLog entity */
export interface AuditLogEntry {
  id: string;
  documentId: string;
  changeRequestId: string | null;
  action: string;
  actor: string;
  details: string;
  createdAt: string;
}

export interface GetAuditLogResponse {
  data: AuditLogEntry[];
}
