"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Plus,
  FileText,
  History,
  GitPullRequest,
  Users,
  Activity,
  Settings,
  Shield,
  HelpCircle,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAppStore } from "@/lib/store";

type SidebarProps = React.HTMLAttributes<HTMLDivElement>;

type AppView =
  | "dashboard"
  | "newIdea"
  | "document"
  | "changeRequest"
  | "changeRequests"
  | "activity"
  | "settings";

type NavItem = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  view: AppView;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const mainNav: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { title: "Dashboard", view: "dashboard", icon: LayoutDashboard },
      { title: "New Idea", view: "newIdea", icon: Plus },
    ],
  },
  {
    title: "Documents",
    items: [
      { title: "All Documents", view: "dashboard", icon: FileText },
      { title: "Versions", view: "dashboard", icon: History },
    ],
  },
  {
    title: "Collaboration",
    items: [
      { title: "Change Requests", view: "changeRequests", icon: GitPullRequest },
      { title: "Reviews", view: "changeRequests", icon: Users },
      { title: "Activity", view: "activity", icon: Activity },
    ],
  },
  {
    title: "Settings",
    items: [
      { title: "Preferences", view: "settings", icon: Settings },
      { title: "Security", view: "settings", icon: Shield },
      { title: "Help", view: "settings", icon: HelpCircle },
    ],
  },
];

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentView,
    setCurrentView,
    setSelectedDocumentId,
    setCurrentDocument,
    setSelectedChangeRequestId,
    setCurrentChangeRequest,
  } = useAppStore();

  const openView = (view: AppView) => {
    setCurrentView(view);

    if (view !== "document") {
      setSelectedDocumentId(null);
      setCurrentDocument(null);
    }

    if (view !== "changeRequest") {
      setSelectedChangeRequestId(null);
      setCurrentChangeRequest(null);
    }

    if (pathname !== "/") {
      router.push("/");
    }
  };

  const isActive = (view: AppView) => {
    if (pathname.startsWith("/documents/")) {
      return view === "dashboard";
    }
    if (pathname.startsWith("/change-requests/")) {
      return view === "changeRequests";
    }

    if (view === "dashboard") {
      return currentView === "dashboard" || currentView === "document";
    }
    if (view === "changeRequests") {
      return currentView === "changeRequests" || currentView === "changeRequest";
    }
    return currentView === view;
  };

  return (
    <div
      className={cn(
        "pb-12 w-64 border-r min-h-screen bg-background flex flex-col justify-between",
        className
      )}
    >
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <Link href="/" className="flex items-center pl-2 mb-8">
            <FileText className="mr-2 h-6 w-6 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">DocHub</h2>
          </Link>
          <div className="space-y-1">
            {mainNav.map((group) => (
              <div key={group.title} className="mb-6">
                <h3 className="mb-2 px-4 text-xs font-semibold text-muted-foreground tracking-wider uppercase">
                  {group.title}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <button
                      key={`${group.title}-${item.title}`}
                      type="button"
                      onClick={() => openView(item.view)}
                      className={cn(
                        "group flex w-full items-center rounded-md px-4 py-2 text-sm font-medium text-left hover:bg-accent hover:text-accent-foreground",
                        isActive(item.view)
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-3 py-4 border-t">
        <div className="flex items-center gap-3 px-2">
          <Avatar className="h-9 w-9">
            <AvatarFallback>N</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Anonymous</span>
            <span className="text-xs text-muted-foreground">Guest User</span>
          </div>
        </div>
      </div>
    </div>
  );
}
