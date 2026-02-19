"use client";

import { useGetVersions } from "../hooks/useGetVersions";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export interface VersionsTabProps {
  documentId: string;
}

export function VersionsTab({ documentId }: VersionsTabProps) {
  const { data, isLoading, error } = useGetVersions(documentId);

  if (isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (error) {
    return (
      <p className="text-destructive">Failed to load versions.</p>
    );
  }

  const versions = data?.data ?? [];

  if (versions.length === 0) {
    return (
      <p className="text-muted-foreground">No versions yet.</p>
    );
  }

  return (
    <div className="space-y-4">
      {versions.map((v) => (
        <Card key={v.id}>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium">{v.commitMessage}</p>
            <p className="text-xs text-muted-foreground">
              {v.author} · {new Date(v.createdAt).toLocaleString()}
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-40 overflow-y-auto rounded bg-muted/50 p-3 text-sm whitespace-pre-wrap">
              {v.content.slice(0, 500)}
              {v.content.length > 500 ? "…" : ""}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
