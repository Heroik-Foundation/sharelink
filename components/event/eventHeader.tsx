"use client";

import { IEventTicket } from "@/model/event";
import { HiTicket } from "react-icons/hi2";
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
            : `${totalTickets} Spots Available`
        : totalTickets > 0
          ? `${totalTickets} Spots Available`
          : "Tickets Available";

    return (
        <div className="w-full p-4 bg-white rounded-2xl border border-[#F0EDF7] shadow-[0_2px_10px_rgba(0,0,0,0.05)] flex flex-col gap-2.5 text-[#37137F]">
            <h1 className="font-extrabold text-[17px] text-[#37137F] capitalize leading-snug">
                {event?.name}
            </h1>

            <div className="flex items-start gap-2.5">
                <div className="w-fit mt-[2px] shrink-0">
                    <LocationIcon block={true} />
                </div>
                <p className="text-xs font-semibold text-[#37137F] leading-relaxed">
                    {event?.meetingLink ? "Online" : event?.address}
                </p>
            </div>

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
                <div className="w-full flex justify-between items-center gap-3 flex-wrap">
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
