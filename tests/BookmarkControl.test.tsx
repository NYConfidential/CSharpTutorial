import { render, screen } from "@testing-library/react";

import { BookmarkHeading } from "../src/components/ReadingParts";

test.each(["Module", "Lesson", "Topic", "Subtopic", "Section", "Example"] as const)(
    "reading heading retains its %s label without a checkbox",
    (level) => {
        render(<BookmarkHeading id="M4" title="Advanced Type System" level={level} />);
        expect(screen.getByText(level)).toBeInTheDocument();
        expect(screen.getByText("Advanced Type System")).toBeInTheDocument();
        expect(screen.getByTestId("BookmarkHeading.M4")).toHaveAttribute("id", "node-M4");
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    },
);
