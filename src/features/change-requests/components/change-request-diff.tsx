"use client";

import { useGetVersions } from "@/features/versions/hooks/useGetVersions";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ChangeRequest } from "../types/change-requests.types";

export interface ChangeRequestDiffProps {
  changeRequest: ChangeRequest;
}

export function ChangeRequestDiff({ changeRequest }: ChangeRequestDiffProps) {
  const { data: versionsData } = useGetVersions(changeRequest.documentId);
  const versions = versionsData?.data ?? [];
  const baseVersion = versions.find((v) => v.id === changeRequest.baseVersionId);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="py-3">
          <p className="text-sm font-medium text-muted-foreground">
            Base version
            {baseVersion && (
              <span className="ml-2 text-xs">
                ({baseVersion.commitMessage})
              </span>
            )}
          </p>
        </CardHeader>
        <CardContent className="pt-0">
          <pre className="whitespace-pre-wrap break-words font-mono text-sm bg-muted/50 p-4 rounded-md max-h-[400px] overflow-y-auto">
            {baseVersion?.content ?? "Loading…"}
          </pre>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="py-3">
          <p className="text-sm font-medium text-muted-foreground">
            Proposed content
          </p>
        </CardHeader>
        <CardContent className="pt-0">
          <pre className="whitespace-pre-wrap break-words font-mono text-sm bg-primary/5 border border-primary/20 p-4 rounded-md max-h-[400px] overflow-y-auto">
            {changeRequest.proposedContent}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
