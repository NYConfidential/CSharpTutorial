/* Rebuild the publication manifest after editing or adding JSON documents. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../public/data");
const curriculum = JSON.parse(fs.readFileSync(path.join(root, "curriculum.json"), "utf8"));
const canonical = new Map(curriculum.nodes.map((n) => [n.id, n]));
const dir = path.join(root, "modules");

// Discover documents recursively without relying on filesystem enumeration order.
function discover(directory) {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const location = path.join(directory, entry.name);
        return entry.isDirectory() ? discover(location) : entry.isFile() && entry.name.endsWith(".json") ? [location] : [];
    });
}

const documents = discover(dir).map((location) => {
        const file = path.basename(location);
        const relative = path.relative(root, location).split(path.sep).join("/");
        const doc = JSON.parse(fs.readFileSync(location, "utf8"));
        assert.equal(doc.schemaVersion, 1);
        assert.equal(file, `${doc.id}.json`);
        const [module, lesson, topic] = doc.id.split(".");
        assert.equal(relative, `modules/${module}${lesson ? `/lessons/${lesson}` : ""}${topic ? "/topics" : ""}/${file}`);
        assert.ok(canonical.has(doc.id) && canonical.get(doc.id).kind !== "Subtopic");
        assert.equal(doc.title, canonical.get(doc.id).title);

        const headings = doc.blocks
            .filter((b) => b.kind === "heading")
            .map(({ id, parent, title, level }) => ({ id, parent, title, level }));

        const main = doc.blocks.filter((b) => b.kind === "example");
        const extra = doc.references.flatMap((r) => r.examples);

        const bookmarkIds = [
            ...doc.blocks
                .filter(
                    (b) =>
                        b.kind === "example" || (b.kind === "heading" && b.level !== "Subsection"),
                )
                .map((b) => b.id),
            ...extra.map((e) => e.id),
        ];

        assert.equal(
            new Set(bookmarkIds).size,
            bookmarkIds.length,
            `Duplicate local bookmark in ${file}`,
        );
        return {
            id: doc.id,
            path: relative,
            bookmarkIds,
            headings,
            examples: [...main, ...extra].map(({ id, title, parent }) => ({ id, title, parent })),
        };
    });

const index = new Map(curriculum.nodes.map((n, i) => [n.id, i]));
documents.sort((a, b) => index.get(a.id) - index.get(b.id));
const manifestPath = path.join(root, "manifest.json");
const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : null;

const manifest = {
    schemaVersion: 1,
    contentVersion: process.argv[2] || old?.contentVersion || "0.1.0",
    documents,
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(
    `Indexed ${documents.length} tutorial document(s). Run npm test for full runtime schema checks.`,
);
