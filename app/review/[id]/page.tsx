"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import { IoStar, IoStarOutline } from "react-icons/io5";

import httpService from "@/utils/httpService";
import type { IEvent } from "@/model/event";
import useAuth from "@/hooks/useAuth";
import LoadingAnimation from "@/components/loadingAnimation";
import ModalLayout from "@/components/shared/modalLayout";
import CustomButton from "@/components/shared/customButton";
import { LoginTab } from "@/components/forms";

export default function ReviewPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = (params?.id as string) ?? "";

    const [comment, setComment] = useState("");
    const [rating, setRating] = useState<number>(0);
    const [showLogin, setShowLogin] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const { formik, setTab, isLoading: authLoading, loginMutation } = useAuth();

    const { data: event, isLoading } = useQuery<IEvent>({
        queryKey: ["review-event", eventId],
        queryFn: async () => {
            const res = await httpService.get(`/events/${eventId}`);
            return res.data.event;
        },
        enabled: !!eventId,
    });

    const createReviewMutation = useMutation({
        mutationFn: (payload: {
            eventId: string;
            comment: string;
            rating: number;
        }) => httpService.post(`/events/create-review`, payload),
        onSuccess: () => {
            toast.success("Thank you for sharing your experience!");
            setSubmitted(true);
        },
        onError: (error: any) => {
            if (error?.response?.status === 401) {
                setShowLogin(true);
                return;
            }
            toast.danger(
                error?.response?.data?.error?.details?.message ||
                error?.response?.data?.message ||
                "Failed to submit review",
            );
        },
    });

    // Close login modal once user logs in
    useEffect(() => {
        if (loginMutation?.isSuccess && showLogin) {
            setShowLogin(false);
        }
    }, [loginMutation?.isSuccess, showLogin]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const token =
            typeof window !== "undefined"
                ? sessionStorage.getItem("access_token")
                : null;

        if (!token) {
            setShowLogin(true);
            return;
        }

        if (!comment.trim()) {
            toast.danger("Please share your experience before sending.");
            return;
        }

        if (rating < 1 || rating > 5) {
            toast.danger("Please select a star rating.");
            return;
        }

        createReviewMutation.mutate({
            eventId,
            comment: comment.trim(),
            rating,
        });
    };

    return (
        <LoadingAnimation loading={isLoading}>
            <div className="w-full min-h-screen bg-[#F7F6FA] flex items-center justify-center p-4">
                {submitted ? (
                    <div className="w-full max-w-110 bg-white rounded-[28px] shadow-[0_6px_28px_rgba(55,19,127,0.08)] px-6 py-8 flex flex-col gap-5 items-center text-center text-[#37137F]">
                        <div className="flex flex-col gap-1.5 items-center">
                            <h1 className="text-xl font-black text-[#37137F]">
                                Thank You For Your Review!
                            </h1>
                            <p className="text-sm font-medium text-[#37137F]/75">
                                {`We appreciate you sharing your experience at ${event?.name ?? "this event"}.`}
                            </p>
                        </div>

                        <img
                            src="/images/success.jpeg"
                            className="rounded-2xl w-full max-h-65 object-cover"
                            alt="Review submitted"
                        />

                        <CustomButton
                            type="button"
                            onClick={() => router.push(`/event/${eventId}`)}
                            rounded="44px"
                            height="50px"
                        >
                            View Event
                        </CustomButton>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="w-full max-w-110 bg-white rounded-[28px] shadow-[0_6px_28px_rgba(55,19,127,0.08)] px-6 py-7 flex flex-col gap-5 text-[#37137F]"
                    >
                        {/* Event Title */}
                        <div className="w-full pb-4 border-b border-[#F0EDF7] text-center">
                            <h1 className="text-xl font-black text-[#37137F] capitalize">
                                {event?.name ?? "Event Review"}
                            </h1>
                        </div>

                        {/* Prompt */}
                        <label
                            htmlFor="review-comment"
                            className="text-sm font-bold text-[#37137F]"
                        >
                            Share your experience
                        </label>

                        {/* Textarea */}
                        <textarea
                            id="review-comment"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Write about your experience at this event..."
                            className="w-full min-h-70 rounded-2xl border border-[#E5E0F0] bg-white p-4 text-sm text-[#1E1E1E] placeholder:text-gray-400 shadow-[0_2px_10px_rgba(0,0,0,0.04)] focus:outline-none focus:border-[#37137F] resize-none"
                        />

                        {/* Star Rating */}
                        <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => {
                                const filled = star <= rating;
                                return (
                                    <button
                                        key={star}
                                        type="button"
                                        aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                                        onClick={() => setRating(star)}
                                        className="text-[#37137F] cursor-pointer hover:scale-110 transition-transform"
                                    >
                                        {filled ? (
                                            <IoStar className="w-5 h-5" />
                                        ) : (
                                            <IoStarOutline className="w-5 h-5" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Send Button */}
                        <div className="w-full flex justify-end pt-2">
                            <CustomButton
                                type="submit"
                                loading={createReviewMutation.isPending}
                                width="160px"
                                height="44px"
                                rounded="12px"
                            >
                                Send
                            </CustomButton>
                        </div>
                    </form>
                )}
            </div>

            {/* Login Modal if not authorized */}
            <ModalLayout
                placement="center"
                width="max-w-[400px] w-full"
                rounded="24px"
                open={showLogin}
                setOpen={setShowLogin}
            >
                <LoginTab
                    formik={formik}
                    isLoading={authLoading}
                    setTab={setTab}
                />
            </ModalLayout>
        </LoadingAnimation>
    );
}
