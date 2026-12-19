/** Learning snapshot state and actions. */

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { initialSnapshot, moduleOf, removeSelection, selectThrough } from "../../core/engine";
import type { ExplanationDocument, QuizAttempt, Snapshot, TutorialDocument } from "../../core/model";

/**
 * Owns the learning snapshot: progress, tutorial documents, explanations and quiz attempts.
 * Toolkit generates action creators and a reducer; Immer converts draft mutations
 * in case reducers into immutable state updates.
 */
export const learning = createSlice({
    // Prefixes generated action types with learning/.
    name: "learning",
    initialState: initialSnapshot(),
    reducers: {
        /**
         * Selects a reading position using the canonical order and activates its module.
         * @param state - Immer draft of the learning snapshot.
         * @param action - Selected identifier and ordered reading identifiers.
         */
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
        /**
         * Changes the active module without modifying its selection history.
         * @param state - Learning state draft.
         * @param action - Module identifier.
         */
        activateModule(state, action: PayloadAction<string>) {
            state.progress.activeModule = action.payload;
        },
        /**
         * Removes a selection using the domain engine's history rules.
         * @param state - Learning state draft.
         * @param action - Reading identifier to unselect.
         */
        unselect(state, action: PayloadAction<string>) {
            const mod = moduleOf(action.payload);
            state.progress.histories[mod] = removeSelection(
                state.progress.histories[mod] ?? [],
                action.payload,
            );
        },
        /**
         * Inserts or replaces a tutorial document by identifier.
         * @param state - Learning state draft.
         * @param action - Tutorial document to store.
         */
        saveDocument(state, action: PayloadAction<TutorialDocument>) {
            state.documents[action.payload.id] = action.payload;
        },
        /**
         * Inserts or replaces an explanation keyed by its example identifier.
         * @param state - Learning state draft.
         * @param action - Explanation document to store.
         */
        saveExplanation(state, action: PayloadAction<ExplanationDocument>) {
            state.explanations[action.payload.exampleId] = action.payload;
        },
        /**
         * Appends a quiz attempt to the existing attempt history.
         * @param state - Learning state draft.
         * @param action - Quiz attempt to record.
         */
        recordQuiz(state, action: PayloadAction<QuizAttempt>) {
            state.progress.attempts.push(action.payload);
        },
        /**
         * Replaces the entire learning snapshot rather than merging its fields.
         * @param _state - Previous state, intentionally unused.
         * @param action - Replacement snapshot.
         * @returns New learning state.
         */
        restore(_state, action: PayloadAction<Snapshot>) {
            return action.payload;
        },
    },
});

/** Generated action creators for the learning case reducers. */
export const actions = learning.actions;
