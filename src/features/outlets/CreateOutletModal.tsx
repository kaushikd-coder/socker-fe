import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store";
import { createOutletThunk, fetchOutletsForBrandThunk } from "./outletSlice";

interface CreateOutletModalProps {
    brandId: string;
    onClose: () => void;
}

const CreateOutletModal: React.FC<CreateOutletModalProps> = ({
    brandId,
    onClose,
}) => {
    const dispatch = useDispatch<AppDispatch>();

    const [name, setName] = useState("");
    const [address, setAddress] = useState("");

    const outletStatus = useSelector(
        (state: RootState) => state.outlets.status
    );
    const outletError = useSelector(
        (state: RootState) => state.outlets.error
    );

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        const resultAction = await dispatch(
            createOutletThunk({
                brandId,
                name,
                address,
            })
        );

        const res = await dispatch(
            fetchOutletsForBrandThunk({
                brandId,
                limit: 5,
                cursor: 0,
            })
        );

        if (createOutletThunk.fulfilled.match(resultAction)) {
            onClose();
            setName("");
            setAddress("");
        }

    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="w-full max-w-sm rounded-lg bg-[var(--panel-bg,#1B2437)] border border-[var(--panel-border,#2A344D)] p-4 shadow-xl text-white">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            Add Outlet
                        </h2>
                        <p className="text-[11px] text-gray-400">
                            Create a new outlet for this brand.
                        </p>
                    </div>

                    <button
                        className="text-[11px] text-gray-400 hover:text-white"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                        <label className="text-[11px] text-gray-300">
                            Outlet name
                        </label>
                        <input
                            className="w-full rounded-md bg-transparent border border-[var(--panel-border,#2A344D)] px-2 py-1.5 text-[13px] text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
                            placeholder="e.g. Starbucks Indiranagar"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-[11px] text-gray-300">
                            Address
                        </label>
                        <textarea
                            className="w-full min-h-[60px] rounded-md bg-transparent border border-[var(--panel-border,#2A344D)] px-2 py-1.5 text-[13px] text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
                            placeholder="100 FT Road, Bangalore"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                        />
                    </div>

                    {outletStatus === "error" && outletError && (
                        <div className="text-[11px] text-red-400">
                            {outletError}
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                            type="button"
                            className="text-[12px] px-2.5 py-1 rounded-md border border-[var(--panel-border,#2A344D)] text-gray-300 hover:bg-white/5"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={outletStatus === "loading"}
                            className="text-[12px] font-medium px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30 disabled:opacity-50"
                        >
                            {outletStatus === "loading"
                                ? "Creating…"
                                : "Create Outlet"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateOutletModal;
