import CustomButton from "../shared/customButton";
import { formatNumber } from "../../utils/numberFormat";
import { dateFormat, timeFormat } from "../../utils/dateFormat";
import type { IEvent } from "../../model/event";
import { IUserDetail } from "@/model/user";
import { useEffect, useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import { FaCircleCheck } from "react-icons/fa6";
import MarkdownPreview, { isContentEmpty } from "./eventDescription";

export default function TicketSelectionTab({
    event,
    payload,
    user,
    totalPrices,
    serviceFees,
    payForTicket,
    payForTicketFree,
    getTicketCount,
    updateTicket,
    handlePreview,
    handleDiscount,
    discountData,
    isLoading,
    donation,
    setDonation,
}: {
    event: IEvent;
    user: IUserDetail;
    payload: { numberOfTickets: number; ticketTypeId: string }[];
    totalPrices: number;
    serviceFees: number;
    payForTicket: any;
    payForTicketFree: any;
    getTicketCount: (id: string) => number;
    updateTicket: (id: string, action: "add" | "remove") => void;
    handlePreview: () => void;
    handleDiscount: (code: string, amount: string) => void;
    isLoading: boolean;
    discountData: any;
    donation: number;
    setDonation: (by: number) => void;
}) {

    const [code, setCode] = useState("");
    const [expandedTickets, setExpandedTickets] = useState<
        Record<string, boolean>
    >({});
    const [discountPerctage, setDiscountPerctage] = useState(0);
    const [discountPrice, setDiscountPrice] = useState(-1);

    useEffect(() => {
        if (discountData?.data?.discount && totalPrices > 0) {
            const perct =
                (discountData?.data?.discount / 100 / totalPrices) * 100;
            setDiscountPerctage(perct);
            setDiscountPrice(
                discountData?.data?.discount / 100 > totalPrices
                    ? 0
                    : totalPrices - discountData?.data?.discount / 100,
            );
        } else {
            setDiscountPerctage(0);
            setDiscountPrice(-1);
        }
    }, [discountData?.data?.discount, totalPrices]);

    const toggleTicketDetails = (ticketId: string) => {
        setExpandedTickets((prev) => ({
            ...prev,
            [ticketId]: !prev[ticketId],
        }));
    };

    const toPlainText = (content?: string) => {
        if (!content) return "";
        return content
            .replace(/<[^>]*>/g, " ")
            .replace(/&(?:amp;)?(?:nbsp|#160|#x0*a0);/gi, " ")
            .replace(/[*_~`#>]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    };

    return (
        <div className="w-full flex flex-col gap-4 items-center text-foreground ">
            <div className="pb-3 w-full flex flex-col items-center text-center gap-1 border-b border-[#E8E8E8]">
                <p className="text-xl font-black text-[#37137F] capitalize">
                    {event?.name}
                </p>
                <p className="text-xs font-bold text-[#1E1E1E]">
                    {dateFormat(event?.endTime)} &middot;{" "}
                    <span className="uppercase">{timeFormat(event?.endTime)}</span>
                </p>
                {event?.address && (
                    <p className="text-xs font-semibold text-[#1E1E1E]">
                        {event?.address}
                    </p>
                )}
            </div>

            <div className="w-full flex flex-col max-h-[55vh] gap-4 overflow-y-auto">
                {event?.ticketing?.map((item, index) => {
                    const count = getTicketCount(item._id);
                    const now = new Date();
                    const salesStarted = now >= new Date(item?.salesStartDate);
                    const salesOngoing = now < new Date(item?.salesEndDate);
                    const eventEnded =
                        Boolean(event?.eventEndDate) &&
                        now > new Date(event?.eventEndDate);
                    const isSoldOut = item?.spotsLeft === 0;
                    const isUnavailable =
                        !salesStarted ||
                        eventEnded ||
                        !salesOngoing ||
                        isSoldOut;
                    const hasNoLimit =
                        item?.signUpLimit === 0 || !item?.signUpLimit;

                    const hasDetails = !isContentEmpty(item?.ticketDetails);
                    const plainDetails = toPlainText(item?.ticketDetails);
                    const PREVIEW_LIMIT = 105;
                    const isLongDetails = plainDetails.length > PREVIEW_LIMIT;
                    const isExpanded = Boolean(expandedTickets[item._id]);

                    return (
                        <div
                            key={item._id ?? index}
                            className="w-full border border-[#E8E4F3] rounded-2xl flex flex-col p-4 bg-white shadow-[0_1px_6px_rgba(0,0,0,0.03)]"
                        >
                            <div className="w-full flex items-center justify-between gap-3">
                                <div className="flex flex-col gap-0.5 min-w-0">
                                    <p className="text-sm font-semibold text-[#37137F] capitalize">
                                        {item?.ticketType}
                                    </p>
                                    <div className="flex items-baseline flex-wrap gap-1.5">
                                        <p className="font-black text-xl text-[#37137F]">
                                            {formatNumber(
                                                item?.ticketPrice / 100,
                                                event?.currency as any,
                                            )}
                                        </p>
                                        <p className="text-xs font-medium text-[#37137F]">
                                            ({item?.spotsLeft ?? 0} Tickets Available)
                                        </p>
                                    </div>
                                    <p className="text-xs font-medium text-[#37137F] mt-0.5">
                                        {"Sale Ends On " +
                                            dateFormat(item?.salesEndDate)}
                                    </p>
                                </div>

                                {isUnavailable ? (
                                    !salesStarted ? (
                                        <div className="shrink-0 bg-[#37137F1A] text-[#37137F] px-3 py-2 rounded-xl text-center max-w-[130px]">
                                            <p className="text-[11px] font-bold leading-tight">
                                                Sales Starts{" "}
                                                {dateFormat(
                                                    item?.salesStartDate,
                                                )}
                                            </p>
                                        </div>
                                    ) : eventEnded || !salesOngoing ? (
                                        <div className="shrink-0 bg-[#B00062] text-white px-5 py-2.5 rounded-xl flex items-center justify-center">
                                            <p className="text-xs font-bold whitespace-nowrap">
                                                {eventEnded
                                                    ? "Event Ended"
                                                    : "Sales Ended"}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="shrink-0 bg-[#37137F] text-white px-6 py-2.5 rounded-xl flex items-center justify-center">
                                            <p className="text-xs font-bold whitespace-nowrap">
                                                Sold Out
                                            </p>
                                        </div>
                                    )
                                ) : hasNoLimit ? (
                                    <div className="w-fit shrink-0 gap-3 text-primary flex justify-between items-center rounded-lg">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateTicket(
                                                    item._id,
                                                    "remove",
                                                )
                                            }
                                            className="cursor-pointer"
                                        >
                                            <FaMinus size="14px" />
                                        </button>
                                        <input
                                            value={count}
                                            readOnly
                                            placeholder="0"
                                            className="focus:border-0 bg-foreground w-9 h-9 rounded-md text-white outline-none font-bold text-base text-center"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateTicket(item._id, "add")
                                            }
                                            className="cursor-pointer"
                                        >
                                            <FaPlus size="14px" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="w-fit shrink-0 gap-2 text-primary flex justify-between items-center rounded-lg">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateTicket(
                                                    item._id,
                                                    "remove",
                                                )
                                            }
                                            className="cursor-pointer"
                                        >
                                            <FaMinus size="14px" />
                                        </button>
                                        <input
                                            value={count}
                                            readOnly
                                            placeholder="0"
                                            className="focus:border-0 rounded-md bg-foreground w-8 h-8 text-white outline-none font-bold text-sm text-center"
                                        />
                                        <button
                                            type="button"
                                            disabled={
                                                item?.spotsLeft !== null &&
                                                item?.spotsLeft <= count
                                            }
                                            onClick={() =>
                                                updateTicket(item._id, "add")
                                            }
                                            className="cursor-pointer disabled:opacity-40"
                                        >
                                            <FaPlus size="14px" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {hasDetails && (
                                <div className="w-full mt-2.5 pt-2 border-t border-[#F2EFF8]">
                                    {isLongDetails && !isExpanded ? (
                                        <p className="text-xs leading-relaxed text-[#111111]">
                                            {plainDetails
                                                .slice(0, PREVIEW_LIMIT)
                                                .trimEnd()}
                                            ...{" "}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleTicketDetails(
                                                        item._id,
                                                    )
                                                }
                                                className="text-[#B00062] font-semibold hover:opacity-80 transition-opacity cursor-pointer inline"
                                            >
                                                View more
                                            </button>
                                        </p>
                                    ) : (
                                        <div className="flex flex-col gap-1">
                                            <MarkdownPreview
                                                content={item?.ticketDetails}
                                                className="text-xs leading-relaxed text-[#111111]"
                                            />
                                            {isLongDetails && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleTicketDetails(
                                                            item._id,
                                                        )
                                                    }
                                                    className="self-start text-xs text-[#B00062] font-semibold hover:opacity-80 transition-opacity cursor-pointer"
                                                >
                                                    View less
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}

                {event?.fundRaiser?.organizations?.[0]?._id && (
                    <div className=" w-full flex items-center px-2 p-1 gap-2 border border-foreground rounded-lg ">
                        <div className=" w-75 ">
                            <p className=" text-sm font-bold ">
                                Please make a donation
                            </p>
                        </div>
                        <input
                            onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === "") {
                                    setDonation(0);
                                    return;
                                }
                                const parsed = Number(raw);
                                if (!Number.isNaN(parsed) && parsed >= 0) {
                                    setDonation(parsed);
                                }
                            }}
                            value={donation === 0 ? "" : donation}
                            placeholder="0.00"
                            type="text"
                            inputMode="decimal"
                            className=" hover:border-0 active:border-0 focus:border-0 px-2 w-25 font-semibold rounded-lg h-8.75 "
                        />
                    </div>
                )}
                {totalPrices > 0 && (
                    <div className=" w-full flex items-center p-1 gap-1 border border-foreground rounded-lg ">
                        <input
                            onChange={(e) => setCode(e.target.value)}
                            value={
                                discountData?.data?.code
                                    ? discountData?.data?.code
                                    : code
                            }
                            className=" hover:border-0 active:border-0 focus:border-0 px-2 w-full font-semibold rounded-lg h-8.75 "
                        />
                        <div className=" w-fit ">
                            {!discountData?.data?.discount && (
                                <CustomButton
                                    loading={isLoading}
                                    onClick={() =>
                                        handleDiscount(
                                            code,
                                            totalPrices * 100 + "",
                                        )
                                    }
                                    isDisabled={code ? false : true}
                                    fontSize="12px"
                                    height="35px"
                                >
                                    Apply Promo/Voucher Code
                                </CustomButton>
                            )}
                            {discountData?.data?.discount && (
                                <div className=" mr-2 ">
                                    <FaCircleCheck size={20} color="green" />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="w-full p-4 bg-[#37137F1A] rounded-2xl flex flex-col">
                    <div className="grid grid-cols-2 text-primary gap-3 w-full mt-1">
                        <p className="text-sm font-bold">Ticket Price</p>
                        <p className="font-black text-right">
                            {formatNumber(totalPrices, event?.currency as any)}
                        </p>
                        <p
                            className={` ${discountPerctage > 0 ? "" : "hidden"} text-sm font-bold `}
                        >
                            Discount(%)
                        </p>
                        <p
                            className={` ${discountPerctage > 0 ? "" : "hidden"} font-black text-right `}
                        >
                            {formatNumber(discountPerctage)}
                        </p>
                        <p
                            className={` ${discountPerctage > 0 ? "" : "hidden"} text-sm font-bold `}
                        >
                            Discount Prize
                        </p>
                        <p
                            className={` ${discountPerctage > 0 ? "" : "hidden"} font-black text-right `}
                        >
                            {formatNumber(
                                discountPrice,
                                event?.currency as any,
                            )}
                        </p>
                        <p
                            className={` ${donation ? "" : " hidden "} text-sm font-bold `}
                        >
                            Donation
                        </p>
                        <p
                            className={` ${donation ? "" : " hidden "} font-black text-right `}
                        >
                            {formatNumber(donation, event?.currency as any)}
                        </p>
                        <p className="text-sm font-bold">Service Fee</p>
                        <p className="font-black text-right">
                            {formatNumber(
                                totalPrices > 0 || donation ? serviceFees : 0,
                                event?.currency as any,
                            )}
                        </p>
                        <p className="text-sm font-bold">Total</p>
                        <p className="font-black text-right">
                            {formatNumber(
                                discountPerctage > 0
                                    ? discountPrice + serviceFees + donation
                                    : totalPrices > 0 || donation > 0
                                        ? totalPrices + serviceFees + donation
                                        : totalPrices + donation,
                                event?.currency as any,
                            )}
                        </p>
                    </div>
                </div>
                {user?.fullname && (
                    <div className=" w-full py-4 flex flex-col items-center text-center gap-2  ">
                        <p className=" font-bold text-foreground ">
                            Signed In As
                        </p>
                        <div className=" flex flex-col text-black ">
                            <p className=" font-semibold ">{user?.fullname}</p>
                            <p className=" font-semibold ">{user?.phone}</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="w-full flex items-center border-t justify-between border-[#E8E8E8]">
                <CustomButton
                    loading={
                        payForTicket?.isPending || payForTicketFree?.isPending
                    }
                    isDisabled={
                        (payload.length === 0 && donation === 0) ||
                        payForTicket?.isPending ||
                        payForTicketFree?.isPending
                    }
                    onClick={handlePreview}
                    rounded="44px"
                    height="50px"
                >
                    Proceed
                </CustomButton>
            </div>
        </div>
    );
}
