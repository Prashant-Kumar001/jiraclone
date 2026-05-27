"use server";

import prisma from "@/lib/prisma";
import { clerkClient } from "@clerk/nextjs/server";
import { auth } from "@clerk/nextjs/server";

export const CreateProject = async (params) => {
  const { userId, orgId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  if (!orgId) {
    throw new Error("Organization not found");
  }

  const { data } = await (
    await clerkClient()
  ).organizations.getOrganizationMembershipList({
    organizationId: orgId,
  });

  const organizationMembership = data.find(
    (member) => member.publicUserData.userId === userId,
  );

  if (
    !organizationMembership ||
    !organizationMembership?.role === "org:admin"
  ) {
    throw new Error("You are not authorized to create a project");
  }

  try {
    const project = await prisma.project.create({
      data: {
        name: params.name,
        key: params.key,
        description: params.description,
        organizationId: orgId,
      },
    });

    return {
      success: true,
      project,
    };
  } catch (error) {
    throw new Error("Error creating project " + error.message);
  }
};

export async function getUserProjects(orgId) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  const user = await prisma.user.findUnique({
    where: {
      clerkUserId: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const projects = await prisma.project.findMany({
    where: {
      organizationId: orgId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return projects;
}

export async function deleteProject(id) {
  try {
    const { userId, orgId, orgRole } = await auth();

    if (!userId) {
      throw new Error("User not authenticated");
    }

    if (!orgId) {
      throw new Error("Organization not found");
    }

    if (!orgRole === "org:admin") {
      throw new Error("You are not authorized to delete a project");
    }

    const project = await prisma.project.findUnique({
      where: {
        id,
      },
    });

    if (!project || project.organizationId !== orgId) {
      throw new Error(
        "Project not found or you are not authorized to delete this project",
      );
    }

    await prisma.project.delete({
      where: {
        id,
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    throw new Error("Error deleting project " + error.message);
  }
}

export async function getProject(id) {
  try {
    if (!id) {
      throw new Error("Project not found");
    }

    const { userId, orgId } = await auth();

    if (!userId) {
      throw new Error("User not authenticated");
    }

    if (!orgId) {
      throw new Error("Organization not found");
    }

    const project = await prisma.project.findUnique({
      where: {
        id,
      },
      include: {
        sprints: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!project) {
      throw new Error("Project not found");
    }

    if (project.organizationId !== orgId) {
      throw new Error("You are not authorized to view this project");
    }

    return project;
  } catch (error) {
    throw new Error("Error getting project " + error.message);
  }
}

export async function changeProjectName(id, newName) {
  try {
    const { userId, orgId } = await auth();

    if (!userId) {
      throw new Error("User not authenticated");
    }

    if (!orgId) {
      throw new Error("Organization not found");
    }

    if (!id || !newName) {
      throw new Error("Project id and name are required");
    }

    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new Error("Project not found");
    }

    if (project.organizationId !== orgId) {
      throw new Error("You are not authorized to update this project");
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        name: newName.trim(),
      },
    });

    return updatedProject;
  } catch (error) {
    console.error("changeProjectName error:", error);

    throw new Error(
      error instanceof Error ? error.message : "Error changing project name",
    );
  }
}
