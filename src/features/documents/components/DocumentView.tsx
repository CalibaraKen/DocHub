import { useState } from "react";
import {
  useAppStore,
  ROLE_COLORS,
  STATUS_COLORS,
  type Section,
} from "@/lib/store";
import { api } from "@/lib/api";
import { DocumentSection } from "./DocumentSection";
import { NewProposalPage } from "@/features/change-requests/components/NewProposalPage";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  FileText,
  GitPullRequest,
  History,
  Download,
  Edit,
  Trash2,
  FileCode,
  ArrowLeft,
  Loader2,
  Sparkles,
  Activity,
  User,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export function DocumentView() {
  const {
    currentDocument,
    setCurrentView,
    setCurrentChangeRequest,
    setSelectedChangeRequestId,
    isLoading,
    setIsLoading,
    setCurrentDocument,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState("content");
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set([0]),
  );
  const [showNewProposal, setShowNewProposal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!currentDocument) {
    return (
      <div className="p-6 ml-12 lg:ml-0">
        <Button variant="ghost" onClick={() => setCurrentView("dashboard")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <Card className="mt-6">
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p>Document not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const roles = JSON.parse(currentDocument.roles);
  const latestVersion = currentDocument.versions?.[0];
  const sections: Section[] = latestVersion
    ? JSON.parse(latestVersion.content)
    : [];
  const pendingCRs =
    currentDocument.changeRequests?.filter((cr) =>
      ["open", "in_review", "approved"].includes(cr.status),
    ) || [];

  if (showNewProposal) {
    return (
      <NewProposalPage
        onBack={() => setShowNewProposal(false)}
        document={currentDocument}
        latestVersion={latestVersion}
        sections={sections}
      />
    );
  }

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(idx)) {
        newSet.delete(idx);
      } else {
        newSet.add(idx);
      }
      return newSet;
    });
  };

  const handleExport = async (format: "json" | "md" | "pdf") => {
    if (!latestVersion) return;

    const baseFilename = currentDocument.title.toLowerCase().replace(/\s+/g, "-");

    if (format === "pdf") {
      try {
        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ unit: "pt", format: "a4" });

        const decodeHtmlEntities = (value: string) => {
          if (!value) return "";
          const textarea = document.createElement("textarea");
          let decoded = value;
          // Some content can be entity-encoded more than once.
          for (let i = 0; i < 3; i += 1) {
            textarea.innerHTML = decoded;
            const next = (textarea.value || textarea.textContent || decoded).trim();
            if (next === decoded) break;
            decoded = next;
          }
          return decoded;
        };

        const normalizePdfText = (raw: string) => {
          if (!raw) return "";

          // Preserve line breaks for block tags before stripping HTML.
          const withBreakHints = raw
            .replace(/<\s*br\s*\/?>/gi, "\n")
            .replace(/<\/(p|div|li|h[1-6]|blockquote|section|article)>/gi, "\n");

          // Convert HTML-ish content to plain text.
          const container = document.createElement("div");
          container.innerHTML = withBreakHints;
          let text = (container.textContent || container.innerText || withBreakHints).trim();

          text = decodeHtmlEntities(text);

          // Normalize whitespace, markdown tokens, and common unicode punctuation.
          text = text
            .normalize("NFKC")
            .replace(/\u00a0/g, " ")
            .replace(/[\u200b-\u200d\ufeff]/g, "")
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201c\u201d]/g, '"')
            .replace(/[\u2013\u2014]/g, "-")
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/__(.*?)__/g, "$1")
            .replace(/`{1,3}([^`]+)`{1,3}/g, "$1")
            .replace(/^#{1,6}\s*/gm, "")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .replace(/[ \t]+\n/g, "\n")
            .replace(/\n{3,}/g, "\n\n");

          // Fix corrupted strings like "t&e&x&t" while preserving normal "R&D".
          const noisyAmpersandMatches = (text.match(/[A-Za-z]&(?=[A-Za-z])/g) || [])
            .length;
          if (noisyAmpersandMatches > 8) {
            text = text.replace(/([A-Za-z])&(?=[A-Za-z])/g, "$1");
          }

          return text;
        };

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 48;
        const maxTextWidth = pageWidth - margin * 2;
        let y = margin;

        const ensurePageSpace = (heightNeeded = 18) => {
          if (y + heightNeeded > pageHeight - margin) {
            pdf.addPage();
            y = margin;
          }
        };

        const writeLines = (
          text: string,
          {
            size = 11,
            isBold = false,
            lineHeight = 16,
            spacingAfter = 4,
          }: {
            size?: number;
            isBold?: boolean;
            lineHeight?: number;
            spacingAfter?: number;
          } = {},
        ) => {
          const safeText = normalizePdfText(text || "");
          pdf.setFont("helvetica", isBold ? "bold" : "normal");
          pdf.setFontSize(size);
          const paragraphs = safeText.split("\n");
          paragraphs.forEach((paragraph, idx) => {
            const normalizedParagraph = paragraph.trimEnd();
            if (!normalizedParagraph) {
              y += Math.max(8, Math.floor(lineHeight / 2));
              return;
            }
            const lines = pdf.splitTextToSize(normalizedParagraph, maxTextWidth) as string[];
            lines.forEach((line) => {
              ensurePageSpace(lineHeight);
              pdf.text(line, margin, y);
              y += lineHeight;
            });
            if (idx < paragraphs.length - 1) {
              y += 2;
            }
          });
          y += spacingAfter;
        };

        writeLines(currentDocument.title, {
          size: 20,
          isBold: true,
          lineHeight: 24,
          spacingAfter: 10,
        });
        writeLines(`Description: ${currentDocument.description}`, {
          size: 11,
          lineHeight: 16,
          spacingAfter: 8,
        });
        writeLines(`Roles: ${roles.join(", ")}`, {
          size: 11,
          lineHeight: 16,
          spacingAfter: 14,
        });

        sections.forEach((section) => {
          writeLines(`${section.role}: ${section.content.title}`, {
            size: 14,
            isBold: true,
            lineHeight: 18,
            spacingAfter: 6,
          });

          section.content.items.forEach((item) => {
            writeLines(item?.trim() ? item : " ", {
              size: 11,
              lineHeight: 16,
              spacingAfter: 2,
            });
          });

          y += 8;
        });

        pdf.save(`${baseFilename}.pdf`);
        toast.success("Exported as PDF");
      } catch (error) {
        console.error(error);
        toast.error("Failed to export PDF");
      }
      return;
    }

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === "json") {
      content = JSON.stringify(
        {
          title: currentDocument.title,
          description: currentDocument.description,
          roles,
          sections,
          version: latestVersion.id,
          createdAt: latestVersion.createdAt,
        },
        null,
        2,
      );
      filename = `${baseFilename}.json`;
      mimeType = "application/json";
    } else {
      let md = `# ${currentDocument.title}\n\n`;
      md += `## Description\n\n${currentDocument.description}\n\n`;
      md += `## Roles\n\n${roles.map((r: string) => `- ${r}`).join("\n")}\n\n`;
      sections.forEach((section) => {
        md += `## ${section.role}: ${section.content.title}\n\n`;
        section.content.items.forEach((item) => {
          md += `${item}\n`;
        });
        md += "\n";
      });
      content = md;
      filename = `${baseFilename}.md`;
      mimeType = "text/markdown";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported as ${format.toUpperCase()}`);
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/documents/${currentDocument.id}`, { method: "DELETE" });
      toast.success("Document deleted");
      setCurrentView("dashboard");
      setCurrentDocument(null);
    } catch {
      toast.error("Failed to delete document");
    }
  };

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => setCurrentView("dashboard")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => void handleExport("md")}>
                <FileText className="h-4 w-4 mr-2" />
                Markdown (.md)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void handleExport("json")}>
                <FileCode className="h-4 w-4 mr-2" />
                JSON (.json)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void handleExport("pdf")}>
                <FileText className="h-4 w-4 mr-2" />
                PDF (.pdf)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">
                {currentDocument.title}
              </CardTitle>
              <CardDescription className="mt-2">
                {currentDocument.description}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-1 mt-3">
            {roles.map((role: string) => (
              <Badge
                key={role}
                variant="outline"
                className={
                  ROLE_COLORS[role] ?? "bg-muted text-foreground border-border"
                }
              >
                {role}
              </Badge>
            ))}
          </div>
        </CardHeader>
      </Card>

      {latestVersion ? (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="content">
              <FileText className="h-4 w-4 mr-2" />
              Content
            </TabsTrigger>
            <TabsTrigger value="versions">
              <History className="h-4 w-4 mr-2" />
              Versions ({currentDocument.versions?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="changes">
              <GitPullRequest className="h-4 w-4 mr-2" />
              Change Requests
              {pendingCRs.length > 0 && (
                <Badge className="ml-2 bg-primary text-primary-foreground">
                  {pendingCRs.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="activity">
              <Activity className="h-4 w-4 mr-2" />
              Activity
            </TabsTrigger>
          </TabsList>

          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowNewProposal(true)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Propose Change
            </Button>
          </div>

          <TabsContent value="content" className="space-y-4">
            {sections.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No content generated yet
                  </p>
                </CardContent>
              </Card>
            ) : (
              sections.map((section, idx) => (
                <DocumentSection
                  key={section.role}
                  section={section}
                  isExpanded={expandedSections.has(idx)}
                  onToggle={() => toggleSection(idx)}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="versions">
            <Card>
              <CardHeader>
                <CardTitle>Version History</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {currentDocument.versions?.map((version, idx) => (
                      <div
                        key={version.id}
                        className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted/50"
                      >
                        <div
                          className={`w-3 h-3 rounded-full mt-1.5 ${idx === 0 ? "bg-green-500" : "bg-muted-foreground"}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">
                              {version.commitMessage}
                            </p>
                            {idx === 0 && (
                              <Badge
                                variant="outline"
                                className="text-green-600 border-green-200"
                              >
                                Latest
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <User className="h-3 w-3" />
                            {version.author}
                            <span>•</span>
                            <Calendar className="h-3 w-3" />
                            {formatDistanceToNow(
                              new Date(version.createdAt),
                            )}{" "}
                            ago
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="changes">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Change Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {currentDocument.changeRequests?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <GitPullRequest className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No change requests</p>
                  </div>
                ) : (
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {currentDocument.changeRequests?.map((cr) => (
                        <div
                          key={cr.id}
                          className="flex items-start gap-4 p-4 rounded-lg border cursor-pointer hover:bg-muted/50"
                          onClick={async () => {
                            setSelectedChangeRequestId(cr.id);
                            const { changeRequest } =
                              await api.changeRequests.get(cr.id);
                            setCurrentChangeRequest(changeRequest);
                            setCurrentView("changeRequest");
                          }}
                        >
                          <GitPullRequest
                            className={`h-5 w-5 mt-0.5 ${
                              cr.status === "merged"
                                ? "text-purple-500"
                                : cr.status === "approved"
                                  ? "text-green-500"
                                  : cr.status === "rejected"
                                    ? "text-red-500"
                                    : "text-yellow-500"
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium truncate">{cr.title}</p>
                              <Badge className={STATUS_COLORS[cr.status]}>
                                {cr.status.replace("_", " ")}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                              {cr.description}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                              <User className="h-3 w-3" />
                              {cr.author}
                              <span>•</span>
                              {formatDistanceToNow(new Date(cr.createdAt))} ago
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Activity Log</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {currentDocument.auditLogs?.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50"
                      >
                        <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                        <div className="flex-1">
                          <p className="text-sm">
                            <span className="font-medium">{log.actor}</span>{" "}
                            <span className="text-muted-foreground">
                              {log.action.replace(/_/g, " ")}
                            </span>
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
          </TabsContent>
        </Tabs>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              No content generated yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Generate role-specific documentation for this idea
            </p>
            <Button
              onClick={async () => {
                setIsLoading(true);
                try {
                  await api.documents.generate(currentDocument.id, "Anonymous");
                  const { document } = await api.documents.get(
                    currentDocument.id,
                  );
                  setCurrentDocument(document);
                  toast.success("Documentation generated!");
                } catch {
                  toast.error("Failed to generate");
                } finally {
                  setIsLoading(false);
                }
              }}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Generate Documentation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{currentDocument.title}
              &quot;? This action cannot be undone and will remove all versions,
              change requests, and audit logs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
