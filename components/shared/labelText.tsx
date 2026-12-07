import React from "react"

export default function LabelText(
    {
        children
    } : {
        children: React.ReactNode
    }
) {
    return(
        <div className=" w-fit h-[32px] mx-auto rounded-lg bg-[#37137F26] flex justify-center items-center px-4 " >
            <p className=" text-[13px] font-extrabold text-[#37137F] " >{children}</p>
        </div>
    )
}