// Component ancestry is explicitly scoped by application components.
import { createContext, type ReactNode, useContext } from "react";

const ComponentPathContext = createContext("");

export function useComponentPath(name: string): string {
    const parent = useContext(ComponentPathContext);
    return parent ? `${parent}.${name}` : name;
}

export function ComponentScope({ name, children }: { name: string; children: ReactNode }) {
    const path = useComponentPath(name);
    return <ComponentPathContext.Provider value={path}>{children}</ComponentPathContext.Provider>;
}
