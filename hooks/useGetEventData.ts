"use client";

import { useEffect } from "react";
import type { IEvent } from "../model/event";
import httpService from "../utils/httpService";
import { useEventDetail } from "@/global/useEventDetails";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";

const useGetEventData = () => {
  const { updateEvent } = useEventDetail((state) => state);
  const { id } = useParams();
  const searchParams = useSearchParams();
  const bySlug =
    searchParams.get("bySlug") === "true" ||
    (typeof id === "string" && !/^[a-f0-9]{24}$/i.test(id));

  const userId =
    typeof window !== "undefined" ? sessionStorage.getItem("userId") : null;

  const query = useQuery<IEvent>({
    queryKey: ["event", id, userId, bySlug],
    queryFn: async () => {
      const basePath = bySlug ? `/events/by-slug/${id}` : `/events/${id}`;
      const url = userId
        ? `${basePath}?currentUser=${encodeURIComponent(userId)}`
        : basePath;
      const res = await httpService.get(url);
      return res.data.event;
    },
    enabled: !!id,
  });

  // ✅ Handle success (update Zustand store)
  useEffect(() => {
    if (query.data) {
      updateEvent(query.data);
    }
  }, [query.data, updateEvent]);

  // ✅ Handle error (toast)
  useEffect(() => {
    if (query.error) {
      const error: any = query.error;
      toast.danger(error?.response?.data || "Something went wrong");
    }
  }, [query.error]);

  return {
    data: query.data,
    isLoading: query.isLoading,
    isRefetching: query.isRefetching,
  };
};

export default useGetEventData;