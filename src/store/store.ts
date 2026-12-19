/** Store factory and middleware configuration. */

import { configureStore } from "@reduxjs/toolkit";

import { initialSnapshot } from "../core/engine";
import type { Snapshot } from "../core/model";
import { dataApi } from "../services/dataApi";
import { rootReducer } from "./rootReducer";

/**
 * Creates an independent Redux store with the application reducers and RTK Query middleware.
 * @param snapshot - Restored learning state, or a fresh snapshot when omitted.
 * @returns Configured store instance with inferred state and dispatch types.
 */
export function makeStore(snapshot: Snapshot = initialSnapshot()) {
    return configureStore({
        reducer: rootReducer,
        // Other slices initialize themselves; only learning is restored from the snapshot.
        preloadedState: { learning: snapshot },
        // Retain Toolkit's default middleware and enable RTK Query request/cache handling.
        middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(dataApi.middleware),
    });
}
