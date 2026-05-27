import { getProject } from "@/action/project";
import SettingsClient from "./_components/SettingsClient";
import { Suspense } from "react";

const Setting = async ({ params }) => {
  const { projectid } = await params;

  if (!projectid) return null;

  const project = await getProject(projectid);

  return (
    <Suspense fallback={<div>Loading...</div>}>
      {" "}
      <SettingsClient project={project} />
    </Suspense>
  );
};

export default Setting;
