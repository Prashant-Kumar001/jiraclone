"use client";

import { useOrganization, useUser } from "@clerk/nextjs";
import React from "react";
import { Loader2 } from "lucide-react";

const UserLoader = () => {
  const { isLoaded } = useOrganization();
  const { isLoaded: userIsLoaded } = useUser();

  if (!isLoaded || !userIsLoaded) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 z-50  flex flex-col items-center justify-center bg-linear-to-br from-background via-muted/40 to-background">
        <div className="flex flex-col items-center gap-4 px-6 py-8 rounded-2xl  backdrop-blur-xl shadow-xl border">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />

          <div className="text-center space-y-1">
            <p className="text-sm font-medium">Preparing your workspace</p>
            <p className="text-xs text-muted-foreground">
              Loading user & organization...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default UserLoader;
