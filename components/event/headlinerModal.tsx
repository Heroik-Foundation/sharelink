"use client";

import { IEventLineup } from "@/model/event";
import ModalLayout from "../shared/modalLayout";
import { IoChevronBack } from "react-icons/io5";

interface HeadlinerModalProps {
    headliner: IEventLineup | null;
    open: boolean;
    setOpen: (open: boolean) => void;
}

export default function HeadlinerModal({
    headliner,
    open,
    setOpen,
}: HeadlinerModalProps) {
    const name =
        headliner?.name ?? headliner?.fullname ?? headliner?.title ?? "";
    const photo =
        headliner?.photo ?? headliner?.image ?? headliner?.avatar ?? "";
    const role =
        headliner?.role ?? headliner?.type ?? headliner?.tag ?? "Headliner";
    const bio =
        headliner?.bio ?? headliner?.description ?? headliner?.about ?? "";

    return (
        <ModalLayout
            placement="center"
            width="max-w-[420px] w-full"
            rounded="28px"
            hideCloseIcon
            open={open}
            setOpen={setOpen}
        >
            <div className="w-full flex flex-col pt-2 pb-6 px-1">
                {/* Back button */}
                <button
                    type="button"
                    aria-label="Close headliner details"
                    onClick={() => setOpen(false)}
                    className="w-11 h-7 rounded-lg bg-[#37137F] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(55,19,127,0.35)] hover:opacity-90 transition-opacity cursor-pointer"
                >
                    <IoChevronBack className="w-4 h-4" />
                </button>

                {/* Portrait Image */}
                <div className="w-full mt-7 rounded-2xl overflow-hidden bg-[#37137F]/10 aspect-[4/3.4]">
                    {photo ? (
                        <img
                            src={photo}
                            alt={name || "Headliner"}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#37137F] text-4xl font-bold">
                            {name ? name.charAt(0).toUpperCase() : "H"}
                        </div>
                    )}
                </div>

                {/* Role Badge */}
                <div className="mt-4">
                    <span className="inline-flex items-center justify-center bg-[#37137F] text-white text-sm font-bold rounded-lg px-7 py-2.5 shadow-sm">
                        {role}
                    </span>
                </div>

                {/* Name */}
                {name && (
                    <h2 className="mt-5 text-[26px] font-bold text-[#37137F] leading-tight tracking-tight">
                        {name}
                    </h2>
                )}

                {/* Bio / Description */}
                {bio && (
                    <p className="mt-3 text-[14px] leading-[1.6] text-[#111111] font-normal whitespace-pre-line">
                        {bio}
                    </p>
                )}
            </div>
        </ModalLayout>
    );
}
