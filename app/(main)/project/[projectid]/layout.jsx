import Loader from "@/components/loader";
import React, { Suspense } from "react";

const ProjectLayout = ({ children }) => {
  return (
    <div className="">
      <Suspense fallback={<Loader />}>{children}</Suspense>
    </div>
  );
};

export default ProjectLayout;
