"use server";

import prisma from "@/lib/prisma";
import { auth, clerkClient, useOrganization } from "@clerk/nextjs/server";

export const gettingOzonization = async (slug) => {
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

  const organization = await (
    await clerkClient()
  ).organizations.getOrganization({
    slug,
  });

  if (!organization) {
    throw new Error("Organization not found");
  }

  const { data } = await (
    await clerkClient()
  ).organizations.getOrganizationMembershipList({
    organizationId: organization.id,
  });

  const organizationMembership = data.find(
    (member) => member.publicUserData.userId === userId,
  );

  if (!organizationMembership) {
    return null;
  }

  return organization;
};

export const getTheOrgStacks = async (orgId) => {
  const { data } = await (
    await clerkClient()
  ).organizations.getOrganizationMembershipList({
    organizationId: orgId,
  });

  const stacks = await prisma.project.findMany({
    where: {
      organizationId: orgId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!stacks) {
    throw new Error("Stacks not found");
  }
  if (stacks.length === 0) {
    return null;
  }
  const orgStacks = {
    total_projects: stacks.length,
    issues: 0,
    total_users: data,
  };

  return orgStacks;
};

export const getOrganizationUser = async (orgId) => {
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

  const { data } = await (
    await clerkClient()
  ).organizations.getOrganizationMembershipList({
    organizationId: orgId,
  });

  const userIds = data.map((member) => member.publicUserData.userId);

  const users = await prisma.user.findMany({
    where: {
      clerkUserId: {
        in: userIds,
      },
    },
  });

  return users;
};
