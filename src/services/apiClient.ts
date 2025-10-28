import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { refreshAccessToken } from "./authService"; 
import { clearAuth, setTokens } from "../features/auth/authSlice";
import { store } from "../store";

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true, 
});

//  REQUEST INTERCEPTOR
apiClient.interceptors.request.use(
    (config) => {
        const state = store.getState();
        const token = state.auth.accessToken;
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// REFRESH QUEUE LOGIC
let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

function processQueue(newToken: string | null) {
    pendingQueue.forEach((cb) => cb(newToken));
    pendingQueue = [];
}

// RESPONSE INTERCEPTOR 
apiClient.interceptors.response.use(
    (res) => res,
    async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & {
            _retry?: boolean;
        };

        if (!error.response) return Promise.reject(error);

        if (error.response.status === 401) {
            if (originalRequest._retry) {
                store.dispatch(clearAuth());
                return Promise.reject(error);
            }
            originalRequest._retry = true;

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    pendingQueue.push((newToken) => {
                        if (!newToken) return reject(error);
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${newToken}`;
                        }
                        resolve(apiClient(originalRequest));
                    });
                });
            }

            isRefreshing = true;

            try {
                const { accessToken } = await refreshAccessToken();

                store.dispatch(
                    setTokens({
                        accessToken,
                        refreshToken: store.getState().auth.refreshToken, 
                    })
                );

                processQueue(accessToken);
                isRefreshing = false;

                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                }

                return apiClient(originalRequest);
            } catch (refreshErr) {
                console.error("[auth] refresh failed:", refreshErr);
                processQueue(null);
                isRefreshing = false;
                store.dispatch(clearAuth());
                return Promise.reject(refreshErr);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
