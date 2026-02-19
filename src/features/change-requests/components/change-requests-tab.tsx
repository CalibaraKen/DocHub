"use client";

import Link from "next/link";
import { useGetChangeRequests } from "../hooks/useGetChangeRequests";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { NewChangeRequestDialog } from "./new-change-request-dialog";
import { useState } from "react";

export interface ChangeRequestsTabProps {
  documentId: string;
}

export function ChangeRequestsTab({ documentId }: ChangeRequestsTabProps) {
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const { data, isLoading, error } = useGetChangeRequests(documentId);

  if (isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (error) {
    return <p className="text-destructive">Failed to load change requests.</p>;
  }

  const list = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setNewDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New change request
        </Button>
      </div>

      {list.length === 0 ? (
        <p className="text-muted-foreground">No change requests yet.</p>
      ) : (
        <div className="space-y-2">
          {list.map((cr) => (
            <Link key={cr.id} href={`/change-requests/${cr.id}`}>
              <Card className="hover:border-primary/50 transition-colors">
                <CardHeader className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium truncate">{cr.title}</p>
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
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {cr.author} · {new Date(cr.createdAt).toLocaleString()}
                  </p>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <NewChangeRequestDialog
        documentId={documentId}
        open={newDialogOpen}
        onOpenChange={setNewDialogOpen}
      />
    </div>
  );
}
