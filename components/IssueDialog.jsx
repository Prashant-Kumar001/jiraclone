"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "./ui/button";
import {
  AlertCircle,
  ArrowUp,
  Clock3,
  ExternalLink,
  ShieldAlert,
  Trash2,
  Save,
} from "lucide-react";
import { useOrganization, UserButton, useUser } from "@clerk/nextjs";
import useFetch from "@/hook/use-fetch";
import { deleteIssue, updateIssue } from "@/action/issue";
import { BarLoader } from "react-spinners";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import statuses from "@/data/statuses.json";
import MDEditor from "@uiw/react-md-editor";
import { AvatarFallback, AvatarImage, Avatar } from "./ui/avatar";

const priorityConfig = [
  {
    name: "Low",
    key: "LOW",
    icon: <ArrowUp className="w-3 h-3 rotate-180" />,
    className:
      "text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-800",
  },
  {
    name: "Medium",
    key: "MEDIUM",
    icon: <Clock3 className="w-3 h-3" />,
    className:
      "text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/40 dark:border-amber-800",
  },
  {
    name: "High",
    key: "HIGH",
    icon: <AlertCircle className="w-3 h-3" />,
    className:
      "text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/40 dark:border-rose-800",
  },
  {
    name: "Urgent",
    key: "URGENT",
    icon: <ShieldAlert className="w-3 h-3" />,
    className:
      "text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/40 dark:border-purple-800",
  },
];

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

function UserRow({ label, user }) {
  if (!user) return null;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-16 shrink-0">
        {label}
      </span>
      <div className="flex items-center gap-2">
        {user.imageUrl && (
          <Avatar>
            <AvatarImage src={user.imageUrl} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
        )}
        <span className="text-sm text-foreground">{user.name}</span>
      </div>
    </div>
  );
}

const IssueDialog = ({ issue, isDialogOpen, onDelete, onUpdate, onClose }) => {
  const pathname = usePathname();
  const router = useRouter();
  const isProjectPage = pathname.includes("/project");

  const [status, setStatus] = useState(issue?.status);
  const [priority, setPriority] = useState(issue?.priority);

  const { user } = useUser();
  const { membership } = useOrganization();

  const canChange =
    user?.id === issue?.reporter?.clerkUserId ||
    membership?.role === "org:admin";

  const {
    loading: isDeleting,
    error: deleteError,
    data: deleteData,
    fetchData: deleteIssueHandler,
  } = useFetch(deleteIssue);

  const {
    loading: isUpdating,
    error: updateError,
    data: updateData,
    fetchData: updateIssueHandler,
  } = useFetch(updateIssue);

  const handleDelete = async () => {
    await deleteIssueHandler(issue?.id);
  };

  const handleStatusChange = async (newStatus) => {
    setStatus(newStatus);
    await updateIssueHandler(issue?.id, { status: newStatus, priority });
  };

  const handlePriorityChange = async (newPriority) => {
    setPriority(newPriority);
    await updateIssueHandler(issue?.id, { status, priority: newPriority });
  };

  const handleSave = async () => {
    await updateIssueHandler(issue?.id, { status, priority });
  };

  useEffect(() => {
    if (deleteData?.success) {
      onDelete?.();
      onClose?.();
    }
    if (updateData) {
      onUpdate?.(updateData);
    }
    // BUG FIX 5: onClose and onDelete were in the dep array but are callbacks
    // that typically get recreated on every parent render — this caused the
    // effect to re-fire on every render even without data changes. Stable
    // data values are the only real deps here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleteData, updateData]);

  const currentPriority = priorityConfig.find((p) => p.key === priority);

  return (
    <Dialog open={isDialogOpen} onOpenChange={onClose}>
      <DialogContent
       
        aria-describedby="issue-dialog-desc"
      >
        <DialogDescription></DialogDescription>
        <DialogHeader className="space-y-1">
          <div className="flex items-start justify-between gap-2 pr-6">
            <DialogTitle className="text-base font-medium leading-snug">
              {issue?.title}
            </DialogTitle>
            {!isProjectPage && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  router.push(
                    `/project/${issue?.projectId}?sprint=${issue?.sprintId}`,
                  )
                }
                title="Go to project"
                className="shrink-0 h-7 w-7"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>

          <p id="issue-dialog-desc" className="sr-only">
            Issue details dialog for {issue?.title}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <span className="font-mono text-[11px] text-muted-foreground">
              #{String(issue?.id ?? "").slice(-6)}
            </span>
            {currentPriority && (
              <Badge
                variant="outline"
                className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border font-medium ${currentPriority.className}`}
              >
                {currentPriority.icon}
                {currentPriority.name}
              </Badge>
            )}
          </div>
        </DialogHeader>

        {(isDeleting || isUpdating) && (
          <BarLoader color="#3b82f6" width="100%" />
        )}

        <div className="space-y-5 mt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground font-medium">
                Status
              </label>
              <Select value={status} onValueChange={handleStatusChange}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {statuses.map((s) => (
                      <SelectItem key={s.key} value={s.key}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground font-medium">
                Priority
              </label>
              <Select
                value={priority}
                onValueChange={handlePriorityChange}
                disabled={!canChange}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {priorityConfig.map((p) => (
                      <SelectItem key={p.key} value={p.key}>
                        <span className="flex items-center gap-1.5">
                          {p.icon}
                          {p.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          {issue?.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-medium text-muted-foreground">
                Description
              </h4>
              <div className="rounded-lg  border border-border/60 bg-muted/30 p-3">
                <MDEditor.Markdown
                  source={issue.description}
                  className="no-scrollbar max-h-50 overflow-y-auto"
                  style={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "break-word",
                    background: "transparent",
                    fontSize: "13px",
                    overflow: "scroll",
                  }}
                />
              </div>
            </div>
          )}

          <div className="space-y-2 rounded-lg border border-border/60 bg-muted/20 p-3">
            <UserRow label="Assignee" user={issue?.assignee} />
            <UserRow label="Reporter" user={issue?.reporter} />
          </div>

          {deleteError && (
            <p className="text-xs text-destructive">{deleteError.message}</p>
          )}
          {updateError && (
            <p className="text-xs text-destructive">{updateError.message}</p>
          )}

          {deleteData?.success && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Issue deleted successfully.
            </p>
          )}
          {updateData && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Issue updated successfully.
            </p>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-border/50">
            <div>
              {canChange && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {isDeleting ? "Deleting…" : "Delete"}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              {canChange && (
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isUpdating ? "Saving…" : "Save"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IssueDialog;
