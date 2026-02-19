"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useGenerateDraft } from "../hooks/useGenerateDraft";
import { useCreateDocument } from "@/features/documents/hooks/useCreateDocument";
import { cn } from "@/lib/utils";
import { useRolesStore } from "@/lib/roles-store";

const formSchema = z.object({
  idea: z.string().min(10, "Describe your idea in at least 10 characters"),
  roles: z.string().min(1, "Select at least one role"),
});

type FormValues = z.infer<typeof formSchema>;

export interface IdeaCaptureFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  className?: string;
}

export function IdeaCaptureForm({
  onSuccess,
  onCancel,
  className,
}: IdeaCaptureFormProps) {
  const availableRoles = useRolesStore((state) => state.roles);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [draft, setDraft] = useState<{
    title: string;
    description: string;
    content: string;
    roles: string;
  } | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { idea: "", roles: "" },
  });

  const { mutate: generateDraft, isPending: isGenerating } = useGenerateDraft(
    (data) => setDraft(data),
    () => {}
  );

  const { mutate: createDocument, isPending: isCreating } = useCreateDocument(
    (id) => {
      onSuccess?.();
      form.reset();
      setDraft(null);
      setSelectedRoles([]);
    },
    () => {}
  );

  const toggleRole = (role: string) => {
    const next = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role];
    setSelectedRoles(next);
    form.setValue("roles", next.length > 0 ? next.join(",") : "", {
      shouldValidate: true,
    });
  };

  const onGenerate = form.handleSubmit((values) => {
    if (selectedRoles.length === 0) {
      form.setError("roles", { message: "Select at least one role" });
      return;
    }
    generateDraft({ idea: values.idea, roles: selectedRoles });
  });

  const onSaveDocument = () => {
    if (!draft) return;
    createDocument({
      title: draft.title,
      description: draft.description,
      roles: draft.roles,
      initialContent: draft.content,
      author: "Current user",
      commitMessage: "Initial draft from idea",
    });
  };

  const isPending = isGenerating || isCreating;

  return (
    <div className={cn("space-y-6", className)}>
      <Form {...form}>
        <form onSubmit={onGenerate} className="space-y-4">
          <FormField
            control={form.control}
            name="idea"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Raw idea</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe your idea in a few sentences..."
                    className="min-h-[120px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roles"
            render={() => (
              <FormItem>
                <FormLabel>Roles that will own this doc</FormLabel>
                <FormControl>
                  <div className="flex flex-wrap gap-2">
                    {availableRoles.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => toggleRole(role)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-sm transition-colors",
                          selectedRoles.includes(role)
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-muted/50 hover:bg-muted"
                        )}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-2">
            <Button type="submit" disabled={isGenerating}>
              {isGenerating ? "Generating…" : "Generate draft"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Form>

      {draft && (
        <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
          <h3 className="font-semibold">Generated draft</h3>
          <p className="text-sm text-muted-foreground">{draft.description}</p>
          <div className="max-h-[200px] overflow-y-auto rounded bg-background p-3 text-sm whitespace-pre-wrap">
            {draft.content}
          </div>
          <div className="flex gap-2">
            <Button
              onClick={onSaveDocument}
              disabled={isCreating}
            >
              {isCreating ? "Creating…" : "Save as document"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDraft(null)}
            >
              Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
