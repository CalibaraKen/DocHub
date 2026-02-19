"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useGetDocument } from "@/features/documents/hooks/useGetDocument";
import { useGetVersions } from "@/features/versions/hooks/useGetVersions";
import { useCreateChangeRequest } from "../hooks/useCreateChangeRequest";
import { useRouter } from "next/navigation";

export interface NewChangeRequestDialogProps {
  documentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewChangeRequestDialog({
  documentId,
  open,
  onOpenChange,
}: NewChangeRequestDialogProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [proposedContent, setProposedContent] = useState("");
  const [author, setAuthor] = useState("Current user");

  const { data: docData } = useGetDocument(documentId);
  const { data: versionsData } = useGetVersions(documentId);
  const { mutate: create, isPending } = useCreateChangeRequest(
    documentId,
    (id) => {
      onOpenChange(false);
      router.push(`/change-requests/${id}`);
    }
  );

  const doc = docData?.data;
  const versions = versionsData?.data ?? [];
  const latestVersion = versions[0];

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setTitle("");
      setDescription("");
      setProposedContent(doc?.latestContent ?? "");
    } else {
      setProposedContent(doc?.latestContent ?? "");
    }
    onOpenChange(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!latestVersion) {
      toast.error("This document has no base version yet. Generate or save content first.");
      return;
    }
    create({
      title: title.trim() || "Untitled change",
      description: description.trim() || "No description",
      proposedContent: proposedContent || (doc?.latestContent ?? ""),
      author: author.trim() || "Current user",
      baseVersionId: latestVersion.id,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New change request</DialogTitle>
          <DialogDescription>
            Propose edits to the current document content and submit for review.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief title for this change"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this change do?"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">
              Proposed content
            </label>
            <Textarea
              value={proposedContent}
              onChange={(e) => setProposedContent(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
              placeholder="Full document content..."
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Author</label>
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !latestVersion}>
              {isPending ? "Creating…" : "Create change request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
