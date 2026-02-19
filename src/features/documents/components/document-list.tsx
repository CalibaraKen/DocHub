"use client";

import { useGetDocuments } from "../hooks/useGetDocuments";
import { DocumentCard } from "./document-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DocumentListProps {
  className?: string;
}

export function DocumentList({ className }: DocumentListProps) {
  const { data, isLoading, error } = useGetDocuments();

  if (isLoading) {
    return (
      <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[140px] rounded-lg" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive", className)}>
        Failed to load documents. Please try again.
      </div>
    );
  }

  const docs = data?.data ?? [];
  const message = (data as { message?: string } | undefined)?.message;

  if (docs.length === 0) {
    return (
      <div className={cn("space-y-4", className)}>
        {message && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-800">
            {message} You can still use &quot;New idea&quot; to generate a draft.
          </p>
        )}
        <div
          className={cn(
            "rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground",
            message && "border-amber-500/30"
          )}
        >
          No documents yet. Capture a new idea to create your first document.
        </div>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {docs.map((doc) => (
        <DocumentCard key={doc.id} document={doc} />
      ))}
    </div>
  );
}
