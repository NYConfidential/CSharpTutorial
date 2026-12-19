import type { RootState } from "../types";

// Selects the complete persistence state.
export const selectPersistence = (state: RootState) => state.persistence;

// Selects the current persistence status.
export const selectPersistenceStatus = (state: RootState) => state.persistence.status;

// Selects the user-facing persistence message.
export const selectPersistenceMessage = (state: RootState) => state.persistence.message;
