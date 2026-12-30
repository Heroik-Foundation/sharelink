"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import { IoChevronBack } from "react-icons/io5";
import { unsecureHttpService } from "@/utils/httpService";
import CustomButton from "../shared/customButton";

interface CheckoutDetailsTabProps {
    eventId: string;
    onBack: () => void;
    onSuccess: (details: {
        token: string;
        fullname: string;
        email: string;
        phone: string;
    }) => void;
}

const ACQUISITION_CHANNELS = [
    "Facebook",
    "Instagram",
    "TikTok",
    "X (Twitter)",
    "LinkedIn",
    "YouTube",
    "Friend / Family",
    "Email",
    "Search Engine",
    "Other",
];

const GENDERS = [
    { label: "Male", value: "male" },
    { label: "Female", value: "female" },
    { label: "Prefer not to say", value: "prefer_not_to_say" },
];

export default function CheckoutDetailsTab({
    eventId,
    onBack,
    onSuccess,
}: CheckoutDetailsTabProps) {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [confirmEmail, setConfirmEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [acquisitionChannel, setAcquisitionChannel] = useState("Facebook");
    const [gender, setGender] = useState("male");
    const [address, setAddress] = useState("");
    const [showConfirm, setShowConfirm] = useState(false);

    const recordMutation = useMutation({
        mutationFn: (payload: {
            eventId: string;
            firstName: string;
            lastName: string;
            email: string;
            confirmEmail: string;
            phoneNumber?: string;
            acquisitionChannel?: string;
            gender?: string;
            address?: string;
        }) => unsecureHttpService.post(`/events/record-customer-data`, payload),
        onSuccess: (res) => {
            const token: string | undefined = res?.data?.token;
            if (token && typeof window !== "undefined") {
                sessionStorage.setItem("access_token", token);

                let userId: string | undefined =
                    res?.data?.user?._id ?? res?.data?.userId;
                if (!userId) {
                    try {
                        const base64Url = token.split(".")[1];
                        if (base64Url) {
                            const base64 = base64Url
                                .replace(/-/g, "+")
                                .replace(/_/g, "/");
                            const payload = JSON.parse(atob(base64));
                            userId =
                                payload?.userId ??
                                payload?.id ??
                                payload?._id ??
                                payload?.sub;
                        }
                    } catch {
                        // Ignore JWT decode errors
                    }
                }
                if (userId) {
                    sessionStorage.setItem("userId", String(userId));
                }
            }
            onSuccess({
                token: token ?? "",
                fullname: `${firstName.trim()} ${lastName.trim()}`.trim(),
                email: email.trim(),
                phone: phoneNumber.trim(),
            });
        },
        onError: (error: any) => {
            toast.danger(
                error?.response?.data?.error?.details?.message ||
                    error?.response?.data?.message ||
                    "Failed to save checkout details",
            );
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!firstName.trim() || !lastName.trim() || !email.trim()) {
            toast.danger("Please fill in all required fields.");
            return;
        }

        if (email.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) {
            toast.danger("Email addresses do not match.");
            return;
        }

        setShowConfirm(true);
    };

    const handleVerifyAndContinue = () => {
        recordMutation.mutate({
            eventId,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            confirmEmail: confirmEmail.trim(),
            ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
            ...(acquisitionChannel ? { acquisitionChannel } : {}),
            ...(gender ? { gender } : {}),
            ...(address.trim() ? { address: address.trim() } : {}),
        });
    };

    if (showConfirm) {
        return (
            <div className="w-full flex flex-col gap-6 py-4 px-2 text-[#37137F]">
                <h2 className="text-xl font-black text-center text-[#37137F]">
                    Confirm your details
                </h2>

                <div className="flex flex-col gap-2.5 text-sm">
                    <p className="font-medium text-[#1E1E1E]">
                        <span className="font-bold text-[#37137F]">Email:</span>{" "}
                        {email.trim()}
                    </p>
                    {phoneNumber.trim() && (
                        <p className="font-medium text-[#1E1E1E]">
                            <span className="font-bold text-[#37137F]">
                                Phone Number:
                            </span>{" "}
                            {phoneNumber.trim()}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-2 pt-2">
                    <CustomButton
                        type="button"
                        loading={recordMutation.isPending}
                        onClick={handleVerifyAndContinue}
                        rounded="14px"
                        height="50px"
                    >
                        Verify &amp; Continue
                    </CustomButton>
                    <button
                        type="button"
                        disabled={recordMutation.isPending}
                        onClick={() => setShowConfirm(false)}
                        className="text-xs font-bold text-[#37137F]/70 hover:text-[#37137F] py-1 cursor-pointer"
                    >
                        Edit details
                    </button>
                </div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full flex flex-col gap-4 text-[#37137F] max-h-[82vh] overflow-y-auto px-1 pb-2"
        >
            {/* Header */}
            <div className="flex items-start gap-2">
                <button
                    type="button"
                    aria-label="Go back"
                    onClick={onBack}
                    className="mt-1 text-[#37137F] cursor-pointer hover:opacity-80 transition-opacity"
                >
                    <IoChevronBack className="w-5 h-5" />
                </button>
                <div className="flex flex-col">
                    <h2 className="text-xl font-black text-[#37137F]">
                        Checkout Details
                    </h2>
                    <p className="text-xs font-medium text-[#37137F]/70">
                        Please fill in your details below.
                    </p>
                </div>
            </div>

            {/* First Name */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    First Name <span className="text-[#E53935]">*</span>
                </label>
                <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                />
            </div>

            {/* Last Name */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    Last Name <span className="text-[#E53935]">*</span>
                </label>
                <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                />
            </div>

            {/* Email Address */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    Email Address <span className="text-[#E53935]">*</span>
                </label>
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                />
            </div>

            {/* Confirm Email Address */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    Confirm Email Address{" "}
                    <span className="text-[#E53935]">*</span>
                </label>
                <input
                    type="email"
                    required
                    value={confirmEmail}
                    onChange={(e) => setConfirmEmail(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                />
            </div>

            {/* Phone Number */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    Phone Number
                </label>
                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                />
            </div>

            {/* Divider */}
            <div className="w-full border-t border-[#E8E4F3] my-1" />

            {/* Confirm Information */}
            <h3 className="text-lg font-black text-[#37137F]">
                Confirm Information
            </h3>

            {/* How did you hear about this event? */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    How did you hear about this event?
                </label>
                <select
                    value={acquisitionChannel}
                    onChange={(e) => setAcquisitionChannel(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm font-medium text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                >
                    {ACQUISITION_CHANNELS.map((channel) => (
                        <option key={channel} value={channel}>
                            {channel}
                        </option>
                    ))}
                </select>
            </div>

            {/* Gender */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    Gender
                </label>
                <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm font-medium text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                >
                    {GENDERS.map((g) => (
                        <option key={g.value} value={g.value}>
                            {g.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#37137F]">
                    Location
                </label>
                <input
                    type="text"
                    placeholder="e.g. East Street, London"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F2F1F6] px-3.5 text-sm text-[#1E1E1E] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#37137F]/30"
                />
            </div>

            {/* Submit Button */}
            <div className="w-full pt-2">
                <CustomButton
                    type="submit"
                    loading={recordMutation.isPending}
                    rounded="14px"
                    height="50px"
                >
                    Submit
                </CustomButton>
            </div>
        </form>
    );
}
