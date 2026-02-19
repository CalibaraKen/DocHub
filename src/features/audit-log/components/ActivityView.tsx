import { useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function ActivityView() {
  const { documents } = useAppStore();

  // Calculate activities from documents using useMemo
  const allActivity = useMemo(() => {
    const activities: any[] = [];
    documents.forEach(doc => {
      doc.auditLogs?.forEach((log: any) => {
        activities.push({
          ...log,
          documentTitle: doc.title,
          documentId: doc.id,
        });
      });
    });
    // Sort by date
    activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return activities;
  }, [documents]);

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Activity</h1>
        <p className="text-muted-foreground">Recent activity across all documents</p>
      </div>

      {allActivity.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Activity className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No activity yet</h3>
            <p className="text-muted-foreground text-center">
              Activity will appear here as you create and modify documents
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-250px)]">
              <div className="p-4 space-y-4">
                {allActivity.map((log) => (
                  <div key={log.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{log.actor}</span>
                        {' '}
                        <span className="text-muted-foreground">
                          {log.action.replace(/_/g, ' ')}
                        </span>
                        {' on '}
                        <span className="font-medium">{log.documentTitle}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(log.createdAt))} ago
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
