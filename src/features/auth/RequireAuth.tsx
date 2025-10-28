import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { type RootState } from "../../store";

type RequireAuthProps = {
    children: React.ReactNode;
};

export const RequireAuth: React.FC<RequireAuthProps> = ({ children }) => {
    const { accessToken, status } = useSelector(
        (state: RootState) => state.auth
    );

    if (status === "checking") {
        return (
            <div className="w-full h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
                Checking session...
            </div>
        );
    }

    if (!accessToken || status === "unauthenticated") {
        return <Navigate to="/auth" replace />;
    }

    return <>{children}</>;
};
