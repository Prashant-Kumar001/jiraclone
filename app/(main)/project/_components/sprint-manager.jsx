"use client";

import { format, formatDistanceToNow, isAfter, isBefore } from "date-fns";
import React, { useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import useFetch from "@/hook/use-fetch";
import { updateSprint } from "@/action/sprint";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

const SprintManager = ({ sprint, setSprint, sprints, projectid }) => {
  const [status, setStatus] = React.useState(sprint.status);
  const searchParams = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus(sprint.status);
  }, [sprint.id, sprint.status]);

  const startDate = new Date(sprint.startDate);
  const endDate = new Date(sprint.endDate);
  const now = new Date();

  const canStart =
    isBefore(now, endDate) && isAfter(now, startDate) && status === "PLANNED";

  const canEnd = status === "ACTIVE";

  const { data, loading, error, fetchData } = useFetch(updateSprint);

  const handleStatusChange = (newStatus) => {
    fetchData(sprint.id, newStatus);
  };

  useEffect(() => {
    if (data?.success) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus(data.sprint?.status);
      setSprint((prev) => ({ ...prev, status: data.sprint?.status }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    const sprintId = searchParams.get("sprint");

    if (sprintId && sprintId !== sprint?.id) {
      const selectedSprint = sprints.find((s) => s.id === sprintId);
      if (selectedSprint) {
        setSprint(selectedSprint);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setStatus(selectedSprint.status);
      }
    }
  }, [searchParams, setSprint, sprint?.id, sprints]);

  const handleSprintChange = (value) => {
    const selectedSprint = sprints.find((s) => s.id === value);
    if (selectedSprint) {
      setSprint(selectedSprint);
      setStatus(selectedSprint.status);
    }

    router.replace(`/project/${projectid}`, undefined, { shallow: true });
  };

  const getStatusBadge = () => {
    if (status === "COMPLETED") {
      return `Sprint completed on ${format(sprint.endDate, "dd/MM/yyyy")}`;
    }
    if (status === "ACTIVE" && isAfter(now, endDate)) {
      return `Overdue by ${formatDistanceToNow(endDate)}`;
    }
    if (status === "PLANNED" && isBefore(now, startDate)) {
      return `Starts ${formatDistanceToNow(startDate, { addSuffix: true })}`;
    }
    return null;
  };

  const statusBadge = getStatusBadge();

  return (
    <div className="flex flex-wrap items-center gap-3 mb-2">
      <Select value={sprint.id} onValueChange={handleSprintChange}>
        <SelectTrigger className="w-full sm:w-auto sm:min-w-55">
          <SelectValue placeholder="Select sprint" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {sprints?.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name} — {format(s.startDate, "dd/MM/yyyy")} to{" "}
                {format(s.endDate, "dd/MM/yyyy")}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {canStart && (
        <Button disabled={loading} onClick={() => handleStatusChange("ACTIVE")}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Starting…
            </>
          ) : (
            "Start Sprint"
          )}
        </Button>
      )}

      {canEnd && (
        <Button
          variant="destructive"
          disabled={loading}
          onClick={() => handleStatusChange("COMPLETED")}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Ending…
            </>
          ) : (
            "End Sprint"
          )}
        </Button>
      )}

      {statusBadge && (
        <Badge variant="outline" className="text-xs font-normal">
          {statusBadge}
        </Badge>
      )}

      {error && <p className="text-xs text-destructive">{error.message}</p>}
    </div>
  );
};

export default SprintManager;
