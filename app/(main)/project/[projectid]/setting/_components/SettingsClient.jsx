"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeProjectName } from "@/action/project";



const SettingsClient = ({ project }) => {
  const [name, setName] = useState(project.name);

  const [pending, startTransition] = useTransition();

  const router = useRouter();

  const handleUpdate = () => {
    startTransition(async () => {
      await changeProjectName(project.id, name);

      router.refresh();
    });
  };

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} />

      <button onClick={handleUpdate} disabled={pending}>
        {pending ? "Updating..." : "Update"}
      </button>
    </div>
  );
};

export default SettingsClient;
