/* Runs actual TypeScript core tests without React or a browser. Requires only TypeScript. */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tutorial-core-"));
try {
    execFileSync(
        process.execPath,
        [
            require.resolve("typescript/bin/tsc"),
            "--strict",
            "--target",
            "ES2022",
            "--module",
            "commonjs",
            "--skipLibCheck",
            "--outDir",
            dir,
            path.join(root, "src/core/model.ts"),
            path.join(root, "src/core/engine.ts"),
        ],
        { stdio: "inherit" },
    );
    const e = require(path.join(dir, "engine.js"));

    const nodes = JSON.parse(
        fs.readFileSync(path.join(root, "public/data/curriculum.json"), "utf8"),
    ).nodes;

    const manifest = JSON.parse(
        fs.readFileSync(path.join(root, "public/data/manifest.json"), "utf8"),
    );

    const doc = JSON.parse(
        fs.readFileSync(path.join(root, "public/data/modules/M4/lessons/L1/topics/M4.L1.T1.json"), "utf8"),
    );

    const index = e.indexDocument(doc, "modules/M4/lessons/L1/topics/M4.L1.T1.json");
    const initial = e.initialSnapshot();
    const checkpoint = "M4.L1.T1.St1.E05.B";
    const order = e.knownOrder(nodes, manifest.documents, "M4");

    const checks = [
        ["C17 complete M4 publication and index consistency", () => {
            const expected = nodes.filter((n) => e.isWithin(n.id, "M4") && n.kind !== "Subtopic");
            assert.equal(expected.length, 16);
            for (const n of expected) {
                const entry = manifest.documents.find((d) => d.id === n.id);
                assert.ok(entry, n.id);
                const document = JSON.parse(fs.readFileSync(path.join(root, "public/data", entry.path), "utf8"));
                assert.equal(document.title, n.title);
                assert.deepEqual(e.indexDocument(document, entry.path), entry);
                for (const child of nodes.filter((c) => c.parent === n.id && c.kind === "Subtopic"))
                    assert.ok(document.blocks.some((b) => b.kind === "heading" && b.id === child.id));
            }
        }],
        ["C18 navigation registers newly published predecessors without changing saved history", () => {
            const restored = [...initial.progress.histories.M4];
            const selected = e.selectThrough(restored, order, checkpoint);
            assert.equal(restored.length, 14);
            assert.equal(selected.at(-1), checkpoint);
            assert.ok(selected.includes("M4.S1"));
            assert.ok(selected.includes("M4.L1.S1"));
            assert.ok(restored.every((id) => selected.includes(id)));
        }],
        [
            "C01 exact checkpoint and 14 selections",
            () => {
                assert.equal(e.currentBookmark(initial.progress), checkpoint);
                assert.equal(initial.progress.histories.M4.length, 14);
            },
        ],
        ["C02 manifest matches content", () => assert.deepEqual(index, manifest.documents.find((entry) => entry.id === "M4.L1.T1"))],
        ["C03 topic owner", () => assert.equal(e.owningUnit(nodes, checkpoint), "M4.L1.T1")],
        [
            "C04 previous and forward counts/order",
            () => {
                const a = e.adjacency(nodes, checkpoint);
                assert.deepEqual(a.previous, ["M4.L1", "M4"]);
                assert.equal(a.forward[0], "M4.L1.T2");
                assert.equal(a.forward.length, 5);
            },
        ],
        [
            "C05 initial bookmark predecessors",
            () =>
                assert.deepEqual(
                    e.selectThrough([], e.knownOrder(nodes, [index], "M4"), checkpoint),
                    initial.progress.histories.M4,
                ),
        ],
        [
            "C06 preserve later selections",
            () => {
                const h = e.selectThrough(initial.progress.histories.M4, order, "M4.L1.T1.St1.E05");
                assert.equal(h.length, new Set([...initial.progress.histories.M4, ...order.slice(0, order.indexOf("M4.L1.T1.St1.E05") + 1)]).size);
                assert.ok(h.includes(checkpoint));
                assert.equal(h.at(-1), "M4.L1.T1.St1.E05");
            },
        ],
        [
            "C07 reversible selections",
            () =>
                assert.equal(
                    e.removeSelection(initial.progress.histories.M4, checkpoint).at(-1),
                    "M4.L1.T1.St1.E05",
                ),
        ],
        [
            "C08 module boundary",
            () => assert.equal(e.adjacency(nodes, "M4.L5.T2").forward.length, 0),
        ],
        [
            "C09 no accidental M1/M10 prefix matching",
            () => assert.equal(e.isWithin("M10.L1", "M1"), false),
        ],
        [
            "C10 unknown bookmark rejected",
            () => assert.throws(() => e.selectThrough([], order, "M4.fake")),
        ],
        [
            "C11 quiz scoring",
            () =>
                assert.deepEqual(
                    e.scoreQuiz(
                        doc.interview.quiz,
                        Object.fromEntries(doc.interview.quiz.map((q) => [q.id, q.correctIndex])),
                    ),
                    { correct: 3, total: 3 },
                ),
        ],
        [
            "C12 incomplete and invalid quiz rejected",
            () => {
                assert.throws(() => e.scoreQuiz(doc.interview.quiz, {}));
                assert.throws(() =>
                    e.scoreQuiz(
                        doc.interview.quiz,
                        Object.fromEntries(doc.interview.quiz.map((q) => [q.id, 999])),
                    ),
                );
            },
        ],
        [
            "C13 reference example pedagogical order",
            () =>
                assert.ok(order.indexOf("M4.L1.T1.St1.E17.C") < order.indexOf("M4.L1.T1.St1.E15")),
        ],
        [
            "C14 subsections not bookmarkable",
            () =>
                assert.equal(
                    e.bookmarkTarget("M4.L1.T1.St1.S1.Ss1", [
                        {
                            ...index,
                            headings: [
                                ...index.headings,
                                {
                                    id: "M4.L1.T1.St1.S1.Ss1",
                                    parent: "M4.L1.T1.St1.S1",
                                    title: "test",
                                    level: "Subsection",
                                },
                            ],
                        },
                    ]),
                    "M4.L1.T1.St1.S1",
                ),
        ],
        [
            "C15 imported document overrides index",
            () => {
                const changed = {
                    ...doc,
                    blocks: doc.blocks.filter((b) => b.kind !== "example" || b.id !== checkpoint),
                };

                assert.ok(
                    !e
                        .mergeIndexes(manifest.documents, { [doc.id]: changed }).find((entry) => entry.id === doc.id)
                        .bookmarkIds.includes(checkpoint),
                );
            },
        ],
        [
            "C16 first module only marks its root",
            () =>
                assert.deepEqual(
                    e.selectThrough([], e.knownOrder(nodes, manifest.documents, "M1"), "M1"),
                    ["M1"],
                ),
        ],
    ];

    for (const [name, fn] of checks) {
        fn();
        console.log("PASS " + name);
    }
    console.log(`PASS ${checks.length}/${checks.length} standalone core assertions.`);
} finally {
    fs.rmSync(dir, { recursive: true, force: true });
}
