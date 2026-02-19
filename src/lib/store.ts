import { create } from 'zustand';

export const ROLES = ['Legal', 'Marketing', 'Engineering', 'Product', 'Sales', 'Customer Support'];

export const ROLE_COLORS: Record<string, string> = {
    Legal: 'bg-blue-100 text-blue-800 border-blue-200',
    Marketing: 'bg-pink-100 text-pink-800 border-pink-200',
    Engineering: 'bg-purple-100 text-purple-800 border-purple-200',
    Product: 'bg-orange-100 text-orange-800 border-orange-200',
    Sales: 'bg-green-100 text-green-800 border-green-200',
    'Customer Support': 'bg-cyan-100 text-cyan-800 border-cyan-200',
};

export const STATUS_COLORS: Record<string, string> = {
    open: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    in_review: 'bg-blue-100 text-blue-800 border-blue-200',
    approved: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    merged: 'bg-purple-100 text-purple-800 border-purple-200',
};

export interface Section {
    role: string;
    content: {
        title: string;
        items: string[];
    };
}

export interface Version {
    id: string;
    commitMessage: string;
    content: string; // JSON string of Section[]
    author: string;
    createdAt: string;
}

export interface ChangeRequest {
    id: string;
    documentId: string;
    title: string;
    description: string;
    status: 'open' | 'in_review' | 'approved' | 'rejected' | 'merged';
    proposedContent: string; // JSON string of Section[]
    baseVersionId: string;
    author: string;
    createdAt: string;
    reviews?: Review[];
    document?: { title: string };
}

export interface Review {
    id: string;
    reviewer: string;
    action: 'approve' | 'reject' | 'comment';
    comment: string;
    createdAt: string;
}

export interface AuditLog {
    id: string;
    actor: string;
    action: string;
    createdAt: string;
}

export interface Document {
    id: string;
    title: string;
    description: string;
    roles: string; // JSON string of string[]
    updatedAt: string;
    createdAt: string;
    changeRequests?: ChangeRequest[];
    versions?: Version[];
    auditLogs?: AuditLog[];
    _count?: {
        versions: number;
    };
}

interface AppState {
    documents: Document[];
    searchQuery: string;
    roleFilter: string;
    currentView: 'dashboard' | 'newIdea' | 'document' | 'changeRequest' | 'changeRequests' | 'activity' | 'settings';
    selectedDocumentId: string | null;
    currentDocument: Document | null;
    selectedChangeRequestId: string | null;
    currentChangeRequest: ChangeRequest | null;
    isLoading: boolean;
    isGenerating: boolean;

    setDocuments: (docs: Document[]) => void;
    setSearchQuery: (query: string) => void;
    setRoleFilter: (role: string) => void;
    setCurrentView: (view: AppState['currentView']) => void;
    setSelectedDocumentId: (id: string | null) => void;
    setCurrentDocument: (doc: Document | null) => void;
    setSelectedChangeRequestId: (id: string | null) => void;
    setCurrentChangeRequest: (cr: ChangeRequest | null) => void;
    setIsLoading: (loading: boolean) => void;
    setIsGenerating: (generating: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
    documents: [],
    searchQuery: '',
    roleFilter: '',
    currentView: 'dashboard',
    selectedDocumentId: null,
    currentDocument: null,
    selectedChangeRequestId: null,
    currentChangeRequest: null,
    isLoading: false,
    isGenerating: false,

    setDocuments: (documents) => set({ documents }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setRoleFilter: (roleFilter) => set({ roleFilter }),
    setCurrentView: (currentView) => set({ currentView }),
    setSelectedDocumentId: (selectedDocumentId) => set({ selectedDocumentId }),
    setCurrentDocument: (currentDocument) => set({ currentDocument }),
    setSelectedChangeRequestId: (selectedChangeRequestId) => set({ selectedChangeRequestId }),
    setCurrentChangeRequest: (currentChangeRequest) => set({ currentChangeRequest }),
    setIsLoading: (isLoading) => set({ isLoading }),
    setIsGenerating: (isGenerating) => set({ isGenerating }),
}));
