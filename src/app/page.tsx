"use client";

import { useAppStore } from '@/lib/store';
import { Dashboard } from '@/features/dashboard/components/Dashboard';
import { NewIdeaForm } from '@/features/idea-capture/components/NewIdeaForm';
import { DocumentView } from '@/features/documents/components/DocumentView';
import { ChangeRequestView } from '@/features/change-requests/components/ChangeRequestView';
import { AllChangeRequestsView } from '@/features/change-requests/components/AllChangeRequestsView';
import { ActivityView } from '@/features/audit-log/components/ActivityView';
import { SettingsView } from '@/features/settings/components/SettingsView';

export default function Home() {
  const { currentView } = useAppStore();

  return (
    <div className="min-h-screen bg-background">
      {currentView === 'dashboard' && <Dashboard />}
      {currentView === 'newIdea' && <NewIdeaForm />}
      {currentView === 'document' && <DocumentView />}
      {currentView === 'changeRequest' && <ChangeRequestView />}
      {currentView === 'changeRequests' && <AllChangeRequestsView />}
      {currentView === 'activity' && <ActivityView />}
      {currentView === 'settings' && <SettingsView />}
    </div>
  );
}
