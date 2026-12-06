"use client";

import React, { useEffect, useState } from "react";
import type { Stripe } from "@stripe/stripe-js";
import {
    Elements,
    PaymentElement,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js";
import { IoChevronBack } from "react-icons/io5";
import { toast } from "@heroui/react";
import CustomButton from "../shared/customButton";
import { formatNumber } from "@/utils/numberFormat";
import { getStripe } from "@/utils/stripe";

interface StripeCheckoutInnerProps {
    amount?: number;
    currency?: string;
    onSuccess: () => void;
    onBack: () => void;
}

function StripeCheckoutInner({
    amount,
    currency,
    onSuccess,
    onBack,
}: StripeCheckoutInnerProps) {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!stripe || !elements) return;

        setIsProcessing(true);
        setErrorMessage(null);

        try {
            const { error, paymentIntent } = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url:
                        typeof window !== "undefined"
                            ? window.location.href
                            : "",
                },
                redirect: "if_required",
            });

            if (error) {
                const msg = error.message || "Payment failed. Please try again.";
                setErrorMessage(msg);
                toast.danger(msg);
                setIsProcessing(false);
                return;
            }

            if (
                paymentIntent?.status === "succeeded" ||
                paymentIntent?.status === "processing"
            ) {
                toast.success("Payment successful!");
                onSuccess();
            } else {
                setIsProcessing(false);
            }
        } catch (err) {
            const msg =
                err instanceof Error
                    ? err.message
                    : "An unexpected payment error occurred.";
            setErrorMessage(msg);
            toast.danger(msg);
            setIsProcessing(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full flex flex-col gap-5 text-[#37137F] pt-1 pb-2"
        >
            <div className="w-full relative flex items-center justify-center min-h-[36px] border-b border-[#E8E8E8] pb-3">
                <button
                    type="button"
                    aria-label="Go back"
                    onClick={onBack}
                    disabled={isProcessing}
                    className="absolute left-0 text-[#37137F] cursor-pointer hover:opacity-80 transition-opacity disabled:opacity-40"
                >
                    <IoChevronBack size="20px" />
                </button>
                <p className="text-xl font-black text-[#37137F]">
                    Complete Payment
                </p>
            </div>

            {amount !== undefined && amount > 0 && (
                <div className="w-full px-4 py-3 bg-[#37137F1A] rounded-2xl flex items-center justify-between">
                    <span className="text-sm font-bold text-[#37137F]">
                        Total to Pay
                    </span>
                    <span className="text-base font-black text-[#37137F]">
                        {formatNumber(amount, currency as any)}
                    </span>
                </div>
            )}

            <div className="w-full max-h-[55vh] overflow-y-auto px-0.5">
                <PaymentElement
                    options={{
                        layout: "tabs",
                    }}
                />
            </div>

            {errorMessage && (
                <p className="text-xs font-semibold text-red-600 text-center">
                    {errorMessage}
                </p>
            )}

            <div className="w-full pt-2 border-t border-[#E8E8E8]">
                <CustomButton
                    type="submit"
                    loading={isProcessing}
                    isDisabled={!stripe || !elements || isProcessing}
                    rounded="999px"
                    height="50px"
                >
                    {amount && amount > 0
                        ? `Pay ${formatNumber(amount, currency as any)}`
                        : "Pay Now"}
                </CustomButton>
            </div>
        </form>
    );
}

interface StripePaymentTabProps {
    clientSecret: string;
    amount?: number;
    currency?: string;
    onSuccess: () => void;
    onBack: () => void;
}

export default function StripePaymentTab({
    clientSecret,
    amount,
    currency,
    onSuccess,
    onBack,
}: StripePaymentTabProps) {
    const [stripeInstance, setStripeInstance] = useState<Stripe | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        setLoadError(false);

        getStripe().then((stripe) => {
            if (!active) return;
            if (!stripe) {
                setLoadError(true);
            } else {
                setStripeInstance(stripe);
            }
        });

        return () => {
            active = false;
        };
    }, [attempt]);

    if (loadError) {
        return (
            <div className="w-full flex flex-col items-center gap-4 py-6 px-2 text-center text-[#37137F]">
                <p className="text-base font-bold">
                    Unable to load payment form
                </p>
                <p className="text-xs text-[#444]">
                    Please check your internet connection or disable any ad/content blocker and try again.
                </p>
                <div className="w-full flex gap-3 pt-2">
                    <CustomButton
                        type="button"
                        bgColor="#37137F1A"
                        color="#37137F"
                        rounded="999px"
                        height="46px"
                        onClick={onBack}
                    >
                        Back
                    </CustomButton>
                    <CustomButton
                        type="button"
                        rounded="999px"
                        height="46px"
                        onClick={() => setAttempt((prev) => prev + 1)}
                    >
                        Retry
                    </CustomButton>
                </div>
            </div>
        );
    }

    if (!stripeInstance) {
        return (
            <div className="w-full py-12 flex items-center justify-center text-sm font-semibold text-[#37137F]">
                Loading payment form...
            </div>
        );
    }

    return (
        <Elements
            stripe={stripeInstance}
            options={{
                clientSecret,
                appearance: {
                    theme: "stripe",
                    variables: {
                        colorPrimary: "#37137F",
                        colorText: "#1E1E1E",
                        borderRadius: "12px",
                        fontFamily: "Poppins, sans-serif",
                    },
                },
            }}
        >
            <StripeCheckoutInner
                amount={amount}
                currency={currency}
                onSuccess={onSuccess}
                onBack={onBack}
            />
        </Elements>
    );
}
