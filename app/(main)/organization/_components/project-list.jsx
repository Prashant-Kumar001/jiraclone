"use server";

import React, { Suspense } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/card";
import { getUserProjects } from "@/action/project";
import { FolderPlus, View } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import Link from "next/link";
import DeleteProjectButton from "./delete-project";
import SettingProject from "./setting-project";

const ProjectList = async ({ orgId }) => {
  const project = await getUserProjects(orgId);



if (!project || project.length === 0) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] text-center space-y-4">
      
      <div className="p-4 rounded-full bg-muted">
        <FolderPlus className="w-8 h-8 text-muted-foreground" />
      </div>

      
      <h2 className="text-xl font-semibold">No projects yet</h2>

      
      <p className="text-sm text-muted-foreground max-w-sm">
        You haven’t created any projects. Start by creating your first project
        to organize your work.
      </p>

      
      <Link href="/project/create?id=new">
        <Button className="mt-2">Create Project</Button>
      </Link>
    </div>
  );
}

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="grid md:grid-cols-2 grid-1 gap-2">
        {project.map((project) => (
          <Card key={project.id} className="group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base">{project.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {project.description.length > 30
                  ? project.description.slice(0, 30) + "..."
                  : project.description}
              </p>
            </CardContent>
            <CardFooter className="flex items-center gap-1">
              <Link href={`/project/${project.id}`}>
                <Button size="sm" variant="outline">
                  <View className="mr-2 h-4 w-4" /> View Project
                </Button>
              </Link>
              <DeleteProjectButton id={project.id} />
              <SettingProject id={project.id}  initialName={project.name} />
            </CardFooter>
          </Card>
        ))}
      </div>
    </Suspense>
  );
};

export default ProjectList;
