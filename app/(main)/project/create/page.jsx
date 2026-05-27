"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateProject } from "@/action/project";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useOrganization, useUser } from "@clerk/nextjs";
import OrgSwitcher from "@/components/orgSwitcher";
import { Loader2, Sparkles } from "lucide-react";
import projectSchema from "@/lib/projectSchema";
import useFetch from "@/hook/use-fetch";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const CreateProjectPage = () => {
  const { isLoaded: orgLoaded, membership } = useOrganization();
  const { isLoaded: userLoaded } = useUser();
  const router = useRouter();

  const isAdmin = membership?.role === "org:admin";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(projectSchema),
  });

  const { data, loading, error, fetchData } = useFetch(CreateProject);

  useEffect(() => {
    if (data?.project) {
      reset();
      toast.success("Project created successfully");
      router.push(`/project/${data?.project.id}`);
    }
  }, [data, loading, reset, router]);

  const onSubmit = async (data) => {
    fetchData(data);
  };

  if (!orgLoaded || !userLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-6 h-6" />
      </div>
    );
  }

  if (!membership) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-linear-to-br from-muted/40 to-muted">
        <Card className="max-w-lg w-full backdrop-blur-xl bg-white/70">
          <CardHeader>
            <CardTitle>Select Organization</CardTitle>
          </CardHeader>
          <CardContent>
            <OrgSwitcher />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className=" pt-10 pb-20 flex items-center justify-center  bg-linear-to-br from-muted/40 to-muted">
        <Card className="max-w-lg w-full backdrop-blur-xl ">
          <CardHeader>
            <CardTitle>Not Authorized</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Only admins can create projects.
            </p>
            <OrgSwitcher />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className=" flex items-center justify-center p-6 bg-linear-to-br from-background via-muted/40 to-background">
      <Card className="w-full max-w-xl shadow-2xl border-0 bg-white/80 backdrop-blur-xl">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-semibold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Create New Project
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Organize your work with a clean, structured project.
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            <div className="space-y-1.5">
              <Label>Project Name</Label>
              <Input
                placeholder="e.g. Marketing Platform"
                {...register("name")}
                className="focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

           
            <div className="space-y-1.5">
              <Label>Project Key</Label>
              <Input
                placeholder="e.g. MKT"
                {...register("key")}
                onChange={(e) => setValue("key", e.target.value.toUpperCase())}
                className="tracking-widest uppercase"
              />
              {errors.key && (
                <p className="text-xs text-red-500">{errors.key.message}</p>
              )}
            </div>

           
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                placeholder="What is this project about?"
                {...register("description")}
                className="resize-none"
              />
              {errors.description && (
                <p className="text-xs text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-base flex items-center justify-center gap-2"
              disabled={isSubmitting || loading}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting || loading
                ? "Creating Project..."
                : "Create Project"}
            </Button>

            {
              // @ts-ignore
              error && (
                <div className="rounded-lg bg-red-100 text-red-700 px-4 py-2 text-sm">
                  {error?.message}
                </div>
              )
            }
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateProjectPage;
