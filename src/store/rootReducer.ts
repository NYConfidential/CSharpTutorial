import { combineReducers } from "@reduxjs/toolkit";

import { dataApi } from "../services/dataApi";
import { learning } from "./slices/learningSlice";
import { persistence } from "./slices/persistenceSlice";

export const rootReducer = combineReducers({
    learning: learning.reducer,
    persistence: persistence.reducer,
    [dataApi.reducerPath]: dataApi.reducer,
});
