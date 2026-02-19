"use client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IdeaCaptureForm } from "./idea-capture-form";

export interface NewIdeaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewIdeaDialog({ open, onOpenChange }: NewIdeaDialogProps) {
  const handleSuccess = () => {
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Capture a new idea</DialogTitle>
          <DialogDescription>
            Describe your raw idea, choose owners, generate a draft, then save it as a document.
          </DialogDescription>
        </DialogHeader>
        <IdeaCaptureForm
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </DialogContent>
    </Dialog>
  );
}
