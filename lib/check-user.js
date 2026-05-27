import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function checkUser() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return null; 
    }

    const clerkUser = await currentUser();

    if (!clerkUser) {
      return null;
    }

    
    let user = await prisma.user.findUnique({
      where: {
        clerkUserId: userId,
      },
    });

    
    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkUserId: userId,
          email: clerkUser.emailAddresses[0]?.emailAddress,
          name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`,
          imageUrl: clerkUser.imageUrl,
        },
      });
    }

    
    else {
      user = await prisma.user.update({
        where: { clerkUserId: userId },
        data: {
          email: clerkUser.emailAddresses[0]?.emailAddress,
          name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`,
          imageUrl: clerkUser.imageUrl,
        },
      });
    }

    return user;
  } catch (error) {
    console.error("Error in checkUser:", error);
    return null;
  }
}
