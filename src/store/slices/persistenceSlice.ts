/** Persistence feedback state and actions. */

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * Tracks persistence feedback independently of learning data.
 * ready: idle or saved; saving: write pending; error: write failed;
 * disabled: persistence unavailable. The message is intended for display.
 */
export const persistence = createSlice({
    name: "persistence",
    initialState: { status: "ready" as "ready" | "saving" | "error" | "disabled", message: "" },
    reducers: {
        /**
         * Replaces the persistence status and its associated message together.
         * @param state - Current state; also used to infer the allowed status type.
         * @param action - New status and message.
         * @returns Replacement persistence state.
         */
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

/** Generated action creators for persistence status changes. */
export const persistenceActions = persistence.actions;
