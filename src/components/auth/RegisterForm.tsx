import React, { useState } from "react";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { useAppDispatch } from "../../store/hooks";
import { useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { setTokens, setUser } from "../../features/auth/authSlice";
import { registerUser } from "../../services/authService";


let socket: Socket | null = null;

type Props = {
    onSuccessSwitchToLogin: () => void;
};

export const RegisterForm: React.FC<Props> = ({ onSuccessSwitchToLogin }) => {

    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState<{ [k: string]: string }>({});
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    // basic front-end validation before hitting API
    function validate() {
        const nextErrors: { [k: string]: string } = {};
        if (!form.name.trim()) nextErrors.name = "Name is required";
        if (!form.email.trim()) nextErrors.email = "Email is required";
        if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Invalid email";
        if (!form.password) nextErrors.password = "Password is required";
        if (form.password.length < 6)
            nextErrors.password = "Password must be at least 6 chars";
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

            const data = await registerUser({
                name: form.name,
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
                err?.response?.data?.message ||
                err.message ||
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
                label="Full Name"
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                error={errors.name}
            />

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

            <Button type="submit" loading={submitting} full>
                Create account
            </Button>
        </form>
    );
};
