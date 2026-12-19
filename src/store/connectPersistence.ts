import type { Snapshot } from "../core/model";
import type { SnapshotRepository } from "../persistence/repository";
import { persistenceActions } from "./slices/persistenceSlice";
import type { AppStore } from "./types";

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
