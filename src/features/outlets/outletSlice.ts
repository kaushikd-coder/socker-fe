import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import {
    createOutlet,
    deleteOutletApi,
    getOutletsForBrand,
    updateOutlet,
    type CreateOutletPayload,
    type FetchOutletsParams,
    type FetchOutletsResponse,
} from "../../services/outletService";
import { type RootState } from "../../store";

export interface Outlet {
    _id: string;
    name: string;
    address: string;
    brand: string;
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
}


interface BrandOutletState {
    items: Outlet[];
    cursorNext: number;
    hasMore: boolean;
    total: number;
    loaded: boolean; 
}

interface OutletState {
    byBrand: Record<string, BrandOutletState>;
    status: "idle" | "loading" | "error";
    error: string | null;
}

const initialState: OutletState = {
    byBrand: {},
    status: "idle",
    error: null,
};


// create outlet 
export const createOutletThunk = createAsyncThunk<
    Outlet,
    CreateOutletPayload,
    { rejectValue: string }
>(
    "outlets/createOutlet",
    async (payload, thunkAPI) => {
        try {
            const newOutlet = await createOutlet(payload);
            return newOutlet;
        } catch (err: any) {
            const message =
                err?.response?.data?.message ||
                "Failed to create outlet";
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const updateOutletThunk = createAsyncThunk(
    "outlets/updateOutlet",
    async (
        args: {
            outletId: string;
            updates: {
                name?: string;
                address?: string;
            };
        },
        thunkAPI
    ) => {
        try {
            const updated = await updateOutlet(args.outletId, args.updates);
            return updated;
        } catch (err: any) {
            return thunkAPI.rejectWithValue(
                err?.response?.data?.message || "Failed to update outlet"
            );
        }
    }
);

// fetch outlets for a given brand
export const fetchOutletsForBrandThunk = createAsyncThunk<
    { brandId: string; response: FetchOutletsResponse },
    FetchOutletsParams,
    { rejectValue: string; state: RootState }
>(
    "outlets/fetchForBrand",
    async (params, thunkAPI) => {
        try {
            const response = await getOutletsForBrand(params);
            return {
                brandId: params.brandId,
                response,
            };
        } catch (err: any) {
            const message =
                err?.response?.data?.message ||
                "Failed to load outlets";
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteOutletThunk = createAsyncThunk<
    string,              
    string,              
    { rejectValue: string }
>(
    "outlets/deleteOutlet",
    async (outletId, { rejectWithValue }) => {
        try {
            const res = await deleteOutletApi(outletId);

            return outletId;
        } catch (err: any) {
            const message =
                err.response?.data?.message || "Failed to delete outlet";
            return rejectWithValue(message);
        }
    }
);

const outletSlice = createSlice({
    name: "outlets",
    initialState,
    reducers: {
        // socket push
        outletAddedFromSocket: (
            state,
            action: PayloadAction<Outlet>
        ) => {
            const outlet = action.payload;
            const brandId = outlet.brand;

            if (!state.byBrand[brandId]) {
                state.byBrand[brandId] = {
                    items: [],
                    cursorNext: 0,
                    hasMore: true,
                    total: 0,
                    loaded: true,
                };
            }

            const already = state.byBrand[brandId].items.some(
                (o) => o._id === outlet._id
            );
            if (!already) {
                state.byBrand[brandId].items.unshift(outlet);
                state.byBrand[brandId].total += 1;
                state.byBrand[brandId].cursorNext += 1;
            }
        },
        socketOutletUpdated: (state, action: PayloadAction<Outlet>) => {
            const updated = action.payload;
            const brandId = updated.brand;

            const brandEntry = state.byBrand[brandId];
            if (!brandEntry || !brandEntry.items) return;

            const idx = brandEntry.items.findIndex(
                (o) => o._id === updated._id
            );

            if (idx !== -1) {
                brandEntry.items[idx] = {
                    ...brandEntry.items[idx],
                    ...updated,
                };
            }
        },
        socketOutletDeleted: (
            state,
            action: PayloadAction<{ _id: string }>
        ) => {
            const deletedId = action.payload._id;

            // We don't actually know the brandId from the delete event,
            // so we have to scan all brands and remove it wherever it exists.
            for (const brandId in state.byBrand) {
                const brandEntry = state.byBrand[brandId];
                if (!brandEntry || !brandEntry.items) continue;

                const beforeLen = brandEntry.items.length;

                brandEntry.items = brandEntry.items.filter(
                    (o) => o._id !== deletedId
                );

                if (brandEntry.items.length !== beforeLen) {
                    if (brandEntry.total > 0) {
                        brandEntry.total -= 1;
                    }

                    if (brandEntry.cursorNext > 0) {
                        brandEntry.cursorNext -= 1;
                    }
                }
            }
        },

    },
    extraReducers: (builder) => {
        // FETCH OUTLETS FOR BRAND
        builder
            .addCase(fetchOutletsForBrandThunk.pending, (state) => {

                state.status = "loading";
                state.error = null;
            })
            .addCase(
                fetchOutletsForBrandThunk.fulfilled,
                (
                    state,
                    action: PayloadAction<{
                        brandId: string;
                        response: FetchOutletsResponse;
                    }>
                ) => {
                    state.status = "idle";

                    const { brandId, response } = action.payload;
                    const { data, cursorNext, hasMore, total } = response;

                    if (!state.byBrand[brandId] || state.byBrand[brandId].loaded === false) {
                        // first load for this brand
                        state.byBrand[brandId] = {
                            items: data,
                            cursorNext,
                            hasMore,
                            total,
                            loaded: true,
                        };
                    } else {
                        // pagination load-more case: append to the end
                        const existing = state.byBrand[brandId].items;

                        // avoid dupes
                        const newOnes = data.filter(
                            (incoming) =>
                                !existing.some(
                                    (e) => e._id === incoming._id
                                )
                        );

                        state.byBrand[brandId].items.push(...newOnes);
                        state.byBrand[brandId].cursorNext = cursorNext;
                        state.byBrand[brandId].hasMore = hasMore;
                        state.byBrand[brandId].total = total;
                    }
                }
            )
            .addCase(fetchOutletsForBrandThunk.rejected, (state, action) => {
                state.status = "error";
                state.error =
                    (action.payload as string) ||
                    "Failed to load outlets";
            });

        // UPDATE OUTLET
        builder
            .addCase(updateOutletThunk.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(
                updateOutletThunk.fulfilled,
                (state, action: PayloadAction<Outlet>) => {
                    state.status = "idle";

                    const updatedOutlet = action.payload;
                    const brandId = updatedOutlet.brand;

                    
                    const brandEntry = state.byBrand[brandId];
                    if (!brandEntry || !brandEntry.items) {
                        return;
                    }

                    const idx = brandEntry.items.findIndex(
                        (o) => o._id === updatedOutlet._id
                    );

                    if (idx !== -1) {
                        brandEntry.items[idx] = {
                            ...brandEntry.items[idx],
                            ...updatedOutlet,
                        };
                    }
                }
            )
            .addCase(
                updateOutletThunk.rejected,
                (state, action: any ) => {
                    state.status = "error";
                    state.error =
                        action.payload ||
                        action.error?.message ||
                        "Failed to update outlet";
                }
            );

            
        builder
            .addCase(deleteOutletThunk.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(
                deleteOutletThunk.fulfilled,
                (state, action: PayloadAction<string>) => {
                    state.status = "idle";

                    const deletedId = action.payload;

                    // scanning all of the brands to remove the deleted outlet
                    for (const brandId in state.byBrand) {
                        const brandEntry = state.byBrand[brandId];
                        if (!brandEntry || !brandEntry.items) continue;

                        const beforeLen = brandEntry.items.length;

                        brandEntry.items = brandEntry.items.filter(
                            (o) => o._id !== deletedId
                        );

                        // if something was removed, update counts/meta
                        if (brandEntry.items.length !== beforeLen) {
                            if (brandEntry.total > 0) {
                                brandEntry.total -= 1;
                            }
                            if (brandEntry.cursorNext > 0) {
                                brandEntry.cursorNext -= 1;
                            }
                        }
                    }
                }
            )
            .addCase(
                deleteOutletThunk.rejected,
                (state, action: any ) => {
                    state.status = "error";
                    state.error =
                        action.payload ||
                        action.error?.message ||
                        "Failed to delete outlet";
                }
            );

    },

});

export const { outletAddedFromSocket, socketOutletUpdated, socketOutletDeleted } = outletSlice.actions;

// SELECTORS

// All outlets for one brand
export const selectOutletsForBrand = (brandId: string) => (state: RootState) =>
    state.outlets.byBrand[brandId]?.items || [];

// Pagination meta for one brand
export const selectOutletMetaForBrand = (brandId: string) => (state: RootState) =>
    state.outlets.byBrand[brandId]
        ? {
            cursorNext: state.outlets.byBrand[brandId].cursorNext,
            hasMore: state.outlets.byBrand[brandId].hasMore,
            total: state.outlets.byBrand[brandId].total,
            loaded: state.outlets.byBrand[brandId].loaded,
        }
        : {
            cursorNext: 0,
            hasMore: true,
            total: 0,
            loaded: false,
        };

// global status/error
export const selectOutletStatus = (state: RootState) =>
    state.outlets.status;

export const selectOutletError = (state: RootState) =>
    state.outlets.error;


// Map brandId -> Outlet[]
export const selectAllOutletsByBrand = (state: RootState) => {
    const result: Record<string, Outlet[]> = {};
    const byBrand = state.outlets.byBrand || {};

    for (const brandId in byBrand) {
        result[brandId] = byBrand[brandId].items;
    }

    return result;
};

export const selectAllOutletMetaByBrand = (state: RootState) => {
    const result: Record<
        string,
        { loaded: boolean; hasMore: boolean; cursorNext: number; total: number }
    > = {};
    const byBrand = state.outlets.byBrand || {};

    for (const brandId in byBrand) {
        const entry = byBrand[brandId];
        result[brandId] = {
            loaded: entry.loaded ?? false,
            hasMore: entry.hasMore ?? false,
            cursorNext: entry.cursorNext ?? 0,
            total: entry.total ?? 0,
        };
    }

    return result;
};





export default outletSlice.reducer;
