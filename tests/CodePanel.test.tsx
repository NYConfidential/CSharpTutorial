import { render, screen } from "@testing-library/react";

import { CodePanel } from "../src/components/ReadingParts";
import type { Example } from "../src/core/model";

const example: Example = {
    kind: "example",
    id: "M4.L1.T1.St1.E01",
    parent: "M4.L1.T1.St1",
    title: "Console output",
    code: "Console.WriteLine(10); // 10",
    language: "csharp",
    output: "10",
    explanation: "",
    isFragment: false,
};

test("inline output is displayed once as a code comment", () => {
    const { container } = render(<CodePanel example={{ ...example, outputInline: true }} />);
    expect(container.querySelector("pre code")?.textContent).toBe(example.code);
    expect(container.querySelector(".syntax-comment")?.textContent).toBe("// 10");
    expect(container.querySelector("pre.output")).toBeNull();
    expect(screen.getByText("Expected output shown in comments (not execution-tested)")).toBeInTheDocument();
});

test("separate results remain for compiler errors and legacy examples", () => {
    const { container } = render(
        <CodePanel example={{ ...example, code: "x = 1;", output: "Compiler error", isFragment: true }} />,
    );

    expect(container.querySelector("pre.output")?.textContent).toBe("Compiler error");
});
