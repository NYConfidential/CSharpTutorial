/** Typed React Redux hooks. */

import { useDispatch, useSelector, useStore } from "react-redux";

import type { AppDispatch, AppStore, RootState } from "./types";

/** Returns the typed dispatch function, including supported thunk actions. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
/** Selects values from RootState with compile-time type checking and subscriptions. */
export const useAppSelector = useSelector.withTypes<RootState>();
/** Returns the typed store instance for imperative access to its API. */
export const useAppStore = useStore.withTypes<AppStore>();
