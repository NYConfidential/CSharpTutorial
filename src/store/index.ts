/** Public store API: import from this barrel rather than internal modules. */

export { connectPersistence } from "./connectPersistence";
export { useAppDispatch, useAppSelector, useAppStore } from "./hooks";
export { rootReducer } from "./rootReducer";
export { actions } from "./slices/learningSlice";
export { persistenceActions } from "./slices/persistenceSlice";
export { makeStore } from "./store";
export type { AppDispatch, AppStore, RootState } from "./types";
