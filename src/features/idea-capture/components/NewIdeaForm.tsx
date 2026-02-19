import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useRolesStore } from '@/lib/roles-store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export function NewIdeaForm() {
  const { setCurrentView, isGenerating, setIsGenerating, setSelectedDocumentId, setCurrentDocument } = useAppStore();
  const roles = useRolesStore((state) => state.roles);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [author, setAuthor] = useState('Anonymous');

  const handleRoleToggle = (role: string) => {
    setSelectedRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role)
        : [...prev, role]
    );
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || selectedRoles.length === 0) {
      toast.error('Please fill in all fields and select at least one role');
      return;
    }

    setIsGenerating(true);
    try {
      // Create document
      const { document } = await api.documents.create({
        title,
        description,
        roles: selectedRoles,
        author,
      });

      if (!document?.id || typeof document.id !== 'string') {
        toast.error('Failed to create document');
        return;
      }

      toast.success('Document created, generating content...');

      // Generate content
      const result = await api.documents.generate(document.id, author);
      
      if (result.success) {
        // Fetch the full document
        const { document: fullDoc } = await api.documents.get(document.id);
        setCurrentDocument(fullDoc);
        setSelectedDocumentId(document.id);
        setCurrentView('document');
        toast.success('Documentation generated successfully!');
      } else {
        toast.error(result.message || 'Failed to generate documentation');
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to create document');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      <Button 
        variant="ghost" 
        className="mb-6"
        onClick={() => setCurrentView('dashboard')}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Capture New Idea
          </CardTitle>
          <CardDescription>
            Describe your idea and select the roles that should receive role-specific documentation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Enter a title for your idea..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isGenerating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your idea in detail. What problem does it solve? Who is it for? What are the key features?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              disabled={isGenerating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="author">Your Name</Label>
            <Input
              id="author"
              placeholder="Enter your name..."
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              disabled={isGenerating}
            />
          </div>

          <div className="space-y-3">
            <Label>Select Target Roles</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {roles.map((role) => (
                <div 
                  key={role} 
                  className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedRoles.includes(role) 
                      ? 'bg-primary/5 border-primary' 
                      : 'hover:bg-muted'
                  }`}
                  onClick={() => handleRoleToggle(role)}
                >
                  <Checkbox 
                    id={role} 
                    checked={selectedRoles.includes(role)}
                    onCheckedChange={() => handleRoleToggle(role)}
                    disabled={isGenerating}
                  />
                  <Label htmlFor={role} className="cursor-pointer text-sm">{role}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={() => setCurrentView('dashboard')}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={isGenerating || !title.trim() || !description.trim() || selectedRoles.length === 0}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Documentation
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
