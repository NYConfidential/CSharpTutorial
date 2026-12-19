import { createContext, useContext } from "react";

import type { CanonicalNode, DocumentIndex } from "../core/model";
export interface CourseContextValue {
    nodes: CanonicalNode[];
    indexes: DocumentIndex[];
    bundled: DocumentIndex[];
    contentVersion: string;
    navigateTo: (id: string, select?: boolean) => void;
    mark: (id: string, checked: boolean) => void;
    retrySave: () => void;
}
export const CourseContext = createContext<CourseContextValue | null>(null);
export function useCourse() {
    const value = useContext(CourseContext);
    if (!value) throw new Error("Course provider missing");
    return value;
}
