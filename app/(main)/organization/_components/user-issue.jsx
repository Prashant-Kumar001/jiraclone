import React, { Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import IssueCard from "@/components/IssueCard";
import { getUserIssue } from "@/action/issue";

const UserIssue = async ({ userId }) => {
  if (!userId) return null;

  const issues = await getUserIssue(userId);
  if (!issues?.length) return null;

  const assignedIssues = issues.filter(
    (issue) => issue.assignee?.clerkUserId === userId,
  );
  const reportedIssues = issues.filter(
    (issue) => issue.reporter?.clerkUserId === userId,
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Issues</h1>

      <Tabs defaultValue="assigned" className="w-full">
        <TabsList>
          <TabsTrigger value="assigned">
            Assigned to You ({assignedIssues.length})
          </TabsTrigger>
          <TabsTrigger value="reported">
            Reported by You ({reportedIssues.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assigned">
          <Suspense fallback={<div>Loading...</div>}>
          {assignedIssues.length ? (
            <IssueGrid issues={assignedIssues} />
          ) : (
            <p className="text-muted-foreground text-sm mt-4">
              No issues assigned to you.
            </p>
          )}
          </Suspense>
        </TabsContent>

        <TabsContent value="reported">
          <Suspense fallback={<div>Loading...</div>}>
          {reportedIssues.length ? (
            <IssueGrid issues={reportedIssues} />
          ) : (
            <p className="text-muted-foreground text-sm mt-4">
              No issues reported by you.
            </p>
          )}
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
};

function IssueGrid({ issues }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
      {issues.map((issue) => (
        <IssueCard key={issue.id} issue={issue} showStatus />
      ))}
    </div>
  );
}

export default UserIssue;
