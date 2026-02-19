"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetDocument } from "@/features/documents/hooks/useGetDocument";
import { useGetVersions } from "@/features/versions/hooks/useGetVersions";
import { useGetChangeRequests } from "@/features/change-requests/hooks/useGetChangeRequests";
import { useGetAuditLog } from "@/features/audit-log/hooks/useGetAuditLog";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { DocumentContentTab } from "@/features/documents/components/document-content-tab";
import { VersionsTab } from "@/features/versions/components/versions-tab";
import { ChangeRequestsTab } from "@/features/change-requests/components/change-requests-tab";
import { AuditLogTab } from "@/features/audit-log/components/audit-log-tab";

export default function DocumentDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const { data, isLoading, error } = useGetDocument(id);

  if (isLoading || !id) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-8">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">Document not found.</p>
          <Link href="/">
            <Button variant="link">Back to home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const doc = data.data;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold truncate">{doc.title}</h1>
            <p className="text-xs text-muted-foreground truncate">
              {doc.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {doc.roles.split(",").map((r) => (
              <Badge key={r.trim()} variant="secondary">
                {r.trim()}
              </Badge>
            ))}
          </div>
        </div>
      </header>

      <main className="container py-6">
        <Tabs defaultValue="content" className="space-y-4">
          <TabsList>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="versions">Versions</TabsTrigger>
            <TabsTrigger value="change-requests">Change requests</TabsTrigger>
            <TabsTrigger value="audit">Audit log</TabsTrigger>
          </TabsList>
          <TabsContent value="content">
            <DocumentContentTab documentId={id} doc={doc} />
          </TabsContent>
          <TabsContent value="versions">
            <VersionsTab documentId={id} />
          </TabsContent>
          <TabsContent value="change-requests">
            <ChangeRequestsTab documentId={id} />
          </TabsContent>
          <TabsContent value="audit">
            <AuditLogTab documentId={id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
