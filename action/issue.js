"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function createIssue(projectId, params) {
  try {
    const { userId, orgId } = await auth();

    if (!userId) throw new Error("User not authenticated");
    if (!orgId) throw new Error("Organization not found");

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) throw new Error("Project not found");

    const lastIssue = await prisma.issue.findFirst({
      where: {
        projectId,
        status: params.status,
      },
      orderBy: {
        order: "desc",
      },
    });

    const newOrder = lastIssue ? lastIssue.order + 1 : 0;

    const issue = await prisma.issue.create({
      data: {
        title: params.title,
        description: params.description,
        status: params.status,
        projectId,
        priority: params.priority,
        sprintId: params.sprintId,
        reporterId: user.id,
        assigneeId: params.assigneeId || null,
        order: newOrder,
      },
      include: {
        reporter: true,
        assignee: true,
      },
    });

    return issue;
  } catch (error) {
    console.error("CREATE_ISSUE_ERROR:", error);
    throw new Error("Failed to create issue");
  }
}

export async function getIssuesForSprint(sprintId) {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  const issues = await prisma.issue.findMany({
    where: {
      sprintId,
    },
    orderBy: [
      {
        order: "asc",
      },
      {
        status: "asc",
      },
    ],
    include: {
      reporter: true,
      assignee: true,
    },
  });

  if (!issues) {
    throw new Error("Issues not found");
  }

  return issues;
}

export async function updateIssueOrder(updatedIssues) {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  await prisma.$transaction(async (prisma) => {
    for (const issue of updatedIssues) {
      await prisma.issue.update({
        where: { id: issue.id },
        data: {
          status: issue.status,
          order: issue.order,
        },
      });
    }
  });

  return { success: true };
}

export async function deleteIssue(issueId) {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const issue = await prisma.issue.findUnique({
    where: { id: issueId },
    include: { project: true },
  });

  if (!issue) {
    throw new Error("Issue not found");
  }

  if (
    issue.reporterId !== user.id &&
    !issue.project.adminIds.includes(user.id)
  ) {
    throw new Error("You don't have permission to delete this issue");
  }

  await prisma.issue.delete({ where: { id: issueId } });

  return { success: true };
}

export async function updateIssue(issueId, data) {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  try {
    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
      include: { project: true },
    });

    if (!issue) {
      throw new Error("Issue not found");
    }

    if (issue.project.organizationId !== orgId) {
      throw new Error("Unauthorized");
    }

    const updatedIssue = await prisma.issue.update({
      where: { id: issueId },
      data: {
        status: data.status,
        priority: data.priority,
      },
      include: {
        assignee: true,
        reporter: true,
      },
    });

    return updatedIssue;
  } catch (error) {
    throw new Error("Error updating issue: " + error.message);
  }
}

export async function getUserIssue(issueId) {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const issue = await prisma.issue.findMany({
    where: {
      OR: [{ reporterId: user.id }, { assigneeId: user.id }],
      project: {
        organizationId: orgId,
      },
    },
    include: {
      project: true,
      reporter: true,
      assignee: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!issue) {
    throw new Error("Issue not found");
  }

  return issue;
}
