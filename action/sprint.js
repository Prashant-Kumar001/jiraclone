"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function createSprint(projectId, data) {
  try {
    const { userId, orgId } = await auth();

    if (!userId) {
      throw new Error("User not authenticated");
    }

    if (!orgId) {
      throw new Error("Organization not found");
    }

    if (!projectId) {
      throw new Error("Project ID is required");
    }

    if (!data?.name) {
      throw new Error("Sprint name is required");
    }

    if (!data?.startDate || !data?.endDate) {
      throw new Error("Sprint dates are required");
    }

    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!project) {
      throw new Error("Project not found");
    }

    if (project.organizationId !== orgId) {
      throw new Error("You are not authorized to create a sprint");
    }

    const sprint = await prisma.sprint.create({
      data: {
        name: data.name,
        status: "PLANNED",
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        projectId: projectId,
      },
    });

    return {
      success: true,
      data: sprint,
    };
  } catch (error) {
    console.error("Create Sprint Error:", error);

    return {
      success: false,
      error: error?.message || "Something went wrong while creating sprint",
    };
  }
}

export async function updateSprint(sprintId, newStatus) {
  try {
    const { userId, orgId, orgRole } = await auth();

    if (!userId) {
      throw new Error("User not authenticated");
    }

    if (!orgId) {
      throw new Error("Organization not found");
    }

    if (!sprintId) {
      throw new Error("Sprint ID is required");
    }

    const sprint = await prisma.sprint.findUnique({
      where: {
        id: sprintId,
      },
      include: {
        project: true,
      },
    });

    if (!sprint) {
      throw new Error("Sprint not found");
    }


    if (sprint?.project.organizationId !== orgId) {
      throw new Error("You are not authorized to update this sprint");
    }

    if (!orgRole === "org:admin") {
      throw new Error("You are not authorized to update this sprint");
    }

    const startDate = new Date(sprint.startDate);
    const endDate = new Date(sprint.endDate);
    const now = new Date();

    if (newStatus === "ACTIVE" && (now < startDate || now > endDate)) {
      {
        throw new Error("Sprint is not active");
      }
    }

    if (newStatus === "COMPLETED" && sprint.status !== "ACTIVE") {
      {
        throw new Error("can not complete a sprint that is not active");
      }
    }

    const updatedSprint = await prisma.sprint.update({
      where: {
        id: sprintId,
      },
      data: {
        name: sprint.name,
        status: newStatus,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });

    return {
      success: true,
      sprint: updatedSprint,
    };
  } catch (error) {
    throw new Error(error?.message || "Something went wrong while updating sprint");
  }
}
