import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { initialSnapshot, moduleOf, removeSelection, selectThrough } from "../core/engine";
import type { ExplanationDocument, QuizAttempt, Snapshot, TutorialDocument } from "../core/model";
import type { SnapshotRepository } from "../persistence/repository";
import { dataApi } from "../services/dataApi";
const learning = createSlice({
    name: "learning",
    initialState: initialSnapshot(),
    reducers: {
        select(
            state,
            action: PayloadAction<{
                id: string;
                order: string[];
            }>,
        ) {
            const { id, order } = action.payload;
            const mod = moduleOf(id);
            state.progress.histories[mod] = selectThrough(
                state.progress.histories[mod] ?? [],
                order,
                id,
            );
            state.progress.activeModule = mod;
        },
        activateModule(state, action: PayloadAction<string>) {
            state.progress.activeModule = action.payload;
        },
        unselect(state, action: PayloadAction<string>) {
            const mod = moduleOf(action.payload);
            state.progress.histories[mod] = removeSelection(
                state.progress.histories[mod] ?? [],
                action.payload,
            );
        },
        saveDocument(state, action: PayloadAction<TutorialDocument>) {
            state.documents[action.payload.id] = action.payload;
        },
        saveExplanation(state, action: PayloadAction<ExplanationDocument>) {
            state.explanations[action.payload.exampleId] = action.payload;
        },
        recordQuiz(state, action: PayloadAction<QuizAttempt>) {
            state.progress.attempts.push(action.payload);
        },
        restore(_state, action: PayloadAction<Snapshot>) {
            return action.payload;
        },
    },
});
const persistence = createSlice({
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
export const actions = learning.actions;
export const persistenceActions = persistence.actions;
export function makeStore(snapshot: Snapshot = initialSnapshot()) {
    return configureStore({
        reducer: {
            learning: learning.reducer,
            persistence: persistence.reducer,
            [dataApi.reducerPath]: dataApi.reducer,
        },
        preloadedState: { learning: snapshot },
        middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(dataApi.middleware),
    });
}
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
/** Serialize disk writes so older writes cannot complete after newer ones. */
export function connectPersistence(store: AppStore, repository: SnapshotRepository) {
    let previous = store.getState().learning;
    let pending: Promise<void> = Promise.resolve();
    let generation = 0;
    const persist = (snapshot: Snapshot) => {
        const currentGeneration = ++generation;
        store.dispatch(
            persistenceActions.setStatus({ status: "saving", message: "Saving to this device…" }),
        );
        pending = pending
            .catch(() => undefined)
            .then(async () => {
                try {
                    await repository.save(snapshot);
                    if (currentGeneration === generation)
                        store.dispatch(
                            persistenceActions.setStatus({
                                status: "ready",
                                message: "Saved on this device",
                            }),
                        );
                } catch (error) {
                    if (currentGeneration === generation)
                        store.dispatch(
                            persistenceActions.setStatus({
                                status: "error",
                                message: `Save failed. Export a backup: ${String(error)}`,
                            }),
                        );
                }
            });
        return pending;
    };
    const unsubscribe = store.subscribe(() => {
        const next = store.getState().learning;
        if (next === previous) return;
        previous = next;
        void persist(next);
    });
    return { unsubscribe, flush: () => pending, retry: () => persist(store.getState().learning) };
}
