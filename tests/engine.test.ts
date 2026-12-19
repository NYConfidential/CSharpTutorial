import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { curriculum } from "../src/core/baseline/CSharp_NET_Course";
import { validateConfiguration } from "../src/core/baseline/CSharp_Tutorial_Master";
import {
    adjacency,
    currentBookmark,
    indexDocument,
    initialSnapshot,
    knownOrder,
    removeSelection,
    scoreQuiz,
    selectThrough,
} from "../src/core/engine";
import {
    curriculumSchema,
    manifestSchema,
    parseSnapshot,
    parseTutorial,
} from "../src/core/schemas";

const json = (file: string): unknown =>
    JSON.parse(readFileSync(resolve(process.cwd(), "public/data", file), "utf8"));

const seed = () => parseTutorial(json("modules/M4/lessons/L1/topics/M4.L1.T1.json"));
test("preserves the original baseline model checks", () => {
    expect(validateConfiguration().every((r) => r.passed)).toBe(true);
});
test("validates the packaged curriculum, document and manifest", () => {
    const data = curriculumSchema.parse(json("curriculum.json"));
    expect(data.nodes).toHaveLength(1019);
    const manifest = manifestSchema.parse(json("manifest.json"));
    expect(indexDocument(seed(), manifest.documents.find((entry) => entry.id === "M4.L1.T1")!.path)).toEqual(manifest.documents.find((entry) => entry.id === "M4.L1.T1")!);
});
test("reversible exact bookmark with 14 selected IDs", () => {
    const initial = parseSnapshot(initialSnapshot());
    const id = "M4.L1.T1.St1.E05.B";
    const order = knownOrder(curriculum, [indexDocument(seed())], "M4");
    expect(selectThrough([], order, id)).toEqual(initial.progress.histories.M4);
    expect(currentBookmark(initial.progress)).toBe(id);
    expect(removeSelection(initial.progress.histories.M4, id).at(-1)).toBe("M4.L1.T1.St1.E05");
    expect(adjacency(curriculum, id).previous).toEqual(["M4.L1", "M4"]);
    expect(adjacency(curriculum, id).forward[0]).toBe("M4.L1.T2");
});
test("scoring requires every answer and records correct options", () => {
    const questions = seed().interview.quiz;
    expect(() => scoreQuiz(questions, {})).toThrow();
    expect(
        scoreQuiz(questions, Object.fromEntries(questions.map((q) => [q.id, q.correctIndex]))),
    ).toEqual({ correct: 3, total: 3 });
});
test("rejects changed canonical titles, duplicate local IDs and invalid scores", () => {
    const doc = seed();
    expect(() => parseTutorial({ ...doc, title: "Changed" })).toThrow();
    expect(() => parseTutorial({ ...doc, blocks: [...doc.blocks, doc.blocks[0]] })).toThrow();
    expect(() =>
        parseSnapshot({
            ...initialSnapshot(),
            progress: { ...initialSnapshot().progress, activeModule: "M999" },
        }),
    ).toThrow();
});

test("all M4 reading units validate against the publication manifest", () => {
    const manifest = manifestSchema.parse(json("manifest.json"));
    const expected = curriculum.filter((n) => (n.id === "M4" || n.id.startsWith("M4.")) && n.kind !== "Subtopic");
    expect(expected).toHaveLength(16);
    for (const node of expected) {
        const entry = manifest.documents.find((d) => d.id === node.id);
        expect(entry).toBeDefined();
        const doc = parseTutorial(json(entry!.path));
        expect(indexDocument(doc, entry!.path)).toEqual(entry);
        for (const child of curriculum.filter((n) => n.parent === node.id && n.kind === "Subtopic"))
            expect(doc.blocks.some((b) => b.kind === "heading" && b.id === child.id)).toBe(true);
    }
    const initial = parseSnapshot(initialSnapshot());
    const checkpoint = currentBookmark(initial.progress);
    const selected = selectThrough(initial.progress.histories.M4, knownOrder(curriculum, manifest.documents, "M4"), checkpoint);
    expect(initial.progress.histories.M4).toHaveLength(14);
    expect(selected).toEqual(expect.arrayContaining(["M4.S1", "M4.L1.S1", ...initial.progress.histories.M4]));
    expect(selected.at(-1)).toBe(checkpoint);
});

test("published console examples carry their expected output inline", () => {
    const manifest = manifestSchema.parse(json("manifest.json"));
    for (const entry of manifest.documents) {
        const doc = parseTutorial(json(entry.path));

        const examples = [
            ...doc.blocks.filter((block) => block.kind === "example"),
            ...doc.references.flatMap((reference) => reference.examples),
        ];

        for (const example of examples) {
            if (example.language !== "csharp" || !example.code.includes("Console.WriteLine(")) continue;
            expect(example.outputInline).toBe(true);

            const annotations = example.code
                .split("\n")
                .filter((line) => line.includes("Console.WriteLine("))
                .map((line) => line.match(/\/\/ (.*)$/)?.[1]);

            expect(annotations.every((annotation) => annotation !== undefined)).toBe(true);
            expect(annotations.filter((annotation) => !annotation?.endsWith("; no output"))).toEqual(
                example.output.split("\n"),
            );
        }
    }
});
