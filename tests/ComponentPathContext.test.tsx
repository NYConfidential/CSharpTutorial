import { render, screen } from "@testing-library/react";

import { ComponentScope, useComponentPath } from "../src/core/diagnostics/ComponentPathContext";

function Probe({ name }: { name: string }) {
    const path = useComponentPath(name);
    return <div data-testid={name} data-component-path={path} />;
}

test("component paths compose through nested providers without extra DOM wrappers", () => {
    const { container } = render(
        <ComponentScope name="App">
            <ComponentScope name="ReaderPage">
                <Probe name="Navigation" />
            </ComponentScope>
            <Probe name="DataTransfer" />
        </ComponentScope>,
    );

    expect(screen.getByTestId("Navigation")).toHaveAttribute("data-component-path", "App.ReaderPage.Navigation");
    expect(screen.getByTestId("DataTransfer")).toHaveAttribute("data-component-path", "App.DataTransfer");
    expect(container.children).toHaveLength(2);
});

test("standalone components have a root path", () => {
    render(<Probe name="BookmarkControl" />);

    expect(screen.getByTestId("BookmarkControl")).toHaveAttribute("data-component-path", "BookmarkControl");
});
