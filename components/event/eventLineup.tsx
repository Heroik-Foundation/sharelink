"use client";

import { IEventLineup } from "@/model/event";
import { IoChevronForward } from "react-icons/io5";

interface EventLineupProps {
    lineup: IEventLineup[];
    onSelect: (member: IEventLineup) => void;
}

export default function EventLineup({ lineup, onSelect }: EventLineupProps) {
    if (!lineup || lineup.length === 0) return null;

    return (
        <div className="w-full flex flex-col gap-2">
            <h3 className="text-sm font-bold text-[#37137F]">Lineup</h3>
            <div className="w-full bg-white rounded-2xl border border-[#E8E4F3] shadow-[0_2px_10px_rgba(55,19,127,0.05)] p-3 flex flex-col gap-2">
                {lineup.map((member, index) => {
                    const name =
                        member.name ?? member.fullname ?? member.title ?? "";
                    const photo =
                        member.photo ?? member.image ?? member.avatar ?? "";

                    return (
                        <button
                            key={member._id ?? `${name}-${index}`}
                            type="button"
                            onClick={() => onSelect(member)}
                            className="w-full flex items-center justify-between p-1.5 rounded-xl hover:bg-[#37137F]/5 transition-colors cursor-pointer text-left"
                        >
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#37137F]/10 shrink-0">
                                    {photo ? (
                                        <img
                                            src={photo}
                                            alt={name || "Performer"}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-[#37137F] font-bold text-base">
                                            {name
                                                ? name.charAt(0).toUpperCase()
                                                : "?"}
                                        </div>
                                    )}
                                </div>
                                <span className="text-[15px] font-bold text-[#37137F] truncate">
                                    {name}
                                </span>
                            </div>
                            <IoChevronForward className="w-5 h-5 text-[#37137F] shrink-0" />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
