import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import {
    addBrand,
    selectCreateBrandStatus,
    selectCreateBrandError,
    fetchBrands,
} from "./brandsSlice";

type Props = {
    onClose: () => void;
};

const CreateBrandModal: React.FC<Props> = ({ onClose }) => {
    const dispatch = useDispatch<AppDispatch>();

    const createStatus = useSelector(selectCreateBrandStatus);
    const createError = useSelector(selectCreateBrandError);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [localError, setLocalError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        
        if (!name.trim()) {
            setLocalError("Brand name is required");
            return;
        }

        setLocalError(null);

        const resultAction = await dispatch(
            addBrand({
                name: name.trim(),
                description: description.trim(),
            })
        );

        const res = await dispatch(fetchBrands())

        if (addBrand.fulfilled.match(resultAction)) {
            onClose();
        }
        
    }

    const isSubmitting = createStatus === "loading";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* backdrop */}
            <div
                className="absolute inset-0 bg-black/60"
                onClick={isSubmitting ? undefined : onClose}
            />

            {/* card */}
            <div className="relative w-full max-w-sm rounded-xl border border-[var(--panel-border,#2A344D)] bg-[var(--panel-bg,#1B2437)] p-4 shadow-xl text-white">
                <h2 className="text-base font-semibold text-white">
                    Create New Brand
                </h2>
                <p className="text-[12px] text-gray-400 mb-4">
                    Add a brand. You can attach outlets later.
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="brand-name"
                            className="text-[12px] text-gray-300"
                        >
                            Brand Name <span className="text-red-400">*</span>
                        </label>
                        <input
                            id="brand-name"
                            className="w-full rounded-lg bg-[#0F1624] border border-[var(--panel-border,#2A344D)] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500/50"
                            placeholder="e.g. Starbucks India"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="brand-desc"
                            className="text-[12px] text-gray-300"
                        >
                            Description
                        </label>
                        <textarea
                            id="brand-desc"
                            className="w-full min-h-[70px] rounded-lg bg-[#0F1624] border border-[var(--panel-border,#2A344D)] px-3 py-2 text-sm text-white outline-none resize-none focus:ring-2 focus:ring-blue-500/50"
                            placeholder="Short internal notes..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={isSubmitting}
                        />
                    </div>

                    {/* errors */}
                    {localError && (
                        <p className="text-[12px] text-red-400">
                            {localError}
                        </p>
                    )}

                    {createStatus === "failed" && createError && (
                        <p className="text-[12px] text-red-400">
                            {createError}
                        </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                            type="button"
                            className="text-[12px] text-gray-400 hover:text-white"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="text-[12px] font-medium rounded-lg bg-blue-500/20 border border-blue-400/40 text-blue-200 px-3 py-2 hover:bg-blue-500/30 transition disabled:opacity-50"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Creating..." : "Create Brand"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateBrandModal;
