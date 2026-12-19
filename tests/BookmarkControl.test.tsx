import { fireEvent, render, screen } from "@testing-library/react";

import { BookmarkControl } from "../src/components/BookmarkControl";
test("a bookmark is a controlled checkbox", () => {
    const onChange = jest.fn();
    const { rerender } = render(<BookmarkControl id="M4" checked={false} onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Bookmark M4" }));
    expect(onChange).toHaveBeenCalledWith(true);
    rerender(<BookmarkControl id="M4" checked onChange={onChange} />);
    expect(screen.getByRole("checkbox")).toBeChecked();
});
test("contents progress is read-only", () => {
    render(<BookmarkControl id="M4" checked readOnly />);
    expect(screen.getByRole("checkbox")).toBeDisabled();
});
