import axios from "axios";
import apiClient from "./apiClient";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// GET /brands 
export async function getBrands(token: string) {
    const res = await axios.get(`${API_URL}/api/brands`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return res.data;
}


// POST /brands
export async function createBrand(
    token: string,
    payload: {
        name: string;
        description?: string;
    }
) {
    const res = await apiClient.post(`${API_URL}/api/brands/create`, payload, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return res.data;
}
