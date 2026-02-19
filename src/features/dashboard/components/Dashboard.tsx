import { useEffect, useCallback } from 'react';
import { useAppStore, ROLE_COLORS, type Document } from '@/lib/store';
import { useRolesStore } from '@/lib/roles-store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { 
  FileText, 
  Plus, 
  Search, 
  GitPullRequest, 
  History, 
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export function Dashboard() {
  const roles = useRolesStore((state) => state.roles);
  const {
    documents,
    setDocuments,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    setCurrentView,
    setSelectedDocumentId,
    setCurrentDocument,
    isLoading,
    setIsLoading,
  } = useAppStore();

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const { documents: docs } = await api.documents.list(searchQuery, roleFilter);
      setDocuments(docs || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch documents');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, roleFilter, setDocuments, setIsLoading]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const stats = {
    total: documents.length,
    pendingCR: documents.reduce((acc, d) => acc + (d.changeRequests?.length || 0), 0),
    versions: documents.reduce((acc, d) => acc + (d._count?.versions || 0), 0),
  };

  const handleDocumentClick = async (doc: Document) => {
    setSelectedDocumentId(doc.id);
    setIsLoading(true);
    try {
      const { document } = await api.documents.get(doc.id);
      setCurrentDocument(document);
      setCurrentView('document');
    } catch (error) {
      console.error(error);
      toast.error('Failed to load document');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Documentation Hub</h1>
          <p className="text-muted-foreground">Capture ideas, generate role-specific docs, and collaborate</p>
        </div>
        <Button onClick={() => setCurrentView('newIdea')} className="gap-2">
          <Plus className="h-4 w-4" />
          New Idea
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Change Requests</CardTitle>
            <GitPullRequest className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingCR}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Versions</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.versions}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-[180px] justify-between">
              {roleFilter || 'All Roles'}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[180px]">
            <DropdownMenuItem onClick={() => setRoleFilter('')}>
              All Roles
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {roles.map((role) => (
              <DropdownMenuItem key={role} onClick={() => setRoleFilter(role)}>
                {role}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Documents List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : documents.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by capturing your first idea and let AI generate documentation
            </p>
            <Button onClick={() => setCurrentView('newIdea')}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Document
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <Card 
              key={doc.id} 
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => handleDocumentClick(doc)}
            >
              <CardHeader>
                <CardTitle className="line-clamp-1">{doc.title}</CardTitle>
                <CardDescription className="line-clamp-2">{doc.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1 mb-3">
                  {JSON.parse(doc.roles).slice(0, 3).map((role: string) => (
                    <Badge
                      key={role}
                      variant="outline"
                      className={ROLE_COLORS[role] ?? "bg-muted text-foreground border-border"}
                    >
                      {role}
                    </Badge>
                  ))}
                  {JSON.parse(doc.roles).length > 3 && (
                    <Badge variant="outline">
                      +{JSON.parse(doc.roles).length - 3} more
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{formatDistanceToNow(new Date(doc.updatedAt))} ago</span>
                  <div className="flex items-center gap-2">
                    {doc.changeRequests && doc.changeRequests.length > 0 && (
                      <span className="flex items-center gap-1">
                        <GitPullRequest className="h-3 w-3" />
                        {doc.changeRequests.length}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <History className="h-3 w-3" />
                      {doc._count?.versions || 0}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
