"use client";

import { useEffect, useState } from "react";
import useGetEventData from "../../../hooks/useGetEventData";

import LoadingAnimation from "../../../components/loadingAnimation";

import ModalLayout from "../../../components/shared/modalLayout";
import DonateForm from "../../../components/donateForm";
import EventTicketForm from "../../../components/eventTicketForm";
import CountdownTimer from "../../../components/countDownTimer";
import { useCurrencyData } from "@/hooks/useGetUserData";
import BottomCTA from "@/components/event/bottomCTA";
import EventDescription from "@/components/event/eventDescription";
import EventHeader from "@/components/event/eventHeader";
import EventLineup from "@/components/event/eventLineup";
import HeadlinerModal from "@/components/event/headlinerModal";
import FundraisingSection from "@/components/event/fundraisingSection";
import { IEvent, IEventLineup } from "@/model/event";
import CustomImage from "@/components/shared/customImage";
import CustomButton from "@/components/shared/customButton";
import { textLimit } from "@/utils/textlimit";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { LabelText } from "@/components/shared";
import { HiChatBubbleBottomCenterText } from "react-icons/hi2";
import { useRouter } from "next/navigation";
import useChat from "@/hooks/useChat";
import useAuth from "@/hooks/useAuth";
import { LoginTab } from "@/components/forms";
import { toast } from "@heroui/react";
import ViewMap from "@/components/shared/viewMap";

function SharePage() {
    const { isLoading, data: event } = useGetEventData();
    const { data: currencyData } = useCurrencyData();

    const { createConversation, tab, loadingConversation } = useChat();

    const router = useRouter();

    const [openDonate, setOpenDonate] = useState(false);
    const [openTicket, setOpenTicket] = useState(false);
    const [showPartner, setShowPartner] = useState(false);
    const [showHost, setShowHost] = useState(false);
    const [showImg, setShowImg] = useState(false);
    const [showType, setShowType] = useState<string | null>(null);
    // const [isLiked, setIsLiked] = useState(true);
    const [selectedHeadliner, setSelectedHeadliner] =
        useState<IEventLineup | null>(null);
    const [openHeadliner, setOpenHeadliner] = useState(false);

    const totalTickets = event?.ticketing?.reduce(
        (sum: number, t: any) => sum + (t.spotsLeft ?? 0),
        0,
    );

    const lineup: IEventLineup[] =
        event?.lineup ??
        event?.lineups ??
        event?.headliners ??
        event?.performers ??
        event?.guests ??
        [];

    const charityPartnerName =
        event?.fundRaiser?.organizations &&
            Array.isArray(event.fundRaiser.organizations) &&
            event.fundRaiser.organizations.length > 0
            ? typeof event.fundRaiser.organizations[0] === "string"
                ? event.fundRaiser.organizations[0]
                : (event.fundRaiser.organizations[0]?.name ?? "")
            : "";

    const handleShowType = (type: string) => {
        setShowType(type);
        setShowImg(true);
    };

    const handleShare = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const url = typeof window !== "undefined" ? window.location.href : "";
        try {
            if (typeof navigator !== "undefined" && navigator.share) {
                await navigator.share({
                    title: event?.name ?? "Event",
                    url,
                });
            } else if (
                typeof navigator !== "undefined" &&
                navigator.clipboard
            ) {
                await navigator.clipboard.writeText(url);
                toast.success("Event link copied!");
            }
        } catch {
            // User cancelled share sheet
        }
    };

    const handleSelectHeadliner = (member: IEventLineup) => {
        setSelectedHeadliner(member);
        setOpenHeadliner(true);
    };

    const { formik, tab: tabIndex, setTab, isLoading: loading } = useAuth();

    useEffect(() => {
        if (tabIndex === 5) {
            createConversation({
                userTwo: event?.admin?._id + "",
                userType: event?.adminType + "",
                userTwoEvent: event?._id + "",
            });
        }
    }, [tabIndex]);

    const hostName = event?.admin?.fullname
        ? event.admin.fullname + ""
        : (event?.admin?.name ?? "") + "";
    const hostAvatar = event?.admin?.photo ?? event?.admin?.logo;

    return (
        <LoadingAnimation loading={isLoading}>
            <div className="w-full min-h-screen bg-white text-[#37137F]">
                <div className="w-full max-w-[480px] lg:max-w-5xl mx-auto flex lg:flex-row flex-col gap-5 lg:gap-10 px-4 lg:px-8 pt-3 lg:py-8 pb-24 lg:pb-12">
                    {/* Left / Main Column */}
                    <div className="w-full lg:w-[58%] flex flex-col gap-4">
                        {/* Hero Image with Top-Right Share & Favorite Buttons */}
                        <div
                            onClick={() => handleShowType("event")}
                            className="w-full h-[230px] sm:h-[280px] lg:h-[320px] relative rounded-2xl overflow-hidden bg-[#F5F3FA] cursor-pointer"
                        >
                            {event?.photo && (
                                <CustomImage
                                    src={event.photo + ""}
                                    alt={event?.name ?? "Event photo"}
                                    fillContainer
                                    className="py-0!"
                                    style={{
                                        borderRadius: "16px",
                                        objectFit: "cover",
                                    }}
                                />
                            )}

                            {/* Top-Right Action Icons */}
                            {/* <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                                <button
                                    type="button"
                                    aria-label="Share event"
                                    onClick={handleShare}
                                    className="w-8 h-8 rounded-lg bg-white/95 shadow-sm flex items-center justify-center text-[#37137F] hover:bg-white transition-colors cursor-pointer"
                                >
                                    <IoShareSocialOutline className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label={
                                        isLiked
                                            ? "Remove from favorites"
                                            : "Add to favorites"
                                    }
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setIsLiked((prev) => !prev);
                                    }}
                                    className="w-8 h-8 rounded-lg bg-white/95 shadow-sm flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                                >
                                    {isLiked ? (
                                        <IoHeart className="w-4 h-4 text-[#E53935]" />
                                    ) : (
                                        <IoHeartOutline className="w-4 h-4 text-[#37137F]" />
                                    )}
                                </button>
                            </div> */}
                        </div>

                        {/* Event Host Pill Card */}
                        <button
                            type="button"
                            onClick={() => setShowHost(true)}
                            className="w-fit min-w-[175px] flex items-center gap-2.5 px-3 py-2 bg-white border border-[#E6E2F0] rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:bg-[#37137F]/5 transition-colors cursor-pointer text-left"
                        >
                            <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-[#E6E2F0] bg-[#37137F]/10">
                                {hostAvatar ? (
                                    <img
                                        className="w-full h-full object-cover"
                                        src={hostAvatar}
                                        alt={hostName || "Host"}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#37137F]">
                                        {hostName
                                            ? hostName.charAt(0).toUpperCase()
                                            : "H"}
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col items-start justify-center gap-0.5">
                                <span className="font-bold text-[10px] leading-tight text-white bg-[#37137F]/75 rounded-[5px] px-2.5 py-0.5">
                                    Event Host:
                                </span>
                                <span className="font-bold text-[13px] text-[#37137F] leading-tight">
                                    {textLimit(hostName, 18)}
                                </span>
                            </div>
                        </button>

                        {/* Event Details Card */}
                        <EventHeader
                            event={event}
                            totalTickets={totalTickets}
                        />

                        {/* Event Description */}
                        {event?.description && (
                            <div className="w-full flex flex-col gap-3 pt-1">
                                <LabelText>Event Description</LabelText>
                                <EventDescription
                                    content={event.description + ""}
                                    className="text-[13px] font-medium text-[#37137F] leading-relaxed"
                                />
                            </div>
                        )}

                        {/* Lineup */}
                        <EventLineup
                            lineup={lineup}
                            onSelect={handleSelectHeadliner}
                        />
                        <div className=" w-full lg:block hidden " >
                            {event?.address && (
                                <ViewMap
                                    lat={event?.loc?.coordinates[1]}
                                    lng={event?.loc?.coordinates[0]}
                                />
                            )}
                        </div>
                    </div>

                    {/* Right / Secondary Column */}
                    <div className="w-full lg:w-[42%] flex flex-col gap-6 lg:sticky lg:top-8">
                        {/* Donation Card */}
                        {event?.fundRaiser?.organizations &&
                            Array.isArray(event.fundRaiser.organizations) &&
                            event.fundRaiser.organizations.length > 0 && (
                                <div className="w-full bg-white rounded-[20px] border border-[#F0EDF7] shadow-[0_2px_10px_rgba(0,0,0,0.06)] py-4 px-5 flex flex-col items-center gap-3.5">
                                    <LabelText>
                                        Please Make A Donation
                                    </LabelText>
                                    <p className="font-semibold text-[13px] leading-relaxed text-[#37137F] w-full text-left">
                                        When You Join The Event, you Will Also
                                        Have The Chance To Support Our Chosen
                                        Charity Partner{" "}
                                        <span className="text-[#E5007D] font-extrabold">
                                            {charityPartnerName}
                                        </span>{" "}
                                        With A Donation.
                                    </p>
                                </div>
                            )}
                        {/* Map */}
                        {/* Event Countdown */}
                        <CountdownTimer targetTime={event?.endTime ?? ""} />

                        <div className=" w-full lg:hidden " >
                            {event?.address && (
                                <ViewMap
                                    lat={event?.loc?.coordinates[1]}
                                    lng={event?.loc?.coordinates[0]}
                                />
                            )}
                        </div>
                        {/* Fundraising */}
                        <FundraisingSection event={event} />

                        {/* Message Host & Policy */}
                        <div className="w-full flex items-center justify-between pt-2 px-1">
                            <button
                                type="button"
                                onClick={() => setShowHost(true)}
                                className="text-sm font-extrabold text-[#B00062] hover:opacity-80 transition-opacity cursor-pointer"
                            >
                                Message Event Host
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    router.push(`/policy/${event?._id}`)
                                }
                                className="text-sm font-semibold text-[#37137F] hover:opacity-80 transition-opacity cursor-pointer"
                            >
                                Policy
                            </button>
                        </div>

                        {/* Desktop CTA */}
                        <div className="lg:flex hidden w-full">
                            <BottomCTA
                                event={event as IEvent}
                                onJoin={() => setOpenTicket(true)}
                                onDonate={() => setOpenDonate(true)}
                                setShowHost={() => setShowHost(true)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Fixed Bottom CTA */}
            <div className="lg:hidden w-full">
                <BottomCTA
                    event={event as IEvent}
                    onJoin={() => setOpenTicket(true)}
                    onDonate={() => setOpenDonate(true)}
                    setShowHost={() => setShowHost(true)}
                />
            </div>

            {/* Headliner Popup Modal */}
            <HeadlinerModal
                headliner={selectedHeadliner}
                open={openHeadliner}
                setOpen={setOpenHeadliner}
            />

            {/* Modals */}
            <ModalLayout open={openDonate} setOpen={setOpenDonate}>
                <DonateForm setOpen={setOpenDonate} />
            </ModalLayout>

            <ModalLayout open={openTicket} setOpen={setOpenTicket}>
                <EventTicketForm
                    event={event as IEvent}
                    convert={currencyData}
                />
            </ModalLayout>

            <ModalLayout
                placement="center"
                width=" lg:max-w-[500px] max-w-full w-full "
                rounded="24px"
                open={showPartner}
                setOpen={setShowPartner}
            >
                <div className="w-full flex flex-col">
                    <div className="flex w-full justify-center">
                        <p className="text-primary text-center font-extrabold">
                            Charity Partner(s)
                        </p>
                    </div>
                    <div className="mt-6 flex flex-col max-h-[70vh] overflow-y-auto h-[70vh] gap-3">
                        {event?.fundRaiser?.organizations?.map((item) => {
                            return (
                                <div
                                    key={item?._id ?? item?.name}
                                    className="w-full flex items-center gap-2 shadow rounded-xl p-3"
                                >
                                    <div className="w-16 h-16 rounded-2xl">
                                        <img
                                            src={item?.logo}
                                            alt="logo"
                                            className="w-full h-full object-cover rounded-2xl"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-sm font-extrabold">
                                            {capitalizeFLetter(item?.name)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </ModalLayout>

            <ModalLayout
                placement="center"
                width=" max-w-[400px] "
                rounded="24px"
                open={showHost}
                setOpen={setShowHost}
            >
                <>
                    {tab === 0 && (
                        <div className="pb-3 px-4 flex flex-col gap-4">
                            <button
                                onClick={() =>
                                    router.push(`/user/${event?.admin?._id}`)
                                }
                                className="w-full flex items-center gap-3 px-2 bg-[#A73A7A66] bg-opacity-30 rounded-[20px] py-3"
                            >
                                <div className="w-11 h-11 rounded-full">
                                    <img
                                        className="w-full h-full rounded-full object-cover"
                                        src={
                                            event?.admin?.photo
                                                ? event?.admin?.photo
                                                : event?.admin?.logo
                                        }
                                        alt="image"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <div className="font-bold text-[12px] flex justify-center items-center text-white bg-[#37137F] rounded h-5 w-21.25">
                                        Event Host:
                                    </div>
                                    <p className="font-semibold text-[14px] text-center text-[#37137F]">
                                        {event?.admin?.fullname ??
                                            event?.admin?.name}
                                    </p>
                                </div>
                            </button>
                            <CustomButton
                                hasFrontIcon
                                icon={<HiChatBubbleBottomCenterText />}
                                height="40px"
                                rounded="999px"
                                loading={loadingConversation}
                                onClick={() =>
                                    createConversation({
                                        userTwo: event?.admin?._id + "",
                                        userType: event?.adminType + "",
                                        userTwoEvent: event?._id + "",
                                    })
                                }
                            >
                                Message Event Host
                            </CustomButton>
                            <div
                                onClick={() => setShowHost(false)}
                                role="button"
                                className="w-full flex justify-center items-center text-[#CC1B1B] font-semibold text-sm cursor-pointer"
                            >
                                Close
                            </div>
                        </div>
                    )}
                    {tab === 1 && (
                        <LoginTab
                            formik={formik}
                            isLoading={loading}
                            setTab={setTab}
                        />
                    )}
                </>
            </ModalLayout>

            <ModalLayout
                placement="center"
                width=" max-w-[400px] "
                rounded="24px"
                open={showImg}
                setOpen={setShowImg}
            >
                <div className="w-full rounded-full pt-2">
                    <img
                        className="w-full h-full rounded-[24px] object-contain"
                        src={
                            showType === "event"
                                ? event?.photo
                                : event?.admin?.photo
                                    ? event?.admin?.photo
                                    : event?.admin?.logo
                        }
                        alt="image"
                    />
                </div>
            </ModalLayout>
        </LoadingAnimation>
    );
}

export default SharePage;
