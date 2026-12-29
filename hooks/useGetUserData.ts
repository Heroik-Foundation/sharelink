"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import httpService from "@/utils/httpService";
import { toast } from "@heroui/react";

import type { IParnter } from "../model/user";
import { TicketResponse } from "@/model/event";

interface EventData {
    [date: string]: any;
}

/**
 * ===============================
 * 1. GET USER DATA (BY PARAM ID)
 * ===============================
 */
export const useUserData = () => {
    const { id } = useParams();
    const searchParams = useSearchParams();
    const bySlug =
        searchParams.get("bySlug") === "true" ||
        (typeof id === "string" && !/^[a-f0-9]{24}$/i.test(id));

    const query = useQuery({
        queryKey: ["userdata", id, bySlug],
        queryFn: async () => {
            const url = bySlug
                ? `/event-partners/by-slug/${id}`
                : `/event-partners/${id}`;
            const res = await httpService.get(url);
            return res.data.eventPartner as IParnter;
        },
        enabled: !!id,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return query;
};

export const useUserYearlyEvent = (partnerId?: string) => {
    const { id } = useParams();
    const targetId = partnerId ?? (typeof id === "string" ? id : "");

    const currentYear = new Date().getFullYear();
    const [year, setYear] = useState(currentYear);

    const query = useQuery({
        queryKey: ["yearly", targetId, year],
        queryFn: async () => {
            const res = await httpService.get(
                `/event-partners/yearly-event-schedule/${targetId}/${year}`,
            ); 
            const keysArray = Object.keys(res.data.events ?? {});
            return keysArray as string[];
        },
        enabled: !!targetId,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            const msg =
                typeof err?.response?.data === "string"
                    ? err.response.data
                    : err?.response?.data?.message ||
                      err?.response?.data?.error?.details?.message ||
                      "Failed to load yearly events";
            toast.danger(msg);
        }
    }, [query.error]);

    return {
        ...query,
        setYear,
        year
    };
};

/**
 * ===============================
 * 1. GET USER DATA (BY PARAM ID)
 * ===============================
 */
export const useEventByUserId = () => {
    const { id } = useParams();
    const userId = typeof window !== "undefined" ? sessionStorage.getItem("userId") : null;

    const query = useQuery({
        queryKey: ["userticket", id],
        queryFn: async () => {
            const res = await httpService.get(
                `/events/user-event-ticket/${id}/${userId}`,
            );
            return res?.data?.userTicket as TicketResponse[];
        },
        enabled: !!id,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return query;
};

/**
 * ===============================
 * 1. GET CHAT DATA (BY PARAM ID)
 * ===============================
 */
export const useConversationMessageData = () => {
    const searchParams = useSearchParams();

    const chatId = searchParams.get("id");

    const query = useQuery({
        queryKey: ["Conversation-Message", chatId],
        queryFn: async () => {
            const res = await httpService.get(
                `/conversations/${chatId}/messages`,
            );
            return res.data?.messages?.data;
        },
        enabled: !!chatId,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return query;
};

/**
 * ===============================
 * 2. GET CURRENT USER
 * ===============================
 */
export const useCurrentUser = () => {
    const userId =
        typeof window !== "undefined" ? sessionStorage.getItem("userId") : null;

    const query = useQuery({
        queryKey: ["current-user", userId],
        queryFn: async () => {
            const res = await httpService.get(`/users/${userId}`);
            return res.data.user as IParnter;
        },
        enabled: !!userId,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return query;
};

/**
 * ===============================
 * 3. GET CURRENCY DATA
 * ===============================
 */
export const useCurrencyData = () => {
    const query = useQuery({
        queryKey: ["currency-data"],
        queryFn: async () => {
            const res = await httpService.get(`/donations/currency-quote`);
            return res.data.quotes;
        },
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return query;
};

/**
 * ===============================
 * 4. GET EVENT SCHEDULE
 * ===============================
 */
export const useEventData = () => {
    const { id } = useParams();

    const query = useQuery({
        queryKey: ["event-schedule", id],
        queryFn: async () => {
            const res = await httpService.get(
                `/event-partners/event-schedule/${id}`,
            );
            return res.data.events as EventData;
        },
        enabled: !!id,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return query;
};

/**
 * ===============================
 * 5. GET EVENT BY DATE
 * ===============================
 */
export const useEventDataByDate = () => {
    const [internalId, setInternalId] = useState<string>("");
    const [month, setMonth] = useState<Date | undefined>();
    const [showModal, setShowModal] = useState<boolean>(false);

    const query = useQuery({
        queryKey: ["event-by-date", internalId, month?.toISOString()],
        queryFn: async () => {
            const res = await httpService.get(
                `/event-partners/event-schedule/${internalId}/${format(
                    month ?? new Date(),
                    "yyyy-MM",
                )}`,
            );
            return res.data.events;
        },
        enabled: !!internalId && !!month,
    });

    useEffect(() => {
        if (query.error) {
            const err: any = query.error;
            toast.danger(err?.response?.data);
        }
    }, [query.error]);

    return {
        ...query,
        internalId,
        setInternalId,
        month,
        setMonth,
        showModal,
        setShowModal,
    };
};
