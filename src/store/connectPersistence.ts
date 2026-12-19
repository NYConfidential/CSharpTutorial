/** Redux-to-repository persistence bridge. */

import type { Snapshot } from "../core/model";
import type { SnapshotRepository } from "../persistence/repository";
import { persistenceActions } from "./slices/persistenceSlice";
import type { AppStore } from "./types";

/**
 * Subscribes to learning-state changes and serializes snapshot writes to the repository.
 * A generation counter prevents older writes from reporting stale status after
 * a newer write has been queued. Persistence-only updates do not trigger writes.
 * @param store - Configured application store.
 * @param repository - Storage abstraction responsible for saving snapshots.
 * @returns Controls to unsubscribe, await queued writes, or retry saving current state.
 */
export function connectPersistence(store: AppStore, repository: SnapshotRepository) {
    // Track the last observed learning reference to ignore unrelated store updates.
    let previous = store.getState().learning;
    // Promise tail: each write starts only after the preceding write settles.
    let pending: Promise<void> = Promise.resolve();
    // Monotonically increasing identifier for the latest requested write.
    let generation = 0;

    /**
     * Queues a snapshot write and publishes status for the latest request only.
     * @param snapshot - Learning state captured when the save was requested.
     * @returns Promise representing the queued write, with save errors reported in state.
     */
    const persist = (snapshot: Snapshot) => {
        const currentGeneration = ++generation;
        store.dispatch(
            persistenceActions.setStatus({ status: "saving", message: "Saving to this device…" }),
        );
        // Recover from a rejected queue tail so future writes are not blocked.
        pending = pending
            .catch(() => undefined)
            .then(async () => {
                try {
                    await repository.save(snapshot);
                    // Only the most recently queued write may report success.
                    if (currentGeneration === generation)
                        store.dispatch(
                            persistenceActions.setStatus({
                                status: "ready",
                                message: "Saved on this device",
                            }),
                        );
                } catch (error) {
                    // Ignore stale failure notifications; the newest request owns status.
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

    // Redux invokes this listener after dispatch, including persistence status actions.
    const unsubscribe = store.subscribe(() => {
        const next = store.getState().learning;
        if (next === previous) return;
        // Update before dispatching saving status to prevent recursive persistence.
        previous = next;
        void persist(next);
    });

    // Unsubscribe stops future notifications; flush awaits the current queue tail;
    // retry explicitly queues the latest learning snapshot again.
    return { unsubscribe, flush: () => pending, retry: () => persist(store.getState().learning) };
}
