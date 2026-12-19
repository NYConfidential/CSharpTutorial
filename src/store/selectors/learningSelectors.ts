import type { RootState } from "../types";

// Selects the complete learning snapshot.
export const selectLearning = (state: RootState) => state.learning;

// Selects the user's learning progress.
export const selectProgress = (state: RootState) => state.learning.progress;

// Selects the active module identifier.
export const selectActiveModule = (state: RootState) => state.learning.progress.activeModule;

// Selects reading histories grouped by module.
export const selectHistories = (state: RootState) => state.learning.progress.histories;

// Selects stored tutorial documents.
export const selectDocuments = (state: RootState) => state.learning.documents;

// Selects stored example explanations.
export const selectExplanations = (state: RootState) => state.learning.explanations;

// Selects recorded quiz attempts.
export const selectQuizAttempts = (state: RootState) => state.learning.progress.attempts;
