"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { HiClock, HiMiniMapPin, HiTicket } from "react-icons/hi2";
import { IoChevronBack, IoChevronForward, IoShareSocialOutline } from "react-icons/io5";
import { MdVerified } from "react-icons/md";
import { toast } from "@heroui/react";
import ReactMarkdown from "react-markdown";

import httpService from "@/utils/httpService";
import LoadingAnimation from "../../../components/loadingAnimation";
import ModalLayout from "../../../components/shared/modalLayout";
import {
    useEventDataByDate,
    useUserData,
    useUserYearlyEvent,
} from "../../../hooks/useGetUserData";
import { dateFormat, timeFormat } from "../../../utils/dateFormat";
import { textLimit } from "../../../utils/textlimit";
import { formatNumber } from "../../../utils/numberFormat";
import type { IEvent, IEventTicket } from "../../../model/event";
import EventDescription from "@/components/event/eventDescription";

const MONTHS = [
    { name: "Jan", index: 0 },
    { name: "Feb", index: 1 },
    { name: "Mar", index: 2 },
    { name: "Apr", index: 3 },
    { name: "May", index: 4 },
    { name: "Jun", index: 5 },
    { name: "Jul", index: 6 },
    { name: "Aug", index: 7 },
    { name: "Sep", index: 8 },
    { name: "Oct", index: 9 },
    { name: "Nov", index: 10 },
    { name: "Dec", index: 11 },
];

export default function UserId() {
    const router = useRouter();
    const { data, isLoading } = useUserData();
    const { data: activeMonths, setYear, year } = useUserYearlyEvent(data?._id);

    const {
        data: dateEvent,
        isLoading: loading,
        month,
        setMonth,
        setInternalId,
        showModal,
        setShowModal,
    } = useEventDataByDate();

    const [activeTab, setActiveTab] = useState<"about" | "search" | null>(null);
    const [showBio, setShowBio] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);
    const [showImg, setShowImg] = useState(false);

    useEffect(() => {
        if (data?._id) setInternalId(data._id);
    }, [data?._id, setInternalId]);

    // Fetch current month's events for Upcoming Events
    const currentMonthKey = format(new Date(), "yyyy-MM");
    const { data: currentMonthEvents, isLoading: loadingUpcoming } = useQuery({
        queryKey: ["current-month-events", data?._id, currentMonthKey],
        queryFn: async () => {
            const res = await httpService.get(
                `/event-partners/event-schedule/${data?._id}/${currentMonthKey}`,
            );
            return res.data.events as Record<string, IEvent[]>;
        },
        enabled: !!data?._id,
    });

    const upcomingEventsList: IEvent[] = Object.values(
        currentMonthEvents ?? {},
    )
        .flat()
        .slice(0, 4);

    const handleMonthClick = (monthIndex: number) => {
        setMonth(new Date(year, monthIndex, 1));
        setShowModal(true);
    };

    const handleShare = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const url = typeof window !== "undefined" ? window.location.href : "";
        if (!url) return;
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
                await navigator.clipboard.writeText(url);
                toast.success("Link copied!");
            }
        } catch {
            toast.danger("Failed to copy link");
        }
    };

    const currentYear = new Date().getFullYear();
    const minYear = currentYear - 2;
    const maxYear = currentYear + 2;

    return (
        <LoadingAnimation loading={isLoading}>
            <div className="w-full min-h-screen bg-white flex text-[#37137F] flex-col items-center overflow-y-auto pb-10">
                <div className="w-full max-w-120 flex flex-col px-4 pt-3">
                    {/* HERO IMAGE WITH SHARE BUTTON ONLY */}
                    <div
                        onClick={() => setShowImg(true)}
                        className="w-full h-57.5 relative rounded-2xl overflow-hidden bg-[#37137F]/10 cursor-pointer"
                    >
                        {data?.logo ? (
                            <img
                                src={data.logo}
                                alt={data?.name ?? "Partner"}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#37137F] text-white text-3xl font-black">
                                {data?.name}
                            </div>
                        )}

                        <div className="absolute top-3 right-3 z-10 flex items-center">
                            <button
                                type="button"
                                aria-label="Copy link"
                                onClick={handleShare}
                                className="w-9 h-9 rounded-xl bg-white/95 shadow-sm flex items-center justify-center text-[#37137F] hover:bg-white transition-colors cursor-pointer"
                            >
                                <IoShareSocialOutline className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* CONTENT */}
                    <div className="bg-white pt-4 pb-4 flex flex-col gap-5">
                        {/* PARTNER NAME + VERIFIED BADGE */}
                        <div className="flex items-center justify-center gap-1.5">
                            <h1 className="text-2xl font-black text-[#37137F] text-center">
                                {data?.name}
                            </h1>
                            <MdVerified className="w-5 h-5 text-[#F5B400] shrink-0" />
                        </div>

                        {/* 2-TAB BAR */}
                        <div className="w-full flex items-center justify-between gap-12 px-2 border-b border-transparent">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab("about");
                                    setShowBio(true);
                                }}
                                className={`text-sm font-bold pb-1 cursor-pointer transition-colors ${activeTab === "about"
                                    ? "text-[#37137F] border-b-2 border-[#37137F]"
                                    : "text-[#1E1E1E]"
                                    }`}
                            >
                                About us
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab("search");
                                    setShowCalendar((prev) => !prev);
                                }}
                                className={`text-sm font-bold pb-1 cursor-pointer transition-colors ${activeTab === "search" || showCalendar
                                    ? "text-[#37137F] border-b-2 border-[#37137F]"
                                    : "text-[#1E1E1E]"
                                    }`}
                            >
                                Search by month
                            </button>
                        </div>

                        {/* CALENDAR (WHEN SEARCH BY MONTH IS SELECTED) */}
                        {showCalendar && (
                            <div className="w-full bg-[#37137F12] rounded-3xl p-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-5">
                                <div className="flex items-center justify-center gap-8">
                                    <button
                                        type="button"
                                        disabled={year <= minYear}
                                        onClick={() => setYear(year - 1)}
                                        className="w-8 h-7 rounded-md border border-[#1E1E1E] bg-white flex items-center justify-center text-[#1E1E1E] disabled:opacity-35 cursor-pointer"
                                    >
                                        <IoChevronBack className="w-4 h-4" />
                                    </button>
                                    <span className="text-xl font-black text-[#1E1E1E]">
                                        {year}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={year >= maxYear}
                                        onClick={() => setYear(year + 1)}
                                        className="w-8 h-7 rounded-md border border-[#1E1E1E] bg-white flex items-center justify-center text-[#1E1E1E] disabled:opacity-35 cursor-pointer"
                                    >
                                        <IoChevronForward className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-4 gap-3">
                                    {MONTHS.map((m) => {
                                        const isSelected =
                                            month?.getFullYear() === year &&
                                            month?.getMonth() === m.index;
                                        const monthKey = `${year}-${String(m.index + 1).padStart(2, "0")}`;
                                        const hasEvents =
                                            Array.isArray(activeMonths) &&
                                            activeMonths.some((k) =>
                                                k.startsWith(monthKey),
                                            );

                                        return (
                                            <button
                                                key={m.name}
                                                type="button"
                                                onClick={() =>
                                                    handleMonthClick(m.index)
                                                }
                                                className={`py-2 px-2 rounded-lg text-sm font-semibold shadow-[0_2px_6px_rgba(0,0,0,0.08)] transition-colors cursor-pointer ${isSelected
                                                    ? "bg-[#37137F] text-white"
                                                    : hasEvents
                                                        ? "bg-white text-[#37137F] ring-1 ring-[#37137F]/30"
                                                        : "bg-white text-[#37137F]"
                                                    }`}
                                            >
                                                {m.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* UPCOMING EVENTS (CURRENT MONTH) */}
                        <section className="w-full flex flex-col gap-4 pt-1">
                            <h2 className="text-base font-extrabold text-[#37137F]">
                                Upcoming Events
                            </h2>

                            <LoadingAnimation
                                loading={loadingUpcoming}
                                text="No upcoming events this month"
                                length={upcomingEventsList.length}
                            >
                                <div className="flex flex-col gap-5">
                                    {upcomingEventsList.map((item) => {
                                        const minPrice =
                                            item?.ticketing?.length > 0
                                                ? Math.min(
                                                    ...item.ticketing.map(
                                                        (t: IEventTicket) =>
                                                            t.ticketPrice,
                                                    ),
                                                )
                                                : 0;
                                        const eventDate = item?.endTime
                                            ? new Date(item.endTime)
                                            : null;

                                        return (
                                            <a
                                                key={item._id}
                                                href={`/event/${item._id}?back=true`}
                                                className="flex flex-col gap-1.5 group"
                                            >
                                                {eventDate && (
                                                    <p className="text-xs font-bold text-[#1E1E1E]">
                                                        {format(
                                                            eventDate,
                                                            "EEEE MMM d",
                                                        )}
                                                    </p>
                                                )}

                                                <div className="flex items-start gap-3.5">
                                                    <div className="w-20.5 h-18.5 rounded-xl overflow-hidden bg-[#37137F]/10 shrink-0 relative">
                                                        {item?.photo && (
                                                            <img
                                                                src={item.photo}
                                                                alt={item.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="flex flex-col gap-0.5 min-w-0">
                                                        <p className="text-[15px] font-extrabold text-[#37137F] leading-snug group-hover:underline">
                                                            {textLimit(
                                                                item.name,
                                                                36,
                                                            )}
                                                        </p>
                                                        {eventDate && (
                                                            <p className="text-xs font-medium text-[#1E1E1E]">
                                                                {format(
                                                                    eventDate,
                                                                    "MMM d. hh:mm a",
                                                                )}
                                                            </p>
                                                        )}
                                                        <p className="text-xs font-medium text-[#1E1E1E] truncate">
                                                            {item.meetingLink
                                                                ? "Online"
                                                                : textLimit(
                                                                    item.address ??
                                                                    "",
                                                                    40,
                                                                )}
                                                        </p>
                                                        <p className="text-xs font-extrabold text-[#37137F] mt-0.5">
                                                            {minPrice === 0
                                                                ? "Free"
                                                                : formatNumber(
                                                                    minPrice /
                                                                    100,
                                                                    item.currency as any,
                                                                )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </a>
                                        );
                                    })}
                                </div>
                            </LoadingAnimation>
                        </section>
                    </div>
                </div>

                {/* ABOUT US POPUP */}
                <ModalLayout
                    width="max-w-[420px] w-full"
                    rounded="24px"
                    open={showBio}
                    setOpen={setShowBio}
                >
                    <div className="w-full flex flex-col items-center text-center py-4 px-2 gap-4">
                        <div className="px-6 py-2 bg-[#37137F] text-white rounded-full font-extrabold text-base">
                            About Us
                        </div>
                        <div className="text-sm font-semibold leading-relaxed text-[#37137F]">
                            {/* <ReactMarkdown>{data?.bio ?? ""}</ReactMarkdown> */}
                            <EventDescription
                                content={data?.bio ?? ""}
                                className="text-[13px] font-medium text-[#37137F] text-left leading-relaxed"
                            />
                        </div>
                    </div>
                </ModalLayout>

                {/* SELECTED MONTH EVENTS MODAL */}
                <ModalLayout
                    width="lg:max-w-[500px] w-full"
                    rounded="24px"
                    open={showModal}
                    setOpen={setShowModal}
                >
                    <div className="h-[80vh] flex flex-col gap-4 py-4">
                        <div className="mx-auto bg-[#B00062] text-white px-4 py-2 rounded-lg font-bold text-sm">
                            Event Schedules
                        </div>

                        {month && (
                            <p className="text-center text-sm text-gray-600">
                                {format(month, "MMMM yyyy")}
                            </p>
                        )}

                        <LoadingAnimation
                            loading={loading}
                            text="No Events Found"
                            length={Object.keys(dateEvent ?? {}).length}
                        >
                            <div className="flex flex-col gap-3 overflow-y-auto">
                                {Object.entries(dateEvent ?? {}).map(
                                    ([, events]) =>
                                        (events as IEvent[])?.map((item) => {
                                            const minPrice =
                                                item?.ticketing?.length > 0
                                                    ? Math.min(
                                                        ...item.ticketing.map(
                                                            (
                                                                t: IEventTicket,
                                                            ) =>
                                                                t.ticketPrice,
                                                        ),
                                                    )
                                                    : 0;

                                            return (
                                                <a
                                                    key={item._id}
                                                    href={`/event/${item._id}?back=true`}
                                                    className="bg-[#37137F] text-white p-4 rounded-xl flex flex-col gap-1"
                                                >
                                                    <p className="text-xs font-bold">
                                                        {textLimit(
                                                            item.name,
                                                            30,
                                                        )}
                                                    </p>

                                                    <InfoRow
                                                        icon={<HiMiniMapPin />}
                                                    >
                                                        {item.meetingLink
                                                            ? "Online"
                                                            : textLimit(
                                                                item.address,
                                                                40,
                                                            )}
                                                    </InfoRow>

                                                    <InfoRow icon={<HiClock />}>
                                                        {dateFormat(
                                                            item.endTime,
                                                        )}{" "}
                                                        {timeFormat(
                                                            item.endTime,
                                                        )}
                                                    </InfoRow>

                                                    <InfoRow
                                                        icon={<HiTicket />}
                                                    >
                                                        <div className="flex items-center gap-1">
                                                            {item?.ticketing
                                                                ?.length >
                                                                1 && (
                                                                    <p className="text-xs font-medium">
                                                                        From
                                                                    </p>
                                                                )}
                                                            {minPrice === 0
                                                                ? "Free"
                                                                : formatNumber(
                                                                    minPrice /
                                                                    100,
                                                                    item.currency as any,
                                                                )}
                                                        </div>
                                                    </InfoRow>
                                                </a>
                                            );
                                        }),
                                )}
                            </div>
                        </LoadingAnimation>
                    </div>
                </ModalLayout>

                {/* IMAGE MODAL */}
                <ModalLayout
                    width="max-w-[400px]"
                    rounded="24px"
                    open={showImg}
                    setOpen={setShowImg}
                >
                    <div className="relative w-full h-75">
                        {data?.logo && (
                            <Image
                                src={data.logo}
                                alt="image"
                                fill
                                className="object-contain rounded-2xl"
                            />
                        )}
                    </div>
                </ModalLayout>
            </div>
        </LoadingAnimation>
    );
}

function InfoRow({
    icon,
    children,
}: {
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-center gap-2 text-xs">
            {icon}
            <span>{children}</span>
        </div>
    );
}
