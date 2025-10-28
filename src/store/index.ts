import { configureStore, combineReducers } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import brandsReducer from "../features/brands/brandsSlice";
import outletsReducer from "../features/outlets/outletSlice";

import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from "redux-persist";

import storage from "redux-persist/lib/storage";


const authPersistConfig = {
    key: "auth",
    storage,
    whitelist: ["accessToken", "refreshToken", "status"],
    
};


const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);


const rootReducer = combineReducers({
    auth: persistedAuthReducer,
    brands: brandsReducer,
    outlets: outletsReducer,

});


export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});


export const persistor = persistStore(store);


export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
