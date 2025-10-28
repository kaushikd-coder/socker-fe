import apiClient from "./apiClient";

export interface CreateOutletPayload {
    brandId: string;
    name: string;
    address: string;
}

export interface FetchOutletsParams {
    brandId: string;
    limit?: number;
    cursor?: number;
}


export interface FetchOutletsResponse {
    data: Array<{
        _id: string;
        name: string;
        address: string;
        brand: string;
        createdAt?: string;
        updatedAt?: string;
    }>;
    cursorNext: number;
    hasMore: boolean;
    total: number;
}


export interface OutletPayload {
    name?: string;
    address?: string;
}



export async function createOutlet(payload: CreateOutletPayload) {
    const { brandId, name, address } = payload;

    const res = await apiClient.post(
        `/api/outlets/brand/${brandId}`,
        { name, address }
    );

    return res.data;
}

export async function getOutletsForBrand({
    brandId,
    limit = 10,
    cursor = 0,
}: FetchOutletsParams): Promise<FetchOutletsResponse> {
    const res = await apiClient.get(
        `/api/outlets/brand/${brandId}`,
        {
            params: {
                limit,
                cursor,
            },
        }
    );
    return res.data;
}

export async function updateOutlet(
    outletId: string,
    payload: OutletPayload
) {

    const res = await apiClient.put(`/api/outlets/${outletId}`, payload);
    return res.data;
}


export async function deleteOutletApi(outletId: string) {
    const res = await apiClient.delete(`/api/outlets/${outletId}`);
    return res.data;
}