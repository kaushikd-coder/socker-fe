import React from "react";

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
}) => {
    return (
        <div
            className={`
        w-full rounded-2xl border border-white/10
        bg-[#0F1624]/70 backdrop-blur-xl shadow-[0_30px_120px_rgba(0,0,0,0.8)]
        ${className}
      `}
        >
            {children}
        </div>
    );
};
