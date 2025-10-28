import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { type RootState } from "../../store";

export const ProtectedAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);

    if (accessToken) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};
