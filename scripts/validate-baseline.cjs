/* Rebuild and validate A037 without browser dependencies. */
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "csharp-tutorial-"));
const hash = (text) => createHash("sha256").update(text, "utf8").digest("hex");
try {
    execFileSync(
        process.execPath,
        [
            require.resolve("typescript/bin/tsc"),
            "--target",
            "ES2022",
            "--module",
            "commonjs",
            "--strict",
            "--skipLibCheck",
            "--outDir",
            dir,
            path.join(root, "src/core/baseline/CSharp_Tutorial_Master.ts"),
            path.join(root, "src/core/baseline/CSharp_NET_Course.ts"),
        ],
        { stdio: "inherit" },
    );
    const master = require(path.join(dir, "CSharp_Tutorial_Master.js"));
    const course = require(path.join(dir, "CSharp_NET_Course.js"));
    assert.equal(hash(master.originalMaster()), master.sourceSha256);
    assert.equal(hash(course.originalCurriculum()), course.sourceSha256);

    const curriculum = JSON.parse(
        fs.readFileSync(path.join(root, "public/data/curriculum.json"), "utf8"),
    );

    assert.deepEqual(curriculum.nodes, course.curriculum);

    const config = {
        schemaVersion: 1,
        revision: "A037",
        migration: master.migration,
        hierarchy: master.hierarchy,
        navigation: master.navigation,
        dimensions: master.dimensions,
        validationRoutes: master.validationRoutes,
        policies: master.policies,
        requirementMap: master.requirementMap.map(({ source, target }) => ({ source, target })),
    };

    if (process.argv.includes("--generate"))
        fs.writeFileSync(
            path.join(root, "public/data/configuration.json"),
            JSON.stringify(config, null, 2) + "\n",
        );
    else
        assert.deepEqual(
            JSON.parse(fs.readFileSync(path.join(root, "public/data/configuration.json"), "utf8")),
            config,
        );
    const results = master.validateConfiguration();
    for (const r of results) console.log(`${r.passed ? "PASS" : "FAIL"} ${r.id} ${r.detail}`);
    assert.ok(results.every((r) => r.passed));
    console.log(
        `PASS original master and curriculum hashes; ${course.curriculum.length} canonical nodes; ${results.length} baseline model checks; JSON parity.`,
    );
} finally {
    fs.rmSync(dir, { recursive: true, force: true });
}
