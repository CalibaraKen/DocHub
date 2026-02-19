"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Document } from "../types/documents.types";
import { cn } from "@/lib/utils";

export interface DocumentCardProps {
  document: Document;
  className?: string;
}

export function DocumentCard({ document: doc, className }: DocumentCardProps) {
  const roles = doc.roles.split(",").map((r) => r.trim()).filter(Boolean);

  return (
    <Link href={`/documents/${doc.id}`}>
      <Card
        className={cn(
          "transition-colors hover:border-primary/50 hover:bg-muted/30",
          className
        )}
      >
        <CardHeader className="pb-2">
          <h3 className="font-semibold leading-tight tracking-tight line-clamp-1">
            {doc.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {doc.description}
          </p>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-1">
            {roles.map((role) => (
              <Badge key={role} variant="secondary" className="text-xs">
                {role}
              </Badge>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Updated {new Date(doc.updatedAt).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
