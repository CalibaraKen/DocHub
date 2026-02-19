import { useEffect, useMemo, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useAppStore, ROLE_COLORS, type Document, type Section, type Version } from '@/lib/store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function textToEditorHtml(text: string) {
  if (!text.trim()) {
    return '<p></p>';
  }

  return text
    .split('\n')
    .map((line) => `<p>${line.length > 0 ? escapeHtml(line) : '<br>'}</p>`)
    .join('');
}

function SectionTiptapEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (nextValue: string) => void;
}) {
  const normalizedValue = useMemo(() => value ?? '', [value]);
  const htmlValue = useMemo(() => textToEditorHtml(normalizedValue), [normalizedValue]);

  const editor = useEditor({
    extensions: [StarterKit],
    content: htmlValue,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          'min-h-[360px] rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none',
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.getText({ blockSeparator: '\n' }));
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const editorText = editor.getText({ blockSeparator: '\n' });
    if (editorText !== normalizedValue) {
      editor.commands.setContent(htmlValue);
    }
  }, [editor, htmlValue, normalizedValue]);

  if (!editor) {
    return <p className="text-sm text-muted-foreground">Loading editor...</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={editor.isActive('bold') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          Bold
        </Button>
        <Button
          type="button"
          variant={editor.isActive('italic') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          Italic
        </Button>
        <Button
          type="button"
          variant={editor.isActive('bulletList') ? 'default' : 'outline'}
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
    </div>
  );
}

export function NewProposalPage({
  onBack,
  document: doc, 
  latestVersion, 
  sections 
}: { 
  onBack: () => void;
  document: Document;
  latestVersion?: Version;
  sections: Section[];
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState('Anonymous');
  const [editedSections, setEditedSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (sections.length > 0) {
      setEditedSections(JSON.parse(JSON.stringify(sections)));
    }
  }, [sections]);

  const sectionTextByIndex = useMemo(
    () => editedSections.map((section) => section.content.items.join('\n')),
    [editedSections]
  );

  const handleSectionContentChange = (sectionIdx: number, newItems: string[]) => {
    setEditedSections(prev => {
      const updated = [...prev];
      updated[sectionIdx] = {
        ...updated[sectionIdx],
        content: {
          ...updated[sectionIdx].content,
          items: newItems,
        }
      };
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (!title.trim() || !latestVersion) {
      toast.error('Title is required');
      return;
    }

    setIsLoading(true);
    try {
      const result = await api.changeRequests.create({
        documentId: doc.id,
        title: title.trim(),
        description: description.trim() || "No description",
        proposedContent: editedSections,
        author: author.trim() || "Anonymous",
        baseVersionId: latestVersion.id,
      });

      if (result.changeRequest) {
        toast.success('Change request created');
        onBack();
        // Refresh document
        const { document: updatedDoc } = await api.documents.get(doc.id);
        useAppStore.getState().setCurrentDocument(updatedDoc);
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to create change request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 w-full max-w-full mx-auto ml-12 lg:ml-0 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Document
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading || !title.trim() || !latestVersion}>
          {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Submit Change Request
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Propose Changes</CardTitle>
          <CardDescription>
            Submit a change request for &quot;{doc.title}&quot;. Modify the sections below and submit for review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Change Request Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of changes..."
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain why these changes are needed..."
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label>Your Name</Label>
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Separator />

      <section className="space-y-4">
        <Label>Edit Sections</Label>
        {editedSections.map((section, idx) => (
          <Card key={section.role}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge className={ROLE_COLORS[section.role] ?? 'bg-muted text-foreground border-border'}>{section.role}</Badge>
                <span className="font-medium">{section.content.title}</span>
              </div>
            </CardHeader>
            <CardContent>
              <SectionTiptapEditor
                value={sectionTextByIndex[idx] ?? ''}
                onChange={(nextValue) => handleSectionContentChange(idx, nextValue.split('\n'))}
              />
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="flex justify-end gap-2 pb-6">
        <Button variant="outline" onClick={onBack}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading || !title.trim() || !latestVersion}>
          {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Submit Change Request
        </Button>
      </div>
    </div>
  );
}

