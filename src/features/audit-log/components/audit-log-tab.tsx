"use client";

import { useGetAuditLog } from "../hooks/useGetAuditLog";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export interface AuditLogTabProps {
  documentId: string;
}

export function AuditLogTab({ documentId }: AuditLogTabProps) {
  const { data, isLoading, error } = useGetAuditLog(documentId);

  if (isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (error) {
    return <p className="text-destructive">Failed to load audit log.</p>;
  }

  const entries = data?.data ?? [];

  if (entries.length === 0) {
    return <p className="text-muted-foreground">No audit entries yet.</p>;
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <Card key={entry.id}>
          <CardContent className="py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
            <span className="font-medium text-sm">{entry.action}</span>
            <span className="text-muted-foreground text-sm">{entry.actor}</span>
            <span className="text-muted-foreground text-xs">
              {new Date(entry.createdAt).toLocaleString()}
            </span>
            {entry.details && (
              <span className="text-xs truncate flex-1" title={entry.details}>
                {entry.details}
              </span>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
