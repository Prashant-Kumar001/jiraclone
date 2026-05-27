"use client";

import React, { useEffect, useState } from "react";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

import { FolderKanban, Plus, Loader2, Calendar1Icon } from "lucide-react";
import { addDays, format, isBefore, startOfDay } from "date-fns";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Label } from "@/components/ui/label";

import useFetch from "@/hook/use-fetch";
import { createSprint } from "@/action/sprint";
import { toast } from "sonner";


const sprintSchema = z
  .object({
    name: z.string().min(3, "Sprint name must be at least 3 characters"),
    startDate: z.date({ required_error: "Start date is required" }),
    endDate: z.date({ required_error: "End date is required" }),
  })
  .refine((data) => !isBefore(data.endDate, data.startDate), {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });


function freshDefaults(projectKey, sprintKey) {
  const today = new Date();
  return {
    name: `${projectKey}-${sprintKey}`,
    startDate: today,
    endDate: addDays(today, 14),
  };
}


const SprintCreation = ({ projectTitle, projectId, projectKey, sprintKey }) => {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [dateRange, setDateRange] = useState(null);

  const { data, fetchData, error, loading } = useFetch(createSprint);

  useEffect(() => {
    if (data?.success) {
      toast.success("Sprint created successfully");
      // eslint-disable-next-line react-hooks/immutability
      handleClose();
      router.refresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const form = useForm({
    resolver: zodResolver(sprintSchema),
    defaultValues: freshDefaults(projectKey, sprintKey),
  });

  const handleClose = () => {
    const defaults = freshDefaults(projectKey, sprintKey);
    form.reset(defaults);
    setDateRange({ from: defaults.startDate, to: defaults.endDate });
    setShowForm(false);
  };

  const handleToggleForm = () => {
    if (showForm) {
      handleClose();
    } else {
      const defaults = freshDefaults(projectKey, sprintKey);
      form.reset(defaults);
      setDateRange({ from: defaults.startDate, to: defaults.endDate });
      setShowForm(true);
    }
  };

  const onSubmit = async (values) => {
    await fetchData(projectId, values);
  };

  return (
    <div className="flex flex-col items-end gap-4 justify-between p-2 text-center">
      <div className="flex justify-between w-full items-center">
        <h1 className="text-5xl font-bold tracking-tight">Jira Clone 🚀</h1>

        <Button
          onClick={handleToggleForm}
          variant={showForm ? "destructive" : "default"}
        >
          {showForm ? (
            <Plus className="rotate-45 transition-all duration-300" />
          ) : (
            <FolderKanban className="w-6 h-6" />
          )}
          {showForm ? "Cancel" : "Create Sprint"}
        </Button>
      </div>

      {showForm && (
        <Card className="mt-8 w-full text-left shadow-sm">
          <CardHeader>
            <CardTitle>{projectTitle}</CardTitle>
            <CardDescription>
              Fill in sprint details to begin planning your work cycle.
            </CardDescription>
          </CardHeader>

          <Separator />

          <CardContent className="pt-6">
            <form
              id="create-sprint"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
            >
              <FieldGroup>
                <div className="flex flex-col justify-between md:flex-row gap-4">
                  <Controller
                    name="name"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field
                        className="w-full"
                        data-invalid={fieldState.invalid}
                      >
                        
                        <Input
                          {...field}
                          id="form-rhf-sprint-name"
                          aria-invalid={fieldState.invalid}
                          placeholder="e.g. Sprint 1"
                          autoComplete="off"
                        />
                        {/* BUG FIX 3: render message string, not an array */}
                        {fieldState.error && (
                          <FieldError>{fieldState.error.message}</FieldError>
                        )}
                      </Field>
                    )}
                  />

                  <div className="flex flex-col justify-between w-full gap-2">

                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="justify-start">
                          <Calendar1Icon className="mr-2 h-4 w-4" />
                          {dateRange?.from && dateRange?.to ? (
                            <span>
                              {format(dateRange.from, "MMM dd, yyyy")} –{" "}
                              {format(dateRange.to, "MMM dd, yyyy")}
                            </span>
                          ) : (
                            <span>Pick dates</span>
                          )}
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent className="w-auto md:p-1 p-0">
                        <DayPicker
                          mode="range"
                          style={{
                            color: "black",
                            background: "white",
                            borderRadius: "8px",
                            padding: "4px",
                          }}
                          selected={dateRange}
                          disabled={{ before: startOfDay(new Date()) }}
                          onSelect={(range) => {
                            if (!range) return;
                            setDateRange(range);
                            if (range.from) {
                              form.setValue("startDate", range.from, {
                                shouldValidate: true,
                              });
                            }
                            if (range.to) {
                              form.setValue("endDate", range.to, {
                                shouldValidate: true,
                              });
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>

                    {(form.formState.errors.startDate ||
                      form.formState.errors.endDate) && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.endDate?.message ||
                          form.formState.errors.startDate?.message ||
                          "Please select a valid date range"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    disabled={loading}
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" form="create-sprint" disabled={loading}>
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create Sprint
                  </Button>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertTitle>Oops!</AlertTitle>
                    <AlertDescription>
                      {error?.message || "Something went wrong"}
                    </AlertDescription>
                  </Alert>
                )}
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SprintCreation;
