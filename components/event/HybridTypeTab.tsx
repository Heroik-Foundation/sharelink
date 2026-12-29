"use client";

import { HiOutlineLocationMarker } from "react-icons/hi";
import { HiOutlineVideoCamera } from "react-icons/hi2";
import { IoChevronForward } from "react-icons/io5";
import CustomButton from "../shared/customButton";

interface HybridTypeTabProps {
    selectedType: "in-person" | "online";
    address?: string;
    onSelect: (type: "in-person" | "online") => void;
    onContinue: () => void;
}

export default function HybridTypeTab({
    selectedType,
    address,
    onSelect,
    onContinue,
}: HybridTypeTabProps) {
    const isInPerson = selectedType === "in-person";
    const isOnline = selectedType === "online";

    return (
        <div className="w-full flex flex-col gap-3.5 pt-2 pb-2 px-2">
            {/* Header Row: LOCATION + Hybrid Event badge */}
            <div className="w-full flex items-center justify-between px-0.5">
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#37137F]/70">
                    LOCATION
                </span>
                <span className="px-3.5 py-1 rounded-full bg-[#37137F] text-white text-[11px] font-bold">
                    Hybrid Event
                </span>
            </div>

            {/* In person */}
            <button
                type="button"
                onClick={() => onSelect("in-person")}
                className={`w-full rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left transition-all cursor-pointer border ${isInPerson
                    ? "bg-[#37137F08] border-[#37137F] ring-1 ring-[#37137F]"
                    : "bg-white border-[#E5E0F0] hover:border-[#37137F]/40"
                    }`}
            >
                <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#37137F14] text-[#37137F] flex items-center justify-center shrink-0">
                        <HiOutlineLocationMarker className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-xs font-medium text-[#4A4A5A]">
                            In person
                        </span>
                        <p className="text-sm font-bold text-[#37137F] leading-snug">
                            {address || "In-person venue"}
                        </p>
                    </div>
                </div>
                <IoChevronForward className="w-4 h-4 text-[#37137F] shrink-0" />
            </button>

            {/* Online */}
            <button
                type="button"
                onClick={() => onSelect("online")}
                className={`w-full rounded-2xl p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer border ${isOnline
                    ? "bg-[#37137F08] border-[#37137F] ring-1 ring-[#37137F]"
                    : "bg-white border-[#E5E0F0] hover:border-[#37137F]/40"
                    }`}
            >
                <div className="w-11 h-11 rounded-xl bg-[#37137F14] text-[#37137F] flex items-center justify-center shrink-0">
                    <HiOutlineVideoCamera className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium text-[#4A4A5A]">
                        Online
                    </span>
                    <p className="text-sm font-bold text-[#37137F] leading-snug">
                        Join from anywhere
                    </p>
                    <span className="text-xs font-medium text-[#4A4A5A]">
                        Link sent after you book
                    </span>
                </div>
            </button>

            <div className="w-full pt-2">
                <CustomButton
                    type="button"
                    onClick={onContinue}
                    rounded="999px"
                    height="50px"
                >
                    Continue
                </CustomButton>
            </div>
        </div>
    );
}
