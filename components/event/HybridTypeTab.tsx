"use client";

import { HiOutlineLocationMarker } from "react-icons/hi";
import { HiOutlineComputerDesktop } from "react-icons/hi2";
import CustomButton from "../shared/customButton";

interface HybridTypeTabProps {
    selectedType: "in-person" | "online";
    onSelect: (type: "in-person" | "online") => void;
    onContinue: () => void;
}

export default function HybridTypeTab({
    selectedType,
    onSelect,
    onContinue,
}: HybridTypeTabProps) {
    const isInPerson = selectedType === "in-person";
    const isOnline = selectedType === "online";

    return (
        <div className="w-full flex flex-col gap-4 pt-2 pb-2">
            {/* Join In Person */}
            <button
                type="button"
                onClick={() => onSelect("in-person")}
                className={`w-full rounded-2xl p-4 flex items-center gap-4 text-left transition-all cursor-pointer border-2 ${
                    isInPerson
                        ? "bg-[#37137F12] border-[#37137F]"
                        : "bg-white border-[#E5E0F0] hover:border-[#37137F]/40"
                }`}
            >
                <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isInPerson
                            ? "bg-[#37137F] text-white"
                            : "bg-[#37137F1A] text-[#37137F]"
                    }`}
                >
                    <HiOutlineLocationMarker className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="text-base font-bold text-[#37137F]">
                        Join In Person
                    </p>
                    <p className="text-xs font-medium text-[#4A4A5A] leading-relaxed">
                        Attendee enters the venue.
                        <br />
                        Capacity is limited.
                    </p>
                </div>
            </button>

            {/* Join Online */}
            <button
                type="button"
                onClick={() => onSelect("online")}
                className={`w-full rounded-2xl p-4 flex items-center gap-4 text-left transition-all cursor-pointer border-2 ${
                    isOnline
                        ? "bg-[#37137F12] border-[#37137F]"
                        : "bg-white border-[#E5E0F0] hover:border-[#37137F]/40"
                }`}
            >
                <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isOnline
                            ? "bg-[#37137F] text-white"
                            : "bg-[#37137F1A] text-[#37137F]"
                    }`}
                >
                    <HiOutlineComputerDesktop className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="text-base font-bold text-[#37137F]">
                        Join Online
                    </p>
                    <p className="text-xs font-medium text-[#4A4A5A] leading-relaxed">
                        Attendee gets the event
                        <br />
                        link by email.
                    </p>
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
