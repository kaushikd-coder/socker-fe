import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    error?: string;
};

export const Input: React.FC<InputProps> = ({ label, error, className = "", ...rest }) => {
    return (
        <div className="w-full flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-200">
                {label}
            </label>
            <input
                className={`w-full rounded-lg border bg-[#0F1624] text-white px-3 py-2 text-sm outline-none
        border-gray-700 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30
        placeholder:text-gray-500 ${className}`}
                {...rest}
            />
            {error && (
                <p className="text-xs text-red-400 leading-tight">{error}</p>
            )}
        </div>
    );
};
