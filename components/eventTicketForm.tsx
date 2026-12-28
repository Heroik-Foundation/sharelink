"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import httpService from "@/utils/httpService";
import type { IEvent } from "../model/event";
import useAuth from "../hooks/useAuth";
import { ForgotPasswordTab, LoginTab, SignupTab, VerifyOtpTab } from "./forms";
import TicketSelectionTab from "./event/TicketSelectionTab";
import TicketPreviewTab from "./event/TicketPreviewTab";
import FoodMenuTab, {
    type FoodAllergiesState,
    type FoodSelectionItem,
} from "./event/FoodMenuTab";
import ProductSelectionTab, {
    type ProductPayload,
} from "./event/ProductSelectionTab";
import HybridTypeTab from "./event/HybridTypeTab";
import CheckoutDetailsTab from "./event/CheckoutDetailsTab";
import StripePaymentTab from "./event/StripePaymentTab";
import { AppDownloadTab, SuccessTab } from "./event/SuccessTab";

type TicketPayload = {
    numberOfTickets: number;
    ticketTypeId: string;
};

const STRIPE_FEES: Record<string, { percentage: number; fixed: number }> = {
    gbp: { percentage: 0.015, fixed: 0.2 },
    usd: { percentage: 0.029, fixed: 0.3 },
    eur: { percentage: 0.015, fixed: 0.25 },
    aud: { percentage: 0.0175, fixed: 0.3 },
    cad: { percentage: 0.029, fixed: 0.3 },
    nzd: { percentage: 0.0265, fixed: 0.3 },
    default: { percentage: 0.0325, fixed: 0.3 },
};

const BASE_HIROEK_FEE = 1;

export default function EventTicketForm({
    event,
    convert,
    isInvitation = false,
    guestInvitationToken,
}: {
    setOpen?: any;
    event: IEvent;
    convert: any;
    isInvitation?: boolean;
    guestInvitationToken?: string;
}) {
    const {
        formikSignup,
        signupMutation,
        formikVerify,
        verifyMutation,
        formik,
        tab,
        isLoading,
        setTab,
        payForTicket,
        payForTicketFree,
        email,
        forgotMutation,
        formikForgotPassword,
        paymentUrl,
        clientSecret,
        setClientSecret,
        discountCode,
        user,
        userDataMutation,
    } = useAuth(undefined, 2);

    const [payload, setPayload] = useState<TicketPayload[]>([]);
    const [selectedProducts, setSelectedProducts] = useState<ProductPayload[]>(
        [],
    );
    const [foodSelections, setFoodSelections] = useState<FoodSelectionItem[]>(
        [],
    );
    const [foodAllergies, setFoodAllergies] = useState<FoodAllergiesState>({
        hasAllergies: null,
        details: "",
    });
    const [totalPrices, setTotalPrices] = useState(0);
    const [totalProductPrices, setTotalProductPrices] = useState(0);
    const [donation, setDonation] = useState(0);
    const [serviceFees, setServiceFees] = useState(0);
    const [ticketEventType, setTicketEventType] = useState<
        "in-person" | "online"
    >("in-person");
    const [hasSelectedHybridType, setHasSelectedHybridType] = useState(false);
    const [checkoutUser, setCheckoutUser] = useState<{
        fullname: string;
        email: string;
        phone: string;
    } | null>(null);
    const isHybrid = event?.eventType?.toLowerCase() === "hybrid";
    const isWaitlist = event?.eventStatus?.toLowerCase() === "waitlist";
    const activeUser = user?.email ? user : (checkoutUser as any);

    const waitlistMutation = useMutation({
        mutationFn: (data: any) =>
            httpService.post(`/events/gift-ticket/${event?._id}`, data),
        onSuccess: () => {
            toast.success("Successfully joined waitlist!");
            setTab(4);
        },
        onError: (error: any) => {
            toast.danger(
                error?.response?.data?.error?.details?.message ||
                    error?.response?.data?.message ||
                    "Failed to submit waitlist request",
            );
        },
    });
    const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL as string;

    const userId =
        typeof window !== "undefined" ? sessionStorage.getItem("userId") : null;
    const token =
        typeof window !== "undefined"
            ? sessionStorage.getItem("access_token")
            : null;

    const totalTickets = payload.reduce(
        (total, item) => total + item.numberOfTickets,
        0,
    );

    const totalProducts = selectedProducts.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const foodMenuCategories = event?.foodMenu?.categories ?? [];
    const eventProducts = event?.products ?? [];

    const hasFoodMenu = Boolean(
        event?.foodMenu?.enabled &&
        foodMenuCategories.length > 0 &&
        payload.length > 0,
    );
    const hasProducts = eventProducts.length > 0;

    const getTicketCount = (ticketTypeId: string): number =>
        payload.find((p) => p.ticketTypeId === ticketTypeId)?.numberOfTickets ??
        0;

    const getProductCount = (productId: string): number =>
        selectedProducts.find((p) => p.productId === productId)?.quantity ?? 0;

    const updateTicket = (ticketTypeId: string, action: "add" | "remove") => {
        if (action === "add") {
            if (isInvitation && totalTickets >= 1) {
                toast.danger("You can only select 1 ticket for this invitation.");
                return;
            }

            const targetTicket = event?.ticketing?.find(
                (t) => t._id === ticketTypeId,
            );
            const isTargetFree = (targetTicket?.ticketPrice ?? 0) === 0;

            const existingFreeTicket = payload.find((p) => {
                if (p.numberOfTickets <= 0) return false;
                const ticket = event?.ticketing?.find(
                    (t) => t._id === p.ticketTypeId,
                );
                return (ticket?.ticketPrice ?? 0) === 0;
            });

            const existingPaidTicket = payload.find((p) => {
                if (p.numberOfTickets <= 0) return false;
                const ticket = event?.ticketing?.find(
                    (t) => t._id === p.ticketTypeId,
                );
                return (ticket?.ticketPrice ?? 0) > 0;
            });

            if (
                existingFreeTicket &&
                existingFreeTicket.ticketTypeId !== ticketTypeId
            ) {
                if (isTargetFree) {
                    toast.danger(
                        "You cannot select another ticket when a free ticket is selected.",
                    );
                } else {
                    toast.danger(
                        "You cannot select a paid ticket when a free ticket is selected.",
                    );
                }
                return;
            }

            if (existingPaidTicket && isTargetFree) {
                toast.danger(
                    "You cannot select a free ticket when a paid ticket is already selected.",
                );
                return;
            }
        }

        setPayload((prev) => {
            const existing = prev.find((p) => p.ticketTypeId === ticketTypeId);

            if (existing) {
                const newCount =
                    action === "add"
                        ? existing.numberOfTickets + 1
                        : existing.numberOfTickets - 1;

                if (newCount <= 0)
                    return prev.filter((p) => p.ticketTypeId !== ticketTypeId);

                return prev.map((p) =>
                    p.ticketTypeId === ticketTypeId
                        ? { ...p, numberOfTickets: newCount }
                        : p,
                );
            }

            if (action === "add")
                return [...prev, { ticketTypeId, numberOfTickets: 1 }];

            return prev;
        });
    };

    const updateProduct = (productId: string, action: "add" | "remove") => {
        setSelectedProducts((prev) => {
            const existing = prev.find((p) => p.productId === productId);

            if (existing) {
                const newQty =
                    action === "add"
                        ? existing.quantity + 1
                        : existing.quantity - 1;

                if (newQty <= 0) {
                    return prev.filter((p) => p.productId !== productId);
                }

                return prev.map((p) =>
                    p.productId === productId ? { ...p, quantity: newQty } : p,
                );
            }

            if (action === "add") {
                return [...prev, { productId, quantity: 1 }];
            }

            return prev;
        });
    };

    const toggleFoodOption = (categoryId: string, optionId: string) => {
        setFoodSelections((prev) => {
            const existing = prev.find((c) => c.categoryId === categoryId);

            if (existing) {
                const hasOption = existing.optionIds.includes(optionId);
                const nextOptionIds = hasOption
                    ? existing.optionIds.filter((id) => id !== optionId)
                    : [...existing.optionIds, optionId];

                if (nextOptionIds.length === 0) {
                    return prev.filter((c) => c.categoryId !== categoryId);
                }

                return prev.map((c) =>
                    c.categoryId === categoryId
                        ? { ...c, optionIds: nextOptionIds }
                        : c,
                );
            }

            return [...prev, { categoryId, optionIds: [optionId] }];
        });
    };

    const goToPreviewOrLogin = () => setTab(activeUser?.email ? 5 : 3);

    const handleAfterTicketSelection = () => {
        if (!activeUser?.email) {
            setTab(3);
            return;
        }
        if (hasFoodMenu) {
            setTab(8);
            return;
        }
        if (hasProducts) {
            setTab(9);
            return;
        }
        setTab(5);
    };

    const handleSubmit = () => {
        const cleanedFoodSelections = foodSelections.filter(
            (item) => item.optionIds.length > 0,
        );

        const payloadData: Parameters<typeof payForTicket.mutate>[0] = {
            eventId: event?._id,
            donationAmount: Math.round(donation * 100),
            ...(isHybrid ? { ticketEventType } : {}),
            ...(isInvitation && guestInvitationToken
                ? { guestInvitationToken }
                : {}),
            ...(payload.length > 0 ? { ticketTypes: payload } : {}),
            ...(discountCode?.data?.data?.code
                ? { discountCode: discountCode.data.data.code }
                : {}),
            ...(selectedProducts.length > 0
                ? { products: selectedProducts }
                : {}),
            ...(payload.length > 0 && cleanedFoodSelections.length > 0
                ? { foodSelections: cleanedFoodSelections }
                : {}),
            ...(payload.length > 0 && foodAllergies.hasAllergies !== null
                ? {
                    foodAllergies: {
                        hasAllergies: foodAllergies.hasAllergies,
                        ...(foodAllergies.hasAllergies &&
                            foodAllergies.details.trim()
                            ? { details: foodAllergies.details.trim() }
                            : {}),
                    },
                }
                : {}),
        };

        if (isWaitlist) {
            waitlistMutation.mutate(payloadData);
            return;
        }

        payForTicket.mutate(payloadData);
    };

    // Fetch user data on mount if userId exists
    useEffect(() => {
        if (!userId) return;
        userDataMutation?.mutate(userId);
    }, [userId]);

    // Skip to hybrid selection or ticket selection if already logged in
    useEffect(() => {
        if (isHybrid && !hasSelectedHybridType && tab === 2) {
            setTab(11);
        } else if (user?.fullname && tab === 0) {
            setTab(isHybrid && !hasSelectedHybridType ? 11 : 2);
        }
    }, [isHybrid, hasSelectedHybridType]);

    // Recalculate ticket subtotal whenever payload or event changes
    useEffect(() => {
        if (isInvitation) {
            setTotalPrices(0);
            return;
        }
        const total = payload.reduce((sum, selected) => {
            const ticket = event?.ticketing?.find(
                (t) => t._id === selected.ticketTypeId,
            );
            return ticket
                ? sum + ticket.ticketPrice * selected.numberOfTickets
                : sum;
        }, 0);
        setTotalPrices(total / 100);
    }, [event, payload]);

    // Recalculate product subtotal whenever selectedProducts or event changes
    useEffect(() => {
        const total = selectedProducts.reduce((sum, selected) => {
            const product = event?.products?.find(
                (p) => p._id === selected.productId,
            );
            return product
                ? sum + (product.price ?? 0) * selected.quantity
                : sum;
        }, 0);
        setTotalProductPrices(total);
    }, [event, selectedProducts]);

    // Recalculate service fee whenever subtotal, products, donation, or currency changes
    useEffect(() => {
        const subtotal = donation + totalPrices + totalProductPrices;
        if (subtotal <= 0) {
            setServiceFees(0);
            return;
        }

        const currency = event?.currency?.toLowerCase() ?? "default";
        const stripeFee = STRIPE_FEES[currency] ?? STRIPE_FEES.default;
        const rate = convert?.[currency] ?? convert?.gbp ?? 1;
        const hiroekFee = Math.round(BASE_HIROEK_FEE * rate * 100) / 100;

        const fee =
            Math.round(
                (hiroekFee +
                    subtotal * stripeFee.percentage +
                    stripeFee.fixed) *
                100,
            ) / 100;

        setServiceFees(fee);
    }, [totalPrices, totalProductPrices, event?.currency, donation, convert]);

    // Listen for payment confirmation via socket
    useEffect(() => {
        if (!userId) return;

        const socket = io(BASE_URL?.replace("/api", ""), { auth: { token } });
        socket.on(`ticket-payment-${userId}`, () => setTab(4));
        socket.on(`donation-status-${userId}`, () => setTab(4));

        return () => {
            socket.disconnect();
        };
    }, [userId, BASE_URL, token]);

    const sharedPaymentProps = {
        payForTicket,
        payForTicketFree,
        payload,
    };

    const sharedPricingProps = {
        totalPrices,
        serviceFees,
        event,
    };

    const handleDiscount = (code: string, amount: string) => {
        discountCode.mutate({
            code: code,
            amount: amount,
        });
    };

    const rawDiscount = discountCode?.data?.data?.discount
        ? discountCode.data.data.discount / 100
        : 0;
    const effectiveTicketPrice =
        rawDiscount > 0 && totalPrices > 0
            ? Math.max(0, totalPrices - rawDiscount)
            : totalPrices;
    const hasCharge =
        effectiveTicketPrice > 0 || donation > 0 || totalProductPrices > 0;
    const grandTotal =
        effectiveTicketPrice +
        donation +
        totalProductPrices +
        (hasCharge ? serviceFees : 0);

    return (
        <div className=" text-foreground ">
            {tab === 0 && (
                <SignupTab
                    formikSignup={formikSignup}
                    signupMutation={signupMutation}
                    setTab={setTab}
                    isLoading={isLoading}
                />
            )}

            {tab === 1 && (
                <VerifyOtpTab
                    formikVerify={formikVerify}
                    verifyMutation={verifyMutation}
                    isLoading={isLoading}
                    email={email}
                />
            )}

            {tab === 3 && (
                <CheckoutDetailsTab
                    eventId={event?._id ?? ""}
                    onBack={() => setTab(2)}
                    onSuccess={(details) => {
                        setCheckoutUser({
                            fullname: details.fullname,
                            email: details.email,
                            phone: details.phone,
                        });
                        if (hasFoodMenu) {
                            setTab(8);
                        } else if (hasProducts) {
                            setTab(9);
                        } else {
                            setTab(5);
                        }
                    }}
                />
            )}

            {tab === 10 && (
                <ForgotPasswordTab
                    formikForgotPassword={formikForgotPassword}
                    forgotMutation={forgotMutation}
                    setTab={setTab}
                    isLoading={isLoading}
                />
            )}

            {tab === 7 && clientSecret && (
                <StripePaymentTab
                    clientSecret={clientSecret}
                    amount={grandTotal}
                    currency={event?.currency}
                    onSuccess={() => {
                        setClientSecret("");
                        setTab(4);
                    }}
                    onBack={() => setTab(5)}
                />
            )}

            {tab === 7 && !clientSecret && paymentUrl && (
                <div className="w-full flex flex-col h-[80vh]">
                    <iframe
                        src={paymentUrl}
                        width="100%"
                        height="100%"
                        className="rounded-xl border-0"
                        allow="payment *"
                    />
                </div>
            )}

            {tab === 11 && (
                <HybridTypeTab
                    selectedType={ticketEventType}
                    onSelect={setTicketEventType}
                    onContinue={() => {
                        setHasSelectedHybridType(true);
                        setTab(2);
                    }}
                />
            )}

            {tab === 2 && (
                <TicketSelectionTab
                    {...sharedPaymentProps}
                    {...sharedPricingProps}
                    isInvitation={isInvitation}
                    handleDiscount={handleDiscount}
                    user={activeUser}
                    discountData={discountCode.data}
                    isLoading={discountCode.isPending}
                    getTicketCount={getTicketCount}
                    updateTicket={updateTicket}
                    handlePreview={handleAfterTicketSelection}
                    donation={donation}
                    setDonation={setDonation}
                />
            )}

            {tab === 8 && (
                <FoodMenuTab
                    categories={foodMenuCategories}
                    foodSelections={foodSelections}
                    onToggleOption={toggleFoodOption}
                    foodAllergies={foodAllergies}
                    setFoodAllergies={setFoodAllergies}
                    onBack={() => setTab(2)}
                    onProceed={() =>
                        hasProducts ? setTab(9) : goToPreviewOrLogin()
                    }
                />
            )}

            {tab === 9 && (
                <ProductSelectionTab
                    event={event}
                    products={eventProducts}
                    getProductCount={getProductCount}
                    updateProduct={updateProduct}
                    onBack={() => setTab(hasFoodMenu ? 8 : 2)}
                    onProceed={goToPreviewOrLogin}
                />
            )}

            {tab === 5 && (
                <TicketPreviewTab
                    {...sharedPaymentProps}
                    {...sharedPricingProps}
                    totalProductPrices={totalProductPrices}
                    totalProducts={totalProducts}
                    hasProducts={hasProducts}
                    discountData={discountCode.data}
                    user={activeUser}
                    totalTickets={totalTickets}
                    handleSubmit={handleSubmit}
                    onBack={() =>
                        setTab(hasProducts ? 9 : hasFoodMenu ? 8 : 2)
                    }
                    isLoading={isLoading || waitlistMutation.isPending}
                    donation={donation}
                    setDonation={setDonation}
                />
            )}

            {tab === 4 && <SuccessTab event={event} setTab={setTab} />}

            {tab === 6 && <AppDownloadTab />}
        </div>
    );
}
