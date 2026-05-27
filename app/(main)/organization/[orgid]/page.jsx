import { getTheOrgStacks, gettingOzonization } from "@/action/org";
import OrgSwitcher from "@/components/orgSwitcher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FolderKanban, Users } from "lucide-react";
import ProjectList from "../_components/project-list";
import UserIssue from "../_components/user-issue";
import { auth } from "@clerk/nextjs/server";

const Onboarding = async ({ params }) => {
  const { orgid } = await params;
  const { userId } = await auth();

  if (!orgid) {
    return (
      <div className="flex h-screen items-center justify-center text-lg">
        Organization not found
      </div>
    );
  }

  const organization = await gettingOzonization(orgid);
  const orgStacks = await getTheOrgStacks(organization.id);


  if (!organization) {
    return (
      <div className="flex h-screen items-center justify-center text-lg">
        Organization not found
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback>
                {organization.name?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">
                {organization.name}&apos;s Workspace
              </h1>
              <p className="text-muted-foreground text-sm">
                Manage projects and team collaboration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <OrgSwitcher />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Total Projects
              </CardTitle>
              <FolderKanban className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {orgStacks?.total_projects}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Team Members
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {orgStacks?.total_users?.length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="projects" className="space-y-4">
          <TabsList>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="issues">My Issues</TabsTrigger>
          </TabsList>

          <TabsContent value="projects">
            <ProjectList orgId={organization.id} />
          </TabsContent>

          <TabsContent value="issues">
            <UserIssue userId={userId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Onboarding;
