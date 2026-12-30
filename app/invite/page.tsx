"use client";

import { AppDownloadTab } from "@/components/event/SuccessTab";

export default function InvitePage() {
    return (
        <div className="w-full min-h-screen bg-[#1A1A1A] flex items-center justify-center p-4">
            <div className="w-full max-w-110 bg-white rounded-[28px] shadow-lg px-6 pt-7 pb-4">
                <AppDownloadTab />
            </div>
        </div>
    );
}
