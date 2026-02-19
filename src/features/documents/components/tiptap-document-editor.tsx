"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { toast } from "sonner";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { documentQueryKey } from "../hooks/useGetDocument";
import { documentsQueryKey } from "../hooks/useGetDocuments";
import { versionsQueryKey } from "@/features/versions/hooks/useGetVersions";

interface TiptapDocumentEditorProps {
  documentId: string;
  initialContent: string;
}

export function TiptapDocumentEditor({
  documentId,
  initialContent,
}: TiptapDocumentEditorProps) {
  const queryClient = useQueryClient();
  const [author, setAuthor] = useState("Current user");
  const [commitMessage, setCommitMessage] = useState("Edit document content");
  const [, setEditorUpdateTick] = useState(0);

  const normalizedInitial = useMemo(
    () => (initialContent?.trim() ? initialContent : "<p></p>"),
    [initialContent]
  );

  const editor = useEditor({
    extensions: [StarterKit],
    content: normalizedInitial,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[280px] rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none",
      },
    },
    onUpdate: () => setEditorUpdateTick((tick) => tick + 1),
  });

  useEffect(() => {
    if (!editor) return;
    editor.commands.setContent(normalizedInitial);
  }, [editor, normalizedInitial]);

  const isDirty = !!editor && editor.getHTML() !== normalizedInitial;

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!editor) {
        throw new Error("Editor is not ready");
      }

      const content = editor.getHTML();
      const message = commitMessage.trim() || "Edit document content";
      const user = author.trim() || "Current user";

      const res = await API.post(`/api/documents/${documentId}/versions`, {
        content,
        author: user,
        commitMessage: message,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success("New version saved");
      queryClient.invalidateQueries({ queryKey: documentQueryKey(documentId) });
      queryClient.invalidateQueries({ queryKey: versionsQueryKey(documentId) });
      queryClient.invalidateQueries({ queryKey: documentsQueryKey });
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to save version";
      toast.error(message);
    },
  });

  if (!editor) {
    return <p className="text-sm text-muted-foreground">Loading editor...</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={editor.isActive("bold") ? "default" : "outline"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          Bold
        </Button>
        <Button
          type="button"
          variant={editor.isActive("italic") ? "default" : "outline"}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          Italic
        </Button>
        <Button
          type="button"
          variant={editor.isActive("bulletList") ? "default" : "outline"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          Bullets
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
        >
          Undo
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
        >
          Redo
        </Button>
      </div>

      <EditorContent editor={editor} />

      <div className="grid gap-2 md:grid-cols-2">
        <Input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Author"
        />
        <Input
          value={commitMessage}
          onChange={(e) => setCommitMessage(e.target.value)}
          placeholder="Commit message"
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending || !isDirty}
        >
          {saveMutation.isPending ? "Saving..." : "Save as new version"}
        </Button>
      </div>
    </div>
  );
}
