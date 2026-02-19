import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Settings,
  Shield,
  HelpCircle,
  FileText,
  MessageSquare,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_ROLES, useRolesStore } from "@/lib/roles-store";

export function SettingsView() {
  const roles = useRolesStore((state) => state.roles);
  const addRole = useRolesStore((state) => state.addRole);
  const removeRole = useRolesStore((state) => state.removeRole);
  const resetRoles = useRolesStore((state) => state.resetRoles);

  const [newRole, setNewRole] = useState("");

  const handleAddRole = () => {
    const result = addRole(newRole);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setNewRole("");
    toast.success("Role added");
  };

  const handleRemoveRole = (role: string) => {
    const result = removeRole(role);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Role removed");
  };

  return (
    <div className="p-6 max-w-full mx-auto ml-12 lg:ml-0">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your preferences and configuration
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Role Management
            </CardTitle>
            <CardDescription>
              Add or remove business roles used for document generation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add a role (e.g. Finance, Data Analyst)"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddRole();
                  }
                }}
              />
              <Button type="button" onClick={handleAddRole}>
                <Plus className="h-4 w-4 mr-2" />
                Add Role
              </Button>
            </div>

            <div className="rounded-md border p-3">
              <p className="text-sm font-medium mb-3">Current roles</p>
              <div className="flex flex-wrap gap-2">
                {roles.map((role) => (
                  <Badge key={role} variant="outline" className="gap-1 pl-2 pr-1 py-1">
                    <span>{role}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRole(role)}
                      className="inline-flex h-5 w-5 items-center justify-center rounded hover:bg-muted"
                      aria-label={`Remove ${role}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border border-dashed p-3">
              <div>
                <p className="font-medium">Reset to defaults</p>
                <p className="text-sm text-muted-foreground">
                  Restore the original {DEFAULT_ROLES.length} roles.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetRoles();
                  toast.success("Roles reset to defaults");
                }}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security
            </CardTitle>
            <CardDescription>
              Manage security settings and access control
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Authentication</p>
                <p className="text-sm text-muted-foreground">
                  Currently using guest mode
                </p>
              </div>
              <Button variant="outline">Guest Mode</Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Audit Log Retention</p>
                <p className="text-sm text-muted-foreground">
                  How long to keep activity records
                </p>
              </div>
              <Button variant="outline">90 days</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Help & Support
            </CardTitle>
            <CardDescription>
              Get help with using Documentation Hub
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-dashed">
                <CardContent className="pt-6 text-center">
                  <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-medium">Documentation</p>
                  <p className="text-sm text-muted-foreground">Read the guides</p>
                </CardContent>
              </Card>
              <Card className="border-dashed">
                <CardContent className="pt-6 text-center">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-medium">Feedback</p>
                  <p className="text-sm text-muted-foreground">
                    Send us your thoughts
                  </p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
