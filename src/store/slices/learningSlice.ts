import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { initialSnapshot, moduleOf, removeSelection, selectThrough } from "../../core/engine";
import type { ExplanationDocument, QuizAttempt, Snapshot, TutorialDocument } from "../../core/model";

export const learning = createSlice({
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

export const actions = learning.actions;
