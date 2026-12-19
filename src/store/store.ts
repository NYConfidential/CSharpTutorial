import { configureStore } from "@reduxjs/toolkit";

import { initialSnapshot } from "../core/engine";
import type { Snapshot } from "../core/model";
import { dataApi } from "../services/dataApi";
import { rootReducer } from "./rootReducer";

export function makeStore(snapshot: Snapshot = initialSnapshot()) {
    return configureStore({
        reducer: rootReducer,
        preloadedState: { learning: snapshot },
        middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(dataApi.middleware),
    });
}
