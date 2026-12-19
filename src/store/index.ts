/** Public store API: import from this barrel rather than internal modules. */

export { connectPersistence } from "./connectPersistence";
export { useAppDispatch, useAppSelector, useAppStore } from "./hooks";
export { rootReducer } from "./rootReducer";
// Learning selectors.
export {
    selectActiveModule,
    selectDocuments,
    selectExplanations,
    selectHistories,
    selectLearning,
    selectProgress,
    selectQuizAttempts,
} from "./selectors/learningSelectors";

// Persistence selectors.
export {
    selectPersistence,
    selectPersistenceMessage,
    selectPersistenceStatus,
} from "./selectors/persistenceSelectors";
export { actions } from "./slices/learningSlice";
export { persistenceActions } from "./slices/persistenceSlice";
export { makeStore } from "./store";
export type { AppDispatch, AppStore, RootState } from "./types";
