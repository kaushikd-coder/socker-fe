import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    loading?: boolean;
    full?: boolean;
};

export const Button: React.FC<ButtonProps> = ({
    children,
    loading,
    disabled,
    full,
    className = "",
    ...rest
}) => {
    return (
        <button
            disabled={disabled || loading}
            className={`
        ${full ? "w-full" : ""}
        inline-flex items-center justify-center
        rounded-lg px-3 py-2 text-sm font-medium
        bg-indigo-600 hover:bg-indigo-500
        text-white disabled:opacity-50 disabled:cursor-not-allowed
        shadow-[0_8px_24px_rgba(99,102,241,0.4)]
        focus:outline-none focus:ring-2 focus:ring-indigo-500/50
        ${className}
      `}
            {...rest}
        >
            {loading ? "Please wait..." : children}
        </button>
    );
};
