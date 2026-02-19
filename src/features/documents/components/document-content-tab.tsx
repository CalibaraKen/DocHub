"use client";

import type { DocumentWithContent } from "../types/documents.types";
import { Card, CardContent } from "@/components/ui/card";
import { TiptapDocumentEditor } from "./tiptap-document-editor";

export interface DocumentContentTabProps {
  documentId: string;
  doc: DocumentWithContent;
}

export function DocumentContentTab({ doc }: DocumentContentTabProps) {
  const content = doc.latestContent ?? doc.description;

  return (
    <Card>
      <CardContent className="pt-6">
        <TiptapDocumentEditor documentId={doc.id} initialContent={content} />
      </CardContent>
    </Card>
  );
}
