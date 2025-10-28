import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export type RegisterPayload = {
    name: string;
    email: string;
    password: string;
};

export type LoginPayload = {
    email: string;
    password: string;
};

export type AuthResponse = {
    message: string;
    user: {
        id: string;
        email: string;
        name: string;
    };
    accessToken: string;
};

// REGISTER
export async function registerUser(
    payload: RegisterPayload
): Promise<AuthResponse> {
    const res = await axios.post(`${API_URL}/api/auth/register`, payload, {
        withCredentials: true,
        headers: {
            "Content-Type": "application/json",
        },
    });

    return res.data;
}

// LOGIN
export async function loginUser(
    payload: LoginPayload
): Promise<AuthResponse> {
    const res = await axios.post(`${API_URL}/api/auth/login`, payload, {
        withCredentials: true,
        headers: {
            "Content-Type": "application/json",
        },
    });

    return res.data;
}

//Logout
export async function logoutUser() {
    await axios.post(`${API_URL}/api/auth/logout`, {}, {
        withCredentials: true,
        headers: {
            "Content-Type": "application/json",
        },
    });
    
}


export async function refreshAccessToken() {
    const res = await axios.post(
        `${API_URL}/api/auth/refresh`,
        {},
        {
            withCredentials: true, 
        }
    );

    return res.data as { accessToken: string };
}