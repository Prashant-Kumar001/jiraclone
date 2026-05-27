"use client";

import React from "react";
import {
  OrganizationSwitcher,
  Show,
  useOrganization,
  useUser,
} from "@clerk/nextjs";
import { usePathname } from "next/navigation";

const OrgSwitcher = () => {
  const { isLoaded } = useOrganization();
  const { isLoaded: userIsLoaded } = useUser();
  const pathname = usePathname();
  if (!isLoaded || !userIsLoaded) return null;

  return (
    <Show when={"signed-in"}>
      <OrganizationSwitcher
      hidePersonal
        afterCreateOrganizationUrl={"/organization/:slug"}
        afterSelectOrganizationUrl={"/organization/:slug"}
      
        createOrganizationMode={
          pathname === "/onboarding" ? "navigation" : "modal"
        }
      />
    </Show>
  );
};

export default OrgSwitcher;
