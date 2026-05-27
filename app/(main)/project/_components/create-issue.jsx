"use client";

import React, { useEffect } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useFetch from "@/hook/use-fetch";
import { getOrganizationUser } from "@/action/org";
import { createIssue } from "@/action/issue";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarLoader } from "react-spinners";
import MDEditor from "@uiw/react-md-editor";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";


const issueSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  assigneeId: z.string().min(1, "Assignee is required"),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
});


const CreateIssueDrawer = ({
  isOpen,
  onClose,
  sprintId,
  status,
  projectId,
  onIssueCreated,
  orgId,
}) => {
  const form = useForm({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: "",
      assigneeId: "",
      description: "",
      priority: "MEDIUM",
    },
  });

  const {
    data,
    loading,
    error,
    fetchData: createIssues,
  } = useFetch(createIssue);

  const {
    data: users,
    loading: usersLoading,
    fetchData: getOrganizationUsers,
  } = useFetch(getOrganizationUser);

  useEffect(() => {
    if (isOpen && orgId) {
      getOrganizationUsers(orgId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, orgId]);

  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  useEffect(() => {
    if (data) {
      toast.success("Issue created successfully");
      form.reset();
      onIssueCreated?.();
      onClose?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const onSubmit = async (values) => {
    await createIssues(projectId, {
      title: values.title,
      assigneeId: values.assigneeId,
      description: values.description,
      priority: values.priority,
      sprintId,
      status,
    });
  };

  const handleCancel = () => {
    form.reset();
    onClose?.();
  };

  return (
    <Drawer direction="bottom" open={isOpen} onClose={onClose}>
      <DrawerContent className="max-h-[90dvh] flex flex-col">
        <DrawerHeader className="shrink-0">
          <DrawerTitle>Create issue</DrawerTitle>
          <DrawerDescription>Add a new issue to your sprint</DrawerDescription>
        </DrawerHeader>

        {usersLoading && <BarLoader width="100%" height={3} color="#22c55e" />}

        <form
          id="create-issue"
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto px-4"
        >
          <FieldGroup className="space-y-4 py-4">
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Title</FieldLabel>
                  <Input
                    {...field}
                    placeholder="Enter issue title"
                    autoComplete="off"
                  />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            <Controller
              name="assigneeId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Assignee</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select assignee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {users?.map((user) => (
                          <SelectItem
                            key={user.id}
                            value={user.id}
                            className="capitalize"
                          >
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Description</FieldLabel>
                  <MDEditor value={field.value} onChange={field.onChange} />

                  {field.value && (
                    <div className="mt-3 rounded-lg border border-border/60 bg-muted/30 p-3">
                      <p className="text-xs text-muted-foreground mb-2 font-medium">
                        Preview
                      </p>
                      <MDEditor.Markdown
                        source={field.value}
                        style={{
                          whiteSpace: "pre-wrap",
                          background: "transparent",
                          fontSize: "13px",
                        }}
                      />
                    </div>
                  )}

                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            <Controller
              name="priority"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Priority</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="URGENT">Urgent</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error?.message}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </form>

        <DrawerFooter className="shrink-0 border-t border-border/50 pt-4">
          <Button
            form="create-issue"
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? "Creating…" : "Create issue"}
          </Button>
          <Button variant="outline" onClick={handleCancel} className="w-full">
            Cancel
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default CreateIssueDrawer;
