/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import SprintManger from "./sprint-manager";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import statuses from "@/data/statuses.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, X } from "lucide-react";
import CreateIssueDrawer from "./create-issue";
import useFetch from "@/hook/use-fetch";
import { getIssuesForSprint, updateIssueOrder } from "@/action/issue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BarLoader } from "react-spinners";
import IssueCard from "@/components/IssueCard";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";



const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function FilterBar({ issues, onFilterChange }) {
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [label, setLabel] = useState("");
  const [assignee, setAssignee] = useState("");

 
  const labels = useMemo(
    () => [...new Set((issues ?? []).map((i) => i.label).filter(Boolean))],
    [issues],
  );

  const assignees = useMemo(
    () => [
      ...new Map(
        (issues ?? [])
          .filter((i) => i.assignee)
          .map((i) => [i.assignee.id, i.assignee]),
      ).values(),
    ],
    [issues],
  );


  useEffect(() => {
    if (!issues) return;
    let result = issues;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((i) => i.title?.toLowerCase().includes(q));
    }
    if (priority) {
      result = result.filter((i) => i.priority === priority);
    }
    if (label) {
      result = result.filter((i) => i.label === label);
    }
    if (assignee) {
      result = result.filter((i) => i.assignee?.id === assignee);
    }

    onFilterChange(result);
  }, [issues, search, priority, label, assignee]);

  const hasActiveFilter = search || priority || label || assignee;

  const clearAll = () => {
    setSearch("");
    setPriority("");
    setLabel("");
    setAssignee("");
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mt-4">
      <div className="relative flex-1 min-w-45">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search issues…"
          className="pl-8"
        />
      </div>

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <option value="">All priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p.charAt(0) + p.slice(1).toLowerCase()}
          </option>
        ))}
      </select>

      {labels.length > 0 && (
        <select
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All labels</option>
          {labels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      )}

      {assignees.length > 0 && (
        <select
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All assignees</option>
          {assignees.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      )}

      {hasActiveFilter && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1">
          <X className="w-3.5 h-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}


const SprintCard = ({ sprints, projectid, orgid }) => {
  
  const [currentSprint, setCurrentSprint] = useState(
    sprints.find((spr) => spr.status === "ACTIVE") || sprints[0],
  );

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const handleAddIssue = (status) => {
    setSelectedStatus(status);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setTimeout(() => {
      document.body.style.overflow = "";
      document.body.style.pointerEvents = "";
      document.body.removeAttribute("data-scroll-locked");
    }, 300);
  };

  const {
    data: issues,
    loading,
    error,
    fetchData: getIssuesForSprints,
    setData: setIssues,
  } = useFetch(getIssuesForSprint);

  const [filteredIssues, setFilteredIssues] = useState([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (issues) setFilteredIssues(issues);
  }, [issues]);

  useEffect(() => {
    if (currentSprint?.id) {
      getIssuesForSprints(currentSprint.id);
    }
  }, [currentSprint?.id]);



 

  const handleIssueCreated = async () => {
    if (currentSprint?.id) {
      await getIssuesForSprints(currentSprint.id);
    }
  };

  const { loading: issueOrderLoading, fetchData: updateIssue } =
    useFetch(updateIssueOrder);

  const onDragEnd = async (result) => {
    if (!currentSprint) {
      toast.warning("No active sprint selected.");
      return;
    }
    if (currentSprint.status === "PLANNED") {
      toast.warning("You can't update issues in a PLANNED sprint");
      return;
    }
    if (currentSprint.status === "COMPLETED") {
      toast.warning("You can't update issues in a COMPLETED sprint");
      return;
    }

    const { destination, source } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const updatedIssues = [...filteredIssues];
    const columnIssues = updatedIssues.filter(
      (i) => i.status === source.droppableId,
    );
    const movedIssue = columnIssues[source.index];
    if (!movedIssue) return;

    const movedIssueIndex = updatedIssues.findIndex(
      (i) => i.id === movedIssue.id,
    );
    if (movedIssueIndex === -1) return;

    updatedIssues[movedIssueIndex] = {
      ...updatedIssues[movedIssueIndex],
      status: destination.droppableId,
    };

    setIssues(updatedIssues);

    const response = await updateIssue(updatedIssues);
    if (response?.error) {
      toast.error(response.error.message || "Something went wrong");
    } else if (response?.success) {
      toast.success("Issue updated successfully");
    }
  };

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error?.message || "Something went wrong"}
        </AlertDescription>
      </Alert>
    );
  }

  if (!sprints || sprints.length === 0) {
    return (
      <Alert>
        <AlertDescription>
          No sprints found. Create a sprint to get started.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div>
      <SprintManger
        sprint={currentSprint}
        setSprint={setCurrentSprint}
        sprints={sprints}
        projectid={projectid}
      />

      {(loading || issueOrderLoading) && (
        <BarLoader width="100%" color="#22c55e" />
      )}

      <FilterBar issues={issues} onFilterChange={setFilteredIssues} />

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-4">
          {statuses.map((column) => {
            const columnIssues =
              filteredIssues?.filter((issue) => issue.status === column.key) ||
              [];

            return (
              <Droppable key={column.key} droppableId={column.key}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`bg-muted rounded-2xl p-4 transition-colors ${
                      snapshot.isDraggingOver ? "bg-muted/80" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold">{column.name}</h4>
                      <span className="text-sm text-muted-foreground">
                        {columnIssues.length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {columnIssues.map((issue, index) => (
                        <Draggable
                          isDragDisabled={issueOrderLoading}
                          key={issue.id}
                          draggableId={String(issue.id)}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`transition-all ${
                                snapshot.isDragging
                                  ? "rotate-1 scale-[1.02]"
                                  : ""
                              }`}
                            >
                              <IssueCard
                                issue={issue}
                                onDelete={() =>
                                  getIssuesForSprints(currentSprint.id)
                                }
                                onUpdate={(updatedIssue) =>
                                  setIssues((prev) =>
                                    prev.map((i) =>
                                      i.id === updatedIssue.id
                                        ? updatedIssue
                                        : i,
                                    ),
                                  )
                                }
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}

                      {column.key === "TODO" &&
                        currentSprint?.status !== "COMPLETED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddIssue(column.key)}
                            className="w-full"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Create Issue
                          </Button>
                        )}

                      {columnIssues.length === 0 && (
                        <div className="text-sm text-center py-6 text-muted-foreground">
                          No issues
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>

      <CreateIssueDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        sprintId={currentSprint?.id}
        status={selectedStatus}
        projectId={projectid}
        onIssueCreated={handleIssueCreated}
        orgId={orgid}
      />
    </div>
  );
};

export default SprintCard;
