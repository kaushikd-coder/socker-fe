import React from "react";
import { useSelector } from "react-redux";

export const DashboardPage: React.FC = () => {
    const { accessToken } = useSelector((state: any) => state.auth);

    return (
        <div className="text-white text-center">
            <div className="text-xl font-semibold">Welcome</div>
            <p className="text-gray-400 text-sm mt-2">
                This area will show summary / stats later.
            </p>

            {accessToken && (
                <p className="text-xs text-gray-500 mt-4">
                    Access token active ✅
                </p>
            )}

            <div className="mt-8 text-sm text-gray-400">
                Go to <span className="text-white font-medium">Brands</span> to view
                data.
            </div>
        </div>
    );
};
