"use client";

import React from "react";
import {
  AlertCircle,
  ArrowUp,
  Clock3,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { useRouter } from "next/navigation";
import IssueDialog from "./IssueDialog";



const priorityConfig = {
  LOW: {
    label: "Low",
    className:
      "text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-800",
    icon: <ArrowUp className="w-3 h-3 rotate-180" />,
  },
  MEDIUM: {
    label: "Medium",
    className:
      "text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/40 dark:border-amber-800",
    icon: <Clock3 className="w-3 h-3" />,
  },
  HIGH: {
    label: "High",
    className:
      "text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/40 dark:border-rose-800",
    icon: <AlertCircle className="w-3 h-3" />,
  },
  // BUG FIX 1: URGENT was missing — fell back to MEDIUM silently
  URGENT: {
    label: "Urgent",
    className:
      "text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/40 dark:border-purple-800",
    icon: <ShieldAlert className="w-3 h-3" />,
  },
};

const statusConfig = {
  TODO: {
    dot: "bg-slate-400 dark:bg-slate-500",
    label: "To do",
  },
  IN_PROGRESS: {
    dot: "bg-blue-500",
    label: "In progress",
  },
  IN_REVIEW: {
    dot: "bg-amber-500",
    label: "In review",
  },
  DONE: {
    dot: "bg-emerald-500",
    label: "Done",
  },
};



function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

function shortId(id) {
  return `#${String(id ?? "").slice(-6)}`;
}



const IssueCard = ({ issue, showStatus = false, onDelete, onUpdate }) => {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const router = useRouter();

  const priority = priorityConfig[issue?.priority] ?? priorityConfig.MEDIUM;
  const status = statusConfig[issue?.status] ?? statusConfig.TODO;


  const onDeleteHandler = (...params) => {
    onDelete?.(...params);
    router.refresh();
  };

  const onUpdateHandler = (...params) => {
    onUpdate?.(...params);
    router.refresh();
  };

  return (
    <>
      <Card
        onClick={() => setIsDialogOpen(true)}
        className="group cursor-pointer bg-card border border-border/60 hover:border-border hover:shadow-sm transition-all duration-150 rounded-xl p-0 overflow-hidden"
      >
        <div
          className={`h-0.5 w-full ${
            issue?.priority === "LOW"
              ? "bg-emerald-500"
              : issue?.priority === "MEDIUM"
                ? "bg-amber-500"
                : issue?.priority === "HIGH"
                  ? "bg-rose-500"
                  : issue?.priority === "URGENT"
                    ? "bg-purple-600"
                    : "bg-slate-300"
          }`}
        />

        <div className="p-4">
          <div className="flex items-start justify-between gap-3 mb-1">
            <h3 className="text-sm font-medium leading-snug text-card-foreground line-clamp-2 group-hover:text-foreground transition-colors">
              {issue?.title}
            </h3>
            {showStatus && (
              <span
                className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${status.dot}`}
                title={status.label}
              />
            )}
          </div>

          {issue?.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 mb-3">
              {issue.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-3">
            <Badge
              variant="outline"
              className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${priority.className}`}
            >
              {priority.icon}
              {priority.label}
            </Badge>

            {issue?.assignee && (
              <Avatar className="w-6 h-6 ring-1 ring-border">
                <AvatarImage
                  src={issue.assignee.imageUrl}
                  alt={issue.assignee.name}
                />
                <AvatarFallback className="text-[10px] bg-muted text-muted-foreground">
                  {getInitials(issue.assignee.name)}
                </AvatarFallback>
              </Avatar>
            )}
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
            <span className="text-[11px] font-mono text-muted-foreground">
              {shortId(issue?.id)}
            </span>

            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              <span>{status.label}</span>
              {issue?.label && (
                <>
                  <span className="text-border">·</span>
                  <span className="capitalize">{issue.label}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      {isDialogOpen && (
        <IssueDialog
          isDialogOpen={isDialogOpen}
          issue={issue}
          onClose={() => setIsDialogOpen(false)}
          onDelete={onDeleteHandler}
          onUpdate={onUpdateHandler}
        />
      )}
    </>
  );
};

export default IssueCard;
