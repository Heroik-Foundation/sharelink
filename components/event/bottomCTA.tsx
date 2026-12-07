"use client"; 
import CustomButton from "../shared/customButton";
import { IEvent } from "@/model/event";

export default function BottomCTA({ event, onJoin, onDonate }: {
    event: IEvent,
    onJoin: ()=> void,
    onDonate: ()=> void,
    setShowHost: ()=> void,
}) { 
    return (
        <div className="lg:relative fixed bottom-0 left-0 right-0 z-30 w-full flex flex-col gap-6 bg-white lg:bg-transparent px-4 lg:px-0 pb-4 lg:pb-0 pt-2 lg:pt-0 lg:shadow-none shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
            {event?.fundRaiser?.fundRaisingGoal ? (
                <CustomButton rounded="999px" height="52px" onClick={onDonate}>
                    Give Now
                </CustomButton>
            ) : (
                <CustomButton rounded="999px" height="52px" onClick={onJoin}>
                    Join Event
                </CustomButton>
            )}
        </div>
    );
}
