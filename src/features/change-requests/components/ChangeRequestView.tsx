import { useState } from 'react';
import { useAppStore, STATUS_COLORS, type Section, type ChangeRequest } from '@/lib/store';
import { api } from '@/lib/api';
import { DiffView } from './DiffView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft,
  GitPullRequest, 
  MessageSquare,
  CheckCircle,
  XCircle,
  GitMerge,
  User,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export function ChangeRequestView() {
  const { 
    currentChangeRequest, 
    currentDocument,
    setCurrentView, 
    isLoading, 
    setIsLoading,
    setCurrentChangeRequest,
    setCurrentDocument,
  } = useAppStore();
  const [comment, setComment] = useState('');
  const [reviewer, setReviewer] = useState('Anonymous');

  if (!currentChangeRequest || !currentDocument) {
    return (
      <div className="p-6 ml-12 lg:ml-0">
        <Button variant="ghost" onClick={() => setCurrentView('dashboard')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <Card className="mt-6">
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p>Change request not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const proposedSections: Section[] = JSON.parse(currentChangeRequest.proposedContent);
  const baseVersion = currentDocument.versions?.find(v => v.id === currentChangeRequest.baseVersionId);
  const originalSections: Section[] = baseVersion ? JSON.parse(baseVersion.content) : [];
  const isApproved = currentChangeRequest.status === 'approved';
  const isRejected = currentChangeRequest.status === 'rejected';
  const isMerged = currentChangeRequest.status === 'merged';

  const handleReview = async (action: 'approve' | 'reject' | 'comment') => {
    if (!comment.trim() && action === 'comment') {
      toast.error('Please enter a comment');
      return;
    }

    setIsLoading(true);
    try {
      const result = await api.changeRequests.review(currentChangeRequest.id, {
        reviewer,
        action,
        comment,
      });

      if (result.review) {
        toast.success(`Change request ${action}d`);
        // Refresh data
        const { changeRequest } = await api.changeRequests.get(currentChangeRequest.id);
        setCurrentChangeRequest(changeRequest);
        const { document } = await api.documents.get(currentDocument.id);
        setCurrentDocument(document);
        setComment('');
      }
    } catch (error) {
      toast.error(`Failed to ${action}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMerge = async () => {
    setIsLoading(true);
    try {
      const result = await api.changeRequests.merge(
        currentChangeRequest.id,
        reviewer,
        `Merged: ${currentChangeRequest.title}`
      );

      if (result.success) {
        toast.success('Change request merged!');
        // Refresh data
        const { changeRequest } = await api.changeRequests.get(currentChangeRequest.id);
        setCurrentChangeRequest(changeRequest);
        const { document } = await api.documents.get(currentDocument.id);
        setCurrentDocument(document);
      }
    } catch (error) {
      toast.error('Failed to merge');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      <div className="flex items-center justify-between mb-6">
        <Button 
          variant="ghost" 
          onClick={() => {
            setCurrentChangeRequest(null);
            setCurrentView('document');
          }}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Document
        </Button>
        <Badge className={`${STATUS_COLORS[currentChangeRequest.status]} text-base px-4 py-1`}>
          {currentChangeRequest.status.replace('_', ' ')}
        </Badge>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl">{currentChangeRequest.title}</CardTitle>
              <CardDescription className="mt-2">{currentChangeRequest.description}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-3">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {currentChangeRequest.author}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDistanceToNow(new Date(currentChangeRequest.createdAt))} ago
            </span>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="diff">
        <TabsList className="mb-4">
          <TabsTrigger value="diff">
            <GitPullRequest className="h-4 w-4 mr-2" />
            Changes
          </TabsTrigger>
          <TabsTrigger value="discussion">
            <MessageSquare className="h-4 w-4 mr-2" />
            Discussion ({currentChangeRequest.reviews?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="diff">
          <DiffView original={originalSections} modified={proposedSections} />
        </TabsContent>

        <TabsContent value="discussion">
          <Card>
            <CardContent className="p-6">
              <ScrollArea className="h-64 mb-6">
                {currentChangeRequest.reviews?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No comments yet
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentChangeRequest.reviews?.map((review) => (
                      <div key={review.id} className="flex gap-3 p-3 rounded-lg bg-muted/50">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          review.action === 'approve' ? 'bg-green-100 text-green-600' :
                          review.action === 'reject' ? 'bg-red-100 text-red-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {review.action === 'approve' ? <CheckCircle className="h-4 w-4" /> :
                           review.action === 'reject' ? <XCircle className="h-4 w-4" /> :
                           <MessageSquare className="h-4 w-4" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{review.reviewer}</span>
                            <Badge variant="outline" className={STATUS_COLORS[review.action]}>
                              {review.action}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(review.createdAt))} ago
                            </span>
                          </div>
                          {review.comment && (
                            <p className="text-sm mt-1">{review.comment}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              {!isMerged && (
                <div className="space-y-4 border-t pt-4">
                  <div className="space-y-2">
                    <Label>Your Name</Label>
                    <Input
                      value={reviewer}
                      onChange={(e) => setReviewer(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Comment</Label>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Add your feedback..."
                      rows={3}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant="outline"
                      onClick={() => handleReview('comment')}
                      disabled={isLoading || !comment.trim()}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Comment
                    </Button>
                    {!isApproved && !isRejected && (
                      <>
                        <Button 
                          variant="outline"
                          className="border-green-500 text-green-600 hover:bg-green-50"
                          onClick={() => handleReview('approve')}
                          disabled={isLoading}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button 
                          variant="outline"
                          className="border-red-500 text-red-600 hover:bg-red-50"
                          onClick={() => handleReview('reject')}
                          disabled={isLoading}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </>
                    )}
                    {isApproved && !isMerged && (
                      <Button 
                        className="bg-purple-600 hover:bg-purple-700"
                        onClick={handleMerge}
                        disabled={isLoading}
                      >
                        <GitMerge className="h-4 w-4 mr-2" />
                        Merge Changes
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
