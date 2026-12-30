import { IoChevronBack } from "react-icons/io5";
import CustomButton from "../shared/customButton";
import { formatNumber } from "../../utils/numberFormat";
import { textLimit } from "../../utils/textlimit";
import type { IEvent } from "../../model/event";
import { IUserDetail } from "@/model/user";
import { useState, useEffect } from "react";

export default function TicketPreviewTab({
    event,
    user,
    totalPrices,
    totalProductPrices,
    serviceFees,
    totalTickets,
    totalProducts,
    hasProducts,
    payload,
    payForTicket,
    payForTicketFree,
    handleSubmit,
    onBack,
    discountData,
    isLoading,
    donation,
}: {
    event: IEvent;
    user: IUserDetail;
    totalPrices: number;
    totalProductPrices: number;
    serviceFees: number;
    totalTickets: number;
    totalProducts: number;
    hasProducts: boolean;
    payload: { numberOfTickets: number; ticketTypeId: string }[];
    payForTicket: any;
    payForTicketFree: any;
    handleSubmit: () => void;
    onBack: () => void;
    discountData: any;
    isLoading?: boolean;
    donation: number;
    setDonation?: (by: number) => void;
}) {
    const [discountPercentage, setDiscountPercentage] = useState(0);
    const [discountPrice, setDiscountPrice] = useState(-1);

    useEffect(() => {
        if (discountData?.data?.discount && totalPrices > 0) {
            const perct =
                (discountData?.data?.discount / 100 / totalPrices) * 100;
            setDiscountPercentage(perct);
            setDiscountPrice(
                discountData?.data?.discount / 100 > totalPrices
                    ? 0
                    : totalPrices - discountData?.data?.discount / 100,
            );
        } else {
            setDiscountPercentage(0);
            setDiscountPrice(-1);
        }
    }, [discountData?.data?.discount, totalPrices]);

    const effectiveTicketPrice =
        discountPercentage > 0 ? discountPrice : totalPrices;
    const hasCharge =
        effectiveTicketPrice > 0 || donation > 0 || totalProductPrices > 0;
    const displayServiceFee = hasCharge ? serviceFees : 0;
    const grandTotal =
        effectiveTicketPrice +
        donation +
        (totalProductPrices / 100) +
        displayServiceFee;

    const isPending =
        isLoading || payForTicket?.isPending || payForTicketFree?.isPending;

    return (
        <div className="w-full flex flex-col gap-5 text-[#111111] items-center pt-1">
            <div className="pb-2 w-full flex gap-2 justify-center items-center relative">
                <button
                    type="button"
                    aria-label="Go back"
                    className="absolute left-0 text-[#37137F] cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={onBack}
                >
                    <IoChevronBack size="20px" />
                </button>
                <p className="text-xl font-black text-[#37137F]">
                    Ticket Purchase Preview
                </p>
            </div>

            <div className="w-full flex flex-col px-2 gap-3.5 text-sm">
                <div className="w-full flex justify-between gap-4">
                    <p className="font-bold text-[#111111]">Full Name</p>
                    <p className="font-semibold text-[#111111] text-right">
                        {textLimit(user?.fullname ?? "", 30)}
                    </p>
                </div>
                <div className="w-full flex justify-between gap-4">
                    <p className="font-bold text-[#111111]">Email</p>
                    <p className="font-semibold text-[#111111] text-right">
                        {textLimit(user?.email ?? "", 30)}
                    </p>
                </div>
                <div className="w-full flex justify-between gap-4">
                    <p className="font-bold text-[#111111]">Phone Number</p>
                    <p className="font-semibold text-[#111111] text-right">
                        {user?.phone}
                    </p>
                </div>
                <div className="w-full flex justify-between gap-4">
                    <p className="font-bold text-[#111111] shrink-0">
                        Event Name
                    </p>
                    <p className="font-semibold text-[#111111] text-right">
                        {textLimit(event?.name ?? "", 50)}
                    </p>
                </div>
                <div className="w-full flex justify-between gap-4">
                    <p className="font-bold text-[#111111]">
                        Number Of Tickets
                    </p>
                    <p className="font-bold text-[#111111] text-right">
                        {formatNumber(totalTickets)}
                    </p>
                </div>
                {(hasProducts || totalProducts > 0) && (
                    <div className="w-full flex justify-between gap-4">
                        <p className="font-bold text-[#111111]">
                            Number Of Products
                        </p>
                        <p className="font-bold text-[#111111] text-right">
                            {formatNumber(totalProducts)}
                        </p>
                    </div>
                )}
            </div>

            <div className="w-full p-4 bg-[#37137F1A] rounded-2xl flex flex-col">
                <div className="grid grid-cols-2 text-[#37137F] gap-2.5 w-full">
                    <p className="text-sm font-bold">Ticket Price</p>
                    <p className="font-black text-right">
                        {formatNumber(totalPrices, event?.currency as any)}
                    </p>

                    {discountPercentage > 0 && (
                        <>
                            <p className="text-sm font-bold">Discount(%)</p>
                            <p className="font-black text-right">
                                {formatNumber(discountPercentage)}
                            </p>
                            <p className="text-sm font-bold">Discount Price</p>
                            <p className="font-black text-right">
                                {formatNumber(
                                    discountPrice,
                                    event?.currency as any,
                                )}
                            </p>
                        </>
                    )}

                    {donation > 0 && (
                        <>

                            <p className="text-sm font-bold">Donation</p>
                            <p className="font-black text-right">
                                {formatNumber(donation, event?.currency as any)}
                            </p>
                        </>
                    )}

                    <p className="text-sm font-bold">Service Fee</p>
                    <p className="font-black text-right">
                        {formatNumber(
                            displayServiceFee,
                            event?.currency as any,
                        )}
                    </p>

                    {(hasProducts || totalProducts > 0) && (
                        <>
                            <p className="text-sm font-bold">Product</p>
                            <p className="font-black text-right">
                                {formatNumber(
                                    totalProductPrices / 100,
                                    event?.currency as any,
                                )}
                            </p>
                        </>
                    )}

                    <p className="text-base font-black pt-0.5">Total</p>
                    <p className="text-base font-black text-right pt-0.5">
                        {formatNumber(grandTotal, event?.currency as any)}
                    </p>
                </div>
                <div className="w-full border-b border-[#37137F]/20 mt-3" />
            </div>

            <div className="w-full pt-2 border-t border-[#E8E8E8]">
                <CustomButton
                    loading={isPending}
                    isDisabled={
                        (payload.length === 0 &&
                            donation === 0 &&
                            totalProducts === 0) ||
                        isPending
                    }
                    onClick={handleSubmit}
                    rounded="999px"
                    height="50px"
                >
                    Proceed
                </CustomButton>
            </div>
        </div>
    );
}
