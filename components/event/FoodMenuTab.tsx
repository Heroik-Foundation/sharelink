"use client";

import { IFoodMenuCategory } from "@/model/event";
import { IoArrowForward, IoCheckmark, IoChevronBack } from "react-icons/io5";
import CustomButton from "../shared/customButton";

export interface FoodSelectionItem {
    categoryId: string;
    optionIds: string[];
}

export interface FoodAllergiesState {
    hasAllergies: boolean | null;
    details: string;
}

interface FoodMenuTabProps {
    categories: IFoodMenuCategory[];
    foodSelections: FoodSelectionItem[];
    onToggleOption: (categoryId: string, optionId: string) => void;
    foodAllergies: FoodAllergiesState;
    setFoodAllergies: React.Dispatch<React.SetStateAction<FoodAllergiesState>>;
    onBack: () => void;
    onProceed: () => void;
}

export default function FoodMenuTab({
    categories,
    foodSelections,
    onToggleOption,
    foodAllergies,
    setFoodAllergies,
    onBack,
    onProceed,
}: FoodMenuTabProps) {
    const isOptionSelected = (categoryId: string, optionId: string) => {
        const category = foodSelections.find(
            (item) => item.categoryId === categoryId,
        );
        return category?.optionIds.includes(optionId) ?? false;
    };

    return (
        <div className="w-full flex flex-col gap-5 text-[#37137F] pt-1 pb-2">
            {/* Header */}
            <div className="w-full relative flex items-center justify-center min-h-[40px]">
                <button
                    type="button"
                    aria-label="Go back"
                    onClick={onBack}
                    className="absolute left-0 w-10 h-9 rounded-lg bg-[#37137F] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(55,19,127,0.3)] hover:opacity-90 transition-opacity cursor-pointer"
                >
                    <IoChevronBack className="w-4 h-4" />
                </button>
                <div className="flex flex-col items-center text-center px-12">
                    <h2 className="text-xl font-extrabold text-[#37137F] leading-tight">
                        Food Menu
                    </h2>
                    <p className="text-xs font-medium text-[#222222] mt-0.5">
                        Please choose your meal
                    </p>
                </div>
            </div>

            {/* Categories & Allergies */}
            <div className="w-full flex flex-col gap-5 max-h-[60vh] overflow-y-auto pr-0.5">
                {categories.map((category) => (
                    <div
                        key={category._id}
                        className="w-full flex flex-col gap-2.5"
                    >
                        <div className="w-full py-3 px-4 rounded-xl bg-[#37137F1F] border border-[#37137F]/25 text-center">
                            <p className="text-sm font-extrabold text-[#37137F]">
                                {category.title}
                            </p>
                        </div>

                        <div className="w-full bg-white border border-[#D8D0E8] rounded-2xl p-4 flex flex-col gap-3 min-h-[110px]">
                            {category.options?.map((option) => {
                                const checked = isOptionSelected(
                                    category._id,
                                    option._id,
                                );
                                return (
                                    <button
                                        key={option._id}
                                        type="button"
                                        onClick={() =>
                                            onToggleOption(
                                                category._id,
                                                option._id,
                                            )
                                        }
                                        className="w-full flex items-center gap-3 text-left cursor-pointer group"
                                    >
                                        <span
                                            className={`w-5 h-5 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                                                checked
                                                    ? "bg-[#37137F] border-[#37137F] text-white"
                                                    : "bg-white border-[#D8D0E8] group-hover:border-[#37137F]/60"
                                            }`}
                                        >
                                            {checked && (
                                                <IoCheckmark className="w-3.5 h-3.5" />
                                            )}
                                        </span>
                                        <span className="text-sm font-medium text-[#1E1E1E]">
                                            {option.name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* Food Allergies */}
                <div className="w-full flex flex-col gap-2.5 pt-1">
                    <div className="w-full flex items-start justify-between gap-3">
                        <div className="flex flex-col">
                            <p className="text-xs font-extrabold text-[#37137F]">
                                Do you have any food allergies?
                            </p>
                            <p className="text-[11px] text-[#333333]">
                                If yes, please specify below
                            </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    setFoodAllergies((prev) => ({
                                        ...prev,
                                        hasAllergies: true,
                                    }))
                                }
                                className="flex flex-col items-center gap-1 cursor-pointer"
                            >
                                <span
                                    className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors ${
                                        foodAllergies.hasAllergies === true
                                            ? "bg-[#37137F] border-[#37137F] text-white"
                                            : "bg-white border-[#D8D0E8]"
                                    }`}
                                >
                                    {foodAllergies.hasAllergies === true && (
                                        <IoCheckmark className="w-3.5 h-3.5" />
                                    )}
                                </span>
                                <span className="text-[11px] font-medium text-[#222222]">
                                    Yes
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setFoodAllergies({
                                        hasAllergies: false,
                                        details: "",
                                    })
                                }
                                className="flex flex-col items-center gap-1 cursor-pointer"
                            >
                                <span
                                    className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors ${
                                        foodAllergies.hasAllergies === false
                                            ? "bg-[#37137F] border-[#37137F] text-white"
                                            : "bg-white border-[#D8D0E8]"
                                    }`}
                                >
                                    {foodAllergies.hasAllergies === false && (
                                        <IoCheckmark className="w-3.5 h-3.5" />
                                    )}
                                </span>
                                <span className="text-[11px] font-medium text-[#222222]">
                                    No
                                </span>
                            </button>
                        </div>
                    </div>

                    <textarea
                        value={foodAllergies.details}
                        onChange={(e) => {
                            const val = e.target.value;
                            setFoodAllergies((prev) => ({
                                hasAllergies: val.trim()
                                    ? true
                                    : prev.hasAllergies,
                                details: val,
                            }));
                        }}
                        disabled={foodAllergies.hasAllergies === false}
                        placeholder={
                            foodAllergies.hasAllergies === false
                                ? "No food allergies selected"
                                : "Specify any food allergies or dietary requirements..."
                        }
                        className="w-full min-h-[88px] rounded-2xl border border-[#D8D0E8] bg-white p-3 text-sm text-[#1E1E1E] placeholder:text-gray-400 focus:outline-none focus:border-[#37137F] resize-none disabled:bg-gray-50 disabled:text-gray-400"
                    />
                </div>
            </div>

            {/* Proceed Button */}
            <div className="w-full pt-1">
                <CustomButton
                    type="button"
                    onClick={onProceed}
                    rounded="999px"
                    height="50px"
                    hasIcon
                    icon={<IoArrowForward className="w-4 h-4" />}
                >
                    Proceed
                </CustomButton>
            </div>
        </div>
    );
}
