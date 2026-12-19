/** Store-derived TypeScript contracts. */

import type { makeStore } from "./store";

/** Store instance type inferred from the factory rather than maintained manually. */
export type AppStore = ReturnType<typeof makeStore>;
/** Complete state shape inferred from the store's getState method. */
export type RootState = ReturnType<AppStore["getState"]>;
/** Dispatch type inferred from the configured store, including middleware extensions. */
export type AppDispatch = AppStore["dispatch"];
