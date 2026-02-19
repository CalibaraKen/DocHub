"use client";

import { useState } from "react";
import { useGetReviews } from "@/features/reviews/hooks/useGetReviews";
import { useCreateReview } from "@/features/reviews/hooks/useCreateReview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export interface ChangeRequestReviewsProps {
  changeRequestId: string;
}

export function ChangeRequestReviews({
  changeRequestId,
}: ChangeRequestReviewsProps) {
  const [reviewer, setReviewer] = useState("Current user");
  const [comment, setComment] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | "comment">(
    "comment"
  );

  const { data, isLoading, error } = useGetReviews(changeRequestId);
  const { mutate: submitReview, isPending } = useCreateReview(
    changeRequestId,
    () => {
      setComment("");
    }
  );

  const reviews = data?.data ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReview({ reviewer, action, comment });
  };

  if (isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (error) {
    return <p className="text-destructive">Failed to load reviews.</p>;
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Your name</label>
          <Input
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
            placeholder="Reviewer name"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Action</label>
          <div className="flex gap-2">
            {(["approve", "reject", "comment"] as const).map((a) => (
              <Button
                key={a}
                type="button"
                variant={action === a ? "default" : "outline"}
                size="sm"
                onClick={() => setAction(a)}
              >
                {a}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Comment</label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional comment"
            className="min-h-[80px]"
          />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Submitting…" : "Submit review"}
        </Button>
      </form>

      <div className="space-y-2">
        <h3 className="font-medium">Reviews</h3>
        {reviews.length === 0 ? (
          <p className="text-muted-foreground text-sm">No reviews yet.</p>
        ) : (
          reviews.map((r) => (
            <Card key={r.id}>
              <CardHeader className="py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{r.reviewer}</span>
                  <Badge
                    variant={
                      r.action === "approve"
                        ? "success"
                        : r.action === "reject"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {r.action}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString()}
                  </span>
                </div>
              </CardHeader>
              {r.comment && (
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </CardContent>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
