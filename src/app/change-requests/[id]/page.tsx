"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetChangeRequest } from "@/features/change-requests/hooks/useGetChangeRequest";
import { useGetReviews } from "@/features/reviews/hooks/useGetReviews";
import { useUpdateChangeRequestStatus } from "@/features/change-requests/hooks/useUpdateChangeRequestStatus";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import { ChangeRequestDiff } from "@/features/change-requests/components/change-request-diff";
import { ChangeRequestReviews } from "@/features/change-requests/components/change-request-reviews";

export default function ChangeRequestDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const { data: crData, isLoading, error } = useGetChangeRequest(id);
  const cr = crData?.data;

  const updateStatus = useUpdateChangeRequestStatus(id, cr?.documentId);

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

  if (error || !cr) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">Change request not found.</p>
          <Link href="/">
            <Button variant="link">Back to home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const canUpdateStatus =
    cr.status !== "merged" &&
    cr.status !== "rejected" &&
    ["open", "in_review", "draft"].includes(cr.status);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center gap-4">
          <Link href={`/documents/${cr.documentId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold truncate">{cr.title}</h1>
            <p className="text-xs text-muted-foreground">
              {cr.author} · {new Date(cr.updatedAt).toLocaleString()}
            </p>
          </div>
          <Badge
            variant={
              cr.status === "merged"
                ? "success"
                : cr.status === "rejected"
                  ? "destructive"
                  : "secondary"
            }
          >
            {cr.status}
          </Badge>
          {canUpdateStatus && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateStatus.mutate("open")}
                disabled={updateStatus.isPending || cr.status === "open"}
              >
                Open
              </Button>
              <Button
                size="sm"
                variant="default"
                onClick={() => updateStatus.mutate("approved")}
                disabled={updateStatus.isPending}
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => updateStatus.mutate("rejected")}
                disabled={updateStatus.isPending}
              >
                Reject
              </Button>
            </div>
          )}
          {cr.status === "approved" && (
            <Button
              size="sm"
              onClick={() => updateStatus.mutate("merged")}
              disabled={updateStatus.isPending}
            >
              Merge
            </Button>
          )}
        </div>
      </header>

      <main className="container py-6">
        <p className="text-muted-foreground text-sm mb-4">{cr.description}</p>

        <Tabs defaultValue="diff" className="space-y-4">
          <TabsList>
            <TabsTrigger value="diff">Diff</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="diff">
            <ChangeRequestDiff changeRequest={cr} />
          </TabsContent>
          <TabsContent value="reviews">
            <ChangeRequestReviews changeRequestId={id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
