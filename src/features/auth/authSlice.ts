import { createSlice } from "@reduxjs/toolkit";

export type AuthState = {
    accessToken: string | null;
    user:  null;
    refreshToken: string | null;
    status: "idle" | "checking" | "authenticated" | "unauthenticated";
};

const initialState: AuthState = {
    accessToken: null,
    user:null,
    refreshToken: null,
    status: "unauthenticated",
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setTokens: (
            state,
            action
        ) => {
            state.accessToken = action.payload.accessToken;
            if (action.payload.refreshToken !== undefined) {
                state.refreshToken = action.payload.refreshToken;
            }
            state.status = "authenticated";
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },
        clearAuth: (state) => {
            state.accessToken = null;
            state.refreshToken = null;
            state.status = "unauthenticated";
        },
        setChecking: (state) => {
            state.status = "checking";
        },
    },
});

export const { setTokens, clearAuth, setChecking, setUser } = authSlice.actions;
export default authSlice.reducer;
