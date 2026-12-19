import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const persistence = createSlice({
    name: "persistence",
    initialState: { status: "ready" as "ready" | "saving" | "error" | "disabled", message: "" },
    reducers: {
        setStatus(
            state,
            action: PayloadAction<{
                status: typeof state.status;
                message: string;
            }>,
        ) {
            return action.payload;
        },
    },
});

export const persistenceActions = persistence.actions;
