import { useState, useEffect } from 'react';
import { useAppStore, STATUS_COLORS } from '@/lib/store';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitPullRequest, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function AllChangeRequestsView() {
  const { setCurrentView, setCurrentChangeRequest, setSelectedChangeRequestId, setCurrentDocument } = useAppStore();
  const [allCRs, setAllCRs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllCRs = async () => {
      try {
        const res = await api.changeRequests.list();
        setAllCRs(res.changeRequests || []);
      } catch (error) {
        console.error('Failed to fetch change requests');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllCRs();
  }, []);

  const handleCRClick = async (cr: any) => {
    setSelectedChangeRequestId(cr.id);
    const { changeRequest } = await api.changeRequests.get(cr.id);
    setCurrentChangeRequest(changeRequest);
    const { document } = await api.documents.get(cr.documentId);
    setCurrentDocument(document);
    setCurrentView('changeRequest');
  };

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Change Requests</h1>
          <p className="text-muted-foreground">Manage all pending and completed change requests</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : allCRs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GitPullRequest className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No change requests</h3>
            <p className="text-muted-foreground text-center">
              Create documents and propose changes to see them here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {allCRs.map((cr) => (
            <Card 
              key={cr.id} 
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => handleCRClick(cr)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <GitPullRequest className={`h-5 w-5 ${
                      cr.status === 'merged' ? 'text-purple-500' :
                      cr.status === 'approved' ? 'text-green-500' :
                      cr.status === 'rejected' ? 'text-red-500' :
                      'text-yellow-500'
                    }`} />
                    <div>
                      <p className="font-medium">{cr.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {cr.document?.title} • by {cr.author}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={STATUS_COLORS[cr.status]}>
                      {cr.status.replace('_', ' ')}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(cr.createdAt))} ago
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
