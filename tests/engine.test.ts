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
