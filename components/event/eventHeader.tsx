"use client";

import { IEventTicket } from "@/model/event";
import { HiTicket, HiOutlineVideoCamera } from "react-icons/hi2";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { IoChevronForward } from "react-icons/io5";
import { dateFormat, timeFormat } from "@/utils/dateFormat";
import { CalendarIcon2, ClockIcon, LocationIcon, TicketIcon } from "@/svg";
import { formatNumber } from "@/utils/numberFormat";

export default function EventHeader({ event, totalTickets }: any) {
    const minPrice =
        event?.ticketing?.length > 0
            ? Math.min(
                ...event.ticketing.map((t: IEventTicket) => t.ticketPrice),
            )
            : 0;

    const hasLimit = event?.ticketing?.[0]?.signUpLimit > 0;
    const spotsText = hasLimit
        ? totalTickets === 0
            ? "Sold Out"
            : `Tickets Available`
        : totalTickets > 0
            ? `Tickets Available`
            : "Tickets Available";

    const isHybrid = event?.eventType?.toLowerCase() === "hybrid";

    return (
        <div className="w-full p-4 bg-white rounded-2xl border border-[#F0EDF7] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex flex-col gap-2.5 text-[#37137F]">
            <h1 className="font-extrabold text-[17px] text-[#37137F] capitalize leading-snug">
                {event?.name}
            </h1>

            {isHybrid ? (
                <div className="w-full flex flex-col gap-2.5 my-1">
                    <div className="w-full flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider uppercase text-[#37137F]/70">
                            LOCATION
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#37137F] text-white text-[10px] font-bold">
                            Hybrid Event
                        </span>
                    </div>

                    {/* In person */}
                    <div className="w-full rounded-2xl p-3 flex items-center justify-between gap-3 border border-[#E5E0F0] bg-white">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#37137F14] text-[#37137F] flex items-center justify-center shrink-0">
                                <HiOutlineLocationMarker className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col gap-0.5 min-w-0">
                                <span className="text-[11px] font-medium text-[#4A4A5A]">
                                    In person
                                </span>
                                <p className="text-xs font-bold text-[#37137F] leading-snug">
                                    {event?.address || "In-person venue"}
                                </p>
                            </div>
                        </div>
                        <IoChevronForward className="w-4 h-4 text-[#37137F] shrink-0" />
                    </div>

                    {/* Online */}
                    <div className="w-full rounded-2xl p-3 flex items-center gap-3 border border-[#E5E0F0] bg-white">
                        <div className="w-10 h-10 rounded-xl bg-[#37137F14] text-[#37137F] flex items-center justify-center shrink-0">
                            <HiOutlineVideoCamera className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-medium text-[#4A4A5A]">
                                Online
                            </span>
                            <p className="text-xs font-bold text-[#37137F] leading-snug">
                                Join from anywhere
                            </p>
                            <span className="text-[11px] font-medium text-[#4A4A5A]">
                                Link sent after you book
                            </span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex items-start gap-2.5">
                    <div className="w-fit mt-0.5 shrink-0">
                        <LocationIcon block={true} />
                    </div>
                    <p className="text-xs font-semibold text-[#37137F] leading-relaxed">
                        {event?.meetingLink ? "Online" : event?.address}
                    </p>
                </div>
            )}

            <div className="flex justify-between items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                    <CalendarIcon2 />
                    <p className="text-xs font-semibold text-[#37137F]">
                        {dateFormat(event?.endTime)}
                    </p>
                </div>
                <div className="flex items-center pr-1 gap-2">
                    <ClockIcon />
                    <p className="text-xs font-semibold text-[#37137F] uppercase">
                        {timeFormat(event?.endTime)}
                    </p>
                </div>
            </div>

            {event?.ticketing?.length > 0 && (
                <div className="w-full flex flex-col justify-between gap-3 flex-wrap">
                    <div className="flex gap-2.5 items-center">
                        <TicketIcon />
                        <p className="text-xs font-semibold text-[#37137F]">
                            {spotsText}
                        </p>
                    </div>

                    {(!hasLimit || totalTickets > 0) && minPrice > 0 && (
                        <div className="flex items-center gap-1.5 pr-1">
                            <HiTicket className="text-[#37137F] w-4 h-4" />
                            {event?.ticketing?.length > 1 && (
                                <p className="text-xs font-semibold text-[#37137F]">
                                    From
                                </p>
                            )}
                            <p className="text-xs font-bold text-[#37137F]">
                                {formatNumber(
                                    minPrice / 100,
                                    event?.currency as any,
                                )}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
