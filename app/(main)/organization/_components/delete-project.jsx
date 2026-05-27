"use client";

import { deleteProject } from "@/action/project";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import useFetch from "@/hook/use-fetch";
import { useOrganization } from "@clerk/nextjs";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { toast } from "sonner";

const DeleteProjectButton = ({ id }) => {
  const { membership } = useOrganization();
  const router = useRouter();
  const isAdmin = membership?.role === "org:admin";
  const { data, loading, error, fetchData } = useFetch(deleteProject);

  const handleDelete = () => {
    fetchData(id);
  };

  useEffect(() => {
    if (data?.success) {
      toast.success("Project deleted successfully");
      router.refresh();
    }
  }, [data, router]);

  if (!isAdmin) {
    return null;
  }

  

  return (
    <div className="flex items-center gap-2">
      <Button
      size="sm"
        disabled={loading}
        onClick={handleDelete}
        variant="destructive"
        className={`${loading ? "animate-pulse" : ""}`}
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="mr-2 h-4 w-4" />
        )}
        {loading ? "Deleting..." : "Delete Project"}
      </Button>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error?.message}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default DeleteProjectButton;
