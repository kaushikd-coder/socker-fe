import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { io, Socket } from "socket.io-client";
import { useAppDispatch } from "../../store/hooks";
import { setTokens, setUser } from "../../features/auth/authSlice";
import { loginUser } from "../../services/authService";


export const LoginForm: React.FC = () => {
    const navigate = useNavigate();
    let socket: Socket | null = null;

    const dispatch = useAppDispatch();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState<{ [k: string]: string }>({});
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    function validate() {
        const nextErrors: { [k: string]: string } = {};
        if (!form.email.trim()) nextErrors.email = "Email is required";
        if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Invalid email";
        if (!form.password) nextErrors.password = "Password is required";
        return nextErrors;
    }


    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        const v = validate();
        setErrors(v);
        if (Object.keys(v).length > 0) return;

        try {
            setSubmitting(true);
            setServerError("");

            const data = await loginUser({
                email: form.email,
                password: form.password,
            });

            const accessToken = data.accessToken;
            if (!accessToken) {
                throw new Error("No access token returned from server");
            }

            dispatch(
                setTokens({
                    accessToken,
                    refreshToken: null,
                })
            );
            dispatch(setUser(data.user));

            if (!socket) {
                socket = io(import.meta.env.VITE_API_URL, {
                    auth: {
                        token: accessToken,
                    },
                    reconnection: true,
                });

                socket.on("connect", () => {
                    console.log("[socket] connected:", socket?.id);
                });

                socket.on("connect_error", (err) => {
                    console.error("[socket] connect_error:", err.message);
                });

                socket.on("outlet:updated", (payload) => {
                    console.log("realtime outlet update:", payload);
                });

            } else {
                socket.auth = { token: accessToken };
                if (!socket.connected) {
                    socket.connect();
                }
            }

            navigate("/dashboard");
        } catch (err: any) {
            console.error(err);
            const msg =
                err?.response?.data?.error ||
                "Something went wrong";
            setServerError(msg);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {serverError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-[12px] px-3 py-2">
                    {serverError}
                </div>
            )}

            <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                error={errors.email}
            />

            <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                error={errors.password}
            />

            <div className="flex items-center justify-between text-[12px] text-gray-400">
                <label className="flex items-center gap-2 select-none">
                    <input
                        type="checkbox"
                        className="h-3 w-3 rounded border border-gray-600 bg-[#0F1624] text-indigo-500 focus:ring-indigo-500/40"
                    />
                    <span>Remember me</span>
                </label>

                <button
                    type="button"
                    className="text-indigo-400 hover:text-indigo-300"

                >
                    Forgot password?
                </button>
            </div>

            <Button type="submit" loading={submitting} full>
                Sign in
            </Button>
        </form>
    );
};
