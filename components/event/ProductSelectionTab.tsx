"use client";

import { IEvent, IEventProduct } from "@/model/event";
import { formatNumber } from "@/utils/numberFormat";
import { FaMinus, FaPlus } from "react-icons/fa";
import { IoArrowForward, IoChevronBack } from "react-icons/io5";
import CustomButton from "../shared/customButton";

export interface ProductPayload {
    productId: string;
    quantity: number;
}

interface ProductSelectionTabProps {
    event: IEvent;
    products: IEventProduct[];
    getProductCount: (productId: string) => number;
    updateProduct: (productId: string, action: "add" | "remove") => void;
    onBack: () => void;
    onProceed: () => void;
}

export default function ProductSelectionTab({
    event,
    products,
    getProductCount,
    updateProduct,
    onBack,
    onProceed,
}: ProductSelectionTabProps) {
    return (
        <div className="w-full flex flex-col gap-5 text-[#37137F] pt-1 pb-2">
            {/* Header */}
            <div className="w-full relative flex items-center justify-center min-h-10">
                <button
                    type="button"
                    aria-label="Go back"
                    onClick={onBack}
                    className="absolute left-0 w-10 h-9 rounded-lg bg-[#37137F] text-white flex items-center justify-center shadow-[0_3px_10px_rgba(55,19,127,0.3)] hover:opacity-90 transition-opacity cursor-pointer"
                >
                    <IoChevronBack className="w-4 h-4" />
                </button>
                <h2 className="text-xl font-extrabold text-[#37137F] text-center">
                    Product
                </h2>
            </div>

            {/* Product Cards */}
            <div className="w-full flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-0.5">
                {products.map((product) => {
                    const count = getProductCount(product._id);
                    const title = product.title ?? product.name ?? "Product";

                    return (
                        <div
                            key={product._id}
                            className="w-full bg-white border border-[#F0EDF7] shadow-[0_2px_12px_rgba(0,0,0,0.06)] rounded-2xl p-4 flex flex-col gap-2"
                        >
                            <div className="w-full flex items-start justify-between gap-3">
                                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F5F3FA] shrink-0">
                                    {product.image ? (
                                        <img
                                            src={product.image}
                                            alt={title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-[#37137F] font-bold text-xl">
                                            {title.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2.5 pt-0.5">
                                    <button
                                        type="button"
                                        aria-label={`Decrease quantity for ${title}`}
                                        disabled={count === 0}
                                        onClick={() =>
                                            updateProduct(product._id, "remove")
                                        }
                                        className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center cursor-pointer hover:opacity-85 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        <FaMinus size={10} />
                                    </button>
                                    <span className="min-w-7 h-7 px-2 rounded-md bg-[#F4F4F6] text-xs font-bold text-[#1E1E1E] flex items-center justify-center">
                                        {count}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={`Increase quantity for ${title}`}
                                        onClick={() =>
                                            updateProduct(product._id, "add")
                                        }
                                        className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center cursor-pointer hover:opacity-85 transition-opacity"
                                    >
                                        <FaPlus size={10} />
                                    </button>
                                </div>
                            </div>

                            <p className="text-[15px] font-bold text-[#111111] mt-1">
                                {title}
                            </p>

                            <p className="text-sm font-extrabold text-[#37137F]">
                                {formatNumber(
                                    (Number(product.price || 0) / 100) || 0,
                                    event?.currency as any,
                                )}
                            </p>

                            {product.description && (
                                <p className="text-xs text-[#333333] leading-relaxed whitespace-pre-line">
                                    {product.description}
                                </p>
                            )}
                        </div>
                    );
                })}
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
