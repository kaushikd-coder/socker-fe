import React, { useState } from "react";
import { LoginForm } from "../components/auth/LoginForm";
import { RegisterForm } from "../components/auth/RegisterForm";
import { Card } from "../components/ui/Card";


export const AuthPage: React.FC = () => {
    const [mode, setMode] = useState<"login" | "register">("login");

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#0F1624] text-white p-4">
            <Card className="w-full max-w-md p-6">
                {/* Header / Tabs */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-lg font-semibold text-white">
                            {mode === "login" ? "Welcome back" : "Create your account"}
                        </h1>
                        <p className="text-[13px] text-gray-400">
                            {mode === "login"
                                ? "Sign in to access dashboard"
                                : "Register to get started"}
                        </p>
                    </div>

                    <div className="flex bg-white/5 border border-white/10 rounded-lg overflow-hidden text-[12px]">
                        <button
                            className={`px-3 py-1.5 ${mode === "login"
                                ? "bg-indigo-600 text-white"
                                : "text-gray-300 hover:text-white"
                                }`}
                            onClick={() => setMode("login")}
                        >
                            Login
                        </button>
                        <button
                            className={`px-3 py-1.5 ${mode === "register"
                                ? "bg-indigo-600 text-white"
                                : "text-gray-300 hover:text-white"
                                }`}
                            onClick={() => setMode("register")}
                        >
                            Register
                        </button>
                    </div>
                </div>

                {mode === "login" ? <LoginForm /> : <RegisterForm onSuccessSwitchToLogin={() => setMode("login")} />}

                {/* Footer small note */}
                <p className="text-[11px] text-gray-500 text-center mt-8 leading-snug">
                    By continuing you agree to our Terms & Privacy.
                </p>
            </Card>
        </div>
    );
};
