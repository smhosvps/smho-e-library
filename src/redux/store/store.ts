import { configureStore } from "@reduxjs/toolkit";
import { api } from "../api/apiSlice";
import authReducer from "../features/auth/authSlice";
import currencyReducer from "../currencySlice/currencySlice";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
    currency: currencyReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
