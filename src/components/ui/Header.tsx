// src/components/layout/Header.tsx
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { type RootState } from "../../store";
import { clearAuth } from "../../features/auth/authSlice";
import { logoutUser } from "../../services/authService";

const Header: React.FC = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);

    console.log({user})

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (err) {
            console.error("Logout failed:", err);
        } finally {
            dispatch(clearAuth());
            navigate("/auth");
        }
    };

    return (
        <header className="w-full bg-gray-100 dark:bg-[#0F1624] border-b border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
                {/* Left Section */}
                <nav className="flex items-center space-x-6 text-sm font-medium">
                    <Link
                        to="/dashboard"
                        className="text-gray-800 dark:text-gray-200 hover:text-blue-500"
                    >
                        Dashboard
                    </Link>
                    <Link
                        to="/brands"
                        className="text-gray-800 dark:text-gray-200 hover:text-blue-500"
                    >
                        Brand List
                    </Link>
                    
                </nav>

                {/* Right Section */}
                <div className="flex items-center space-x-4">
                    {user && (
                        <div className="text-sm text-gray-800 dark:text-gray-300">
                            <span className="font-medium">{user?.name}</span>{" "}
                            <span className="text-gray-500 text-xs">{user?.email}</span>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="px-3 py-1.5 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
