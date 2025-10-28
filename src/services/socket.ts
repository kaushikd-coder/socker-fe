import { io, Socket } from "socket.io-client";
import { store } from "../store";

let socket: Socket | null = null;

export function getSocket() {
    if (!socket) {
        const state = store.getState();
        const token = state.auth.accessToken;

        socket = io(import.meta.env.VITE_API_URL, {
            transports: ["websocket"],
            auth: {
                token: token, 
            },
        });
        

        // debug logs
        socket.on("connect", () => {
            console.log("[socket] connected", socket?.id);
        });

        socket.on("disconnect", (reason) => {
            console.log("[socket] disconnected", reason);
        });

        socket.on("connect_error", (err) => {
            console.error("[socket] connect_error", err.message);
        });
    }

    return socket;
}
