"use client";

import React, { useEffect, useState, useTransition } from "react";
import useFetch from "@/hook/use-fetch";
import { useRouter } from "next/navigation";

import { Loader2, Settings, Trash2, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useOrganization } from "@clerk/nextjs";
import { changeProjectName, deleteProject } from "@/action/project";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const SettingProject = ({ id, initialName }) => {
  const { membership } = useOrganization();

  const router = useRouter();

  const isAdmin = membership?.role === "org:admin";

  const [open, setOpen] = useState(false);

  const [name, setName] = useState(initialName);

  const [pending, startTransition] = useTransition();

  const handleUpdate = () => {
    startTransition(async () => {
      try {
        await changeProjectName(id, name);
        toast.success("Project name updated");

        setOpen(false);

        router.refresh();
      } catch (err) {
        toast.error("Failed to update project");
      }
    });
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="icon" variant="outline">
            <Settings className="h-4 w-4" />
          </Button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>Project Settings</DialogTitle>
          </DialogHeader>
          <DialogDescription></DialogDescription>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Project Name</Label>

              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter project name"
              />
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleUpdate} disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Pencil className="mr-2 h-4 w-4" />
                  Update Name
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SettingProject;
