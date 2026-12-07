import { useState, useEffect, useRef } from "react";
import { LabelText } from "./shared";

const CountdownTimer = ({ targetTime }: { targetTime: string }) => {
    const [timeLeft, setTime] = useState({} as any);
    const intervalRef: any = useRef(null);

    useEffect(() => {
        const target = new Date(targetTime).getTime();

        const updateCountdown = () => {
            const now = Date.now();
            const diff = target - now;

            if (diff <= 0) {
                clearInterval(intervalRef.current);
                setTime(null);
                return;
            }

            const seconds = Math?.floor((diff / 1000) % 60);
            const minutes = Math?.floor((diff / 1000 / 60) % 60);
            const hours = Math?.floor((diff / (1000 * 60 * 60)) % 24);
            const days = Math?.floor(diff / (1000 * 60 * 60 * 24));

            setTime({ days, hours, minutes, seconds });
        };

        updateCountdown(); // Initial run
        intervalRef.current = setInterval(updateCountdown, 1000);

        return () => clearInterval(intervalRef.current);
    }, [targetTime]);

    const units = [
        { label: "Days", value: timeLeft?.days ?? 0 },
        { label: "Hours", value: timeLeft?.hours ?? 0 },
        { label: "Minutes", value: timeLeft?.minutes ?? 0 },
        { label: "Seconds", value: timeLeft?.seconds ?? 0 },
    ];

    return (
        <div className="w-full flex flex-col gap-3 items-center">
            <LabelText>Event Countdown</LabelText>
            <div className="grid grid-cols-4 gap-3 w-full max-w-[340px]">
                {units.map((unit) => (
                    <div
                        key={unit.label}
                        className="flex flex-col items-center gap-1.5"
                    >
                        <div className="w-full h-[82px] flex justify-center items-center bg-[#37137F4D] text-[34px] text-[#37137F] font-black rounded-xl leading-none">
                            <span>{unit.value}</span>
                        </div>
                        <p className="text-xs text-[#37137F] font-extrabold">
                            {unit.label}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CountdownTimer;
