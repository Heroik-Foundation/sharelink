"use client";

import React, { useEffect, useState } from "react";
import type { Stripe } from "@stripe/stripe-js";
import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
    Elements,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js";
import { IoChevronBack } from "react-icons/io5";
import { toast } from "@heroui/react";
import CustomButton from "../shared/customButton";
import { formatNumber } from "@/utils/numberFormat";
import { getStripe } from "@/utils/stripe";

interface StripeCheckoutInnerProps {
    clientSecret: string;
    amount?: number;
    currency?: string;
    onSuccess: () => void;
    onBack: () => void;
}

const ELEMENT_STYLE = {
    base: {
        fontSize: "15px",
        color: "#1E1E1E",
        fontFamily: "Poppins, sans-serif",
        "::placeholder": {
            color: "#8E8E93",
        },
    },
    invalid: {
        color: "#E53935",
    },
};

function StripeCheckoutInner({
    clientSecret,
    amount,
    currency,
    onSuccess,
    onBack,
}: StripeCheckoutInnerProps) {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [readyCount, setReadyCount] = useState(0);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const isElementReady = readyCount >= 3;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!stripe || !elements) return;

        const cardNumber = elements.getElement(CardNumberElement);
        if (!cardNumber) return;

        setIsProcessing(true);
        setErrorMessage(null);

        try {
            const { error, paymentIntent } = await stripe.confirmCardPayment(
                clientSecret,
                {
                    payment_method: {
                        card: cardNumber,
                    },
                },
            );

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
            className="w-full flex flex-col gap-4 text-[#37137F] pt-1 pb-2"
        >
            <div className="w-full relative flex items-center justify-center min-h-9 border-b border-[#E8E8E8] pb-3 shrink-0">
                <button
                    type="button"
                    aria-label="Go back"
                    onClick={onBack}
                    disabled={isProcessing}
                    className="absolute left-0 text-[#37137F] cursor-pointer hover:opacity-80 transition-opacity disabled:opacity-40"
                >
                    <IoChevronBack size="20px" />
                </button>
                <p className="text-lg sm:text-xl font-black text-[#37137F]">
                    Payment Information
                </p>
            </div>

            <div className="w-full flex flex-col gap-3 px-0.5 min-w-0">
                {!isElementReady && (
                    <div className="w-full py-10 flex items-center justify-center text-sm font-semibold text-[#37137F]">
                        Loading payment form...
                    </div>
                )}

                <div
                    className={
                        isElementReady
                            ? "w-full flex flex-col gap-3.5"
                            : "fixed -left-2499.75 opacity-0 pointer-events-none"
                    }
                >
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#37137F]">
                            Card number
                        </label>
                        <div className="w-full rounded-xl border border-[#E5E0F0] bg-white px-3.5 py-3 focus-within:border-[#37137F] focus-within:ring-1 focus-within:ring-[#37137F] transition-all">
                            <CardNumberElement
                                onReady={() => setReadyCount((c) => c + 1)}
                                options={{
                                    showIcon: true,
                                    style: ELEMENT_STYLE,
                                }}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#37137F]">
                                Expiration date
                            </label>
                            <div className="w-full rounded-xl border border-[#E5E0F0] bg-white px-3.5 py-3 focus-within:border-[#37137F] focus-within:ring-1 focus-within:ring-[#37137F] transition-all">
                                <CardExpiryElement
                                    onReady={() => setReadyCount((c) => c + 1)}
                                    options={{ style: ELEMENT_STYLE }}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-bold text-[#37137F]">
                                Security code
                            </label>
                            <div className="w-full rounded-xl border border-[#E5E0F0] bg-white px-3.5 py-3 focus-within:border-[#37137F] focus-within:ring-1 focus-within:ring-[#37137F] transition-all">
                                <CardCvcElement
                                    onReady={() => setReadyCount((c) => c + 1)}
                                    options={{ style: ELEMENT_STYLE }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {errorMessage && (
                    <p className="text-xs font-semibold text-red-600 text-center mt-2">
                        {errorMessage}
                    </p>
                )}
            </div>

            <div className="w-full pt-2 border-t border-[#E8E8E8] shrink-0">
                <CustomButton
                    type="submit"
                    loading={isProcessing}
                    isDisabled={!stripe || !elements || isProcessing}
                    rounded="999px"
                    height="50px"
                >
                    Finalise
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
                    rules: {
                        ".Logo": {
                            display: "none",
                        },
                    },
                },
            }}
        >
            <StripeCheckoutInner
                clientSecret={clientSecret}
                amount={amount}
                currency={currency}
                onSuccess={onSuccess}
                onBack={onBack}
            />
        </Elements>
    );
}
