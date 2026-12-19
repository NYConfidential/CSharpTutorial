/** Root state composition. */

import { combineReducers } from "@reduxjs/toolkit";

import { dataApi } from "../services/dataApi";
import { learning } from "./slices/learningSlice";
import { persistence } from "./slices/persistenceSlice";

/**
 * Combines slice reducers into a single root reducer. The keys define the root
 * state shape; RTK Query uses its own reducerPath to store request/cache state.
 */
export const rootReducer = combineReducers({
    learning: learning.reducer,
    persistence: persistence.reducer,
    [dataApi.reducerPath]: dataApi.reducer,
});
