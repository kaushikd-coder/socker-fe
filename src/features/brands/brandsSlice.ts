import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { type RootState } from "../../store";
import { getBrands, createBrand } from "../../services/brandService";


export interface Brand {
    _id: string;
    name: string;
    createdAt?: string;
    updatedAt?: string;

}

export const fetchBrands = createAsyncThunk<
    Brand[],
    void,
    { state: RootState }
>("brands/fetchBrands", async (_, thunkAPI) => {
    const state = thunkAPI.getState();
    const token = state.auth.accessToken;

    if (!token) {

        return thunkAPI.rejectWithValue("Not authenticated");
    }

    const data = await getBrands(token);
    return data as Brand[];
});

// create a new brand
export const addBrand = createAsyncThunk<
    Brand,
    { name: string; description?: string },
    { state: RootState }
>("brands/addBrand", async (payload, thunkAPI) => {
    const state = thunkAPI.getState();
    const token = state.auth.accessToken;

    if (!token) {
        return thunkAPI.rejectWithValue("Not authenticated");
    }

    const data = await createBrand(token, payload);
    return data as Brand;
});

export interface BrandsState {
    byId: Record<string, Brand>;
    allIds: string[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;

    createStatus: "idle" | "loading" | "succeeded" | "failed";
    createError: string | null;
}

const initialState: BrandsState = {
    byId: {},
    allIds: [],
    status: "idle",
    error: null,

    createStatus: "idle",
    createError: null,
};

const brandsSlice = createSlice({
    name: "brands",
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        builder.addCase(fetchBrands.pending, (state) => {
            state.status = "loading";
            state.error = null;
        });

        builder.addCase(
            fetchBrands.fulfilled,
            (state, action: any) => {
                state.status = "succeeded";
                state.error = null;

                const { data } = action.payload;

                state.byId = {};
                state.allIds = [];

                for (const b of data) {
                    state.byId[b._id] = b;
                    state.allIds.push(b._id);
                }
            }
        );

        builder.addCase(fetchBrands.rejected, (state, action) => {
            state.status = "failed";
            state.error =
                (action.payload as string) ||
                action.error.message ||
                "Failed to load brands";
        });

        builder.addCase(addBrand.pending, (state) => {
            state.createStatus = "loading";
            state.createError = null;
        });

        builder.addCase(
            addBrand.fulfilled,
            (state, action: PayloadAction<Brand>) => {
                state.createStatus = "succeeded";
                state.createError = null;

                const newBrand = action.payload;
                state.byId[newBrand._id] = newBrand;

                if (!state.allIds.includes(newBrand._id)) {
                    state.allIds.unshift(newBrand._id);
                }
            }
        );

        builder.addCase(addBrand.rejected, (state, action) => {
            state.createStatus = "failed";
            state.createError =
                (action.payload as string) ||
                action.error.message ||
                "Failed to create brand";
        });
    },

});



// ----- Selectors -----
export const selectBrandsStatus = (state: RootState) => state.brands.status;
export const selectBrandsError = (state: RootState) => state.brands.error;

export const selectAllBrands = (state: RootState) =>
    state.brands.allIds.map((id) => state.brands.byId[id]);

export const selectBrandById =
    (id: string) =>
        (state: RootState): Brand | undefined =>
            state.brands.byId[id];

export const selectCreateBrandStatus = (state: RootState) =>
    state.brands.createStatus;
export const selectCreateBrandError = (state: RootState) =>
    state.brands.createError;

export default brandsSlice.reducer;
