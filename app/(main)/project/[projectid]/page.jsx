"use server";

import { getProject } from "@/action/project";

import { FolderKanban } from "lucide-react";

import React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import { Separator } from "@/components/ui/separator";
import SprintCreation from "../_components/sprintCreation";
import SprintCard from "../_components/sprint-card";

const ProjectPage = async ({ params }) => {
  const { projectid } = await params;

  const project = await getProject(projectid);

  if (!project) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center p-10">
            <p className="text-lg font-semibold">Project not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen  md:p-6 ">
      <div className=" space-y-6">
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="p-8">
            <SprintCreation
              projectTitle={project.name}
              projectId={project.id}
              projectKey={project.key}
              sprintKey={project.sprints?.length + 1}
            />
            <div className="flex flex-col gap-6 mt-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-4">
                <Badge
                  variant="secondary"
                  className="flex w-fit items-center gap-2 px-3 py-1"
                >
                  <FolderKanban className="h-4 w-4" />
                  Project Overview
                </Badge>

                <div>
                  <h1 className="text-4xl font-bold tracking-tight">
                    {project.name}
                  </h1>

                  <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">
                    {project.description}
                  </p>
                </div>
              </div>

              <Card className="min-w-55 border-primary bg-primary text-primary-foreground">
                <CardContent className="md:p-6">
                  <p className="text-sm opacity-80">Project Key</p>

                  <h2 className="mt-2 text-4xl font-bold tracking-wide">
                    {project.key}
                  </h2>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-2xl">Sprints</CardTitle>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage and track project sprints
              </p>
            </div>
          </CardHeader>

          <Separator />

          <CardContent>
            <SprintCard
              sprints={project.sprints}
              projectid={project.id}
              orgid={project.organizationId}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProjectPage;
