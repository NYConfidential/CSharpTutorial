# Portable JSON documents

The runtime contract is defined in `src/core/model.ts` and `src/core/schemas.ts`. Zod validates imported content. The TypeScript canonical curriculum in `src/core/baseline` is the source of truth; `public/data/curriculum.json` is its exact structured projection. Local sections/examples are stable auxiliary IDs, not canonical curriculum nodes. A structural pass is not proof of technical correctness. An importer must not change established identifiers without authorization.

## New reading units

Each document is owned by an existing Module, Lesson, or Topic (a Topic document includes all applicable canonical Subtopics). Save a JSON object with these fields:

```json
{
    "schemaVersion": 1,
    "id": "M4.L1.T2",
    "version": 1,
    "title": "Performance",
    "status": "draft",
    "provenance": "Source and review details here",
    "introduction": "Introduction text",
    "blocks": [
        {
            "kind": "heading",
            "id": "M4.L1.T2.St1",
            "parent": "M4.L1.T2",
            "level": "Subtopic",
            "title": "Defensive copies",
            "text": "Detailed technical content here"
        }
    ],
    "references": [],
    "interview": {
        "traps": [],
        "takeaway": "Interview takeaway",
        "questions": [],
        "quiz": []
    }
}
```

This is a schema illustration, **not a finished Performance topic**. Do not mark it reviewed or publish it as complete. Add the remaining canonical subtopics, detailed sections and examples, verified declarations, meaningful diagrams/tables, reference overviews/details and interview material according to the full master.

Block kinds: `heading` (Subtopic, Section, Subsection), `example` (id, title, parent, code, language `csharp|cil|text`, output, explanation, isFragment), `text` (text), `diagram` (text), `table` (columns and rows). Each local ID is unique. Example variants use stable suffixes (e.g. `.E05.B`), and subsections do not have bookmarks. References have `id`, `title`, `overview`, `details`, `examples`. Interview questions have `id`, `question`, `answer`; scored questions have `id`, `question`, `options`, zero-based `correctIndex`, `rationale`. Use the supplied seed as a practical format reference.

When authoring a full document in ChatGPT, include the complete master, canonical curriculum and the schema. Read them according to the project instructions. Import the JSON from the Data dialog to use it locally. To distribute it to all app clients, place the file in `public/data/topics/<ID>.json`, regenerate the publication manifest, test, and redeploy. Local imported overrides take precedence over bundled content; export them before clearing app data.

## Explanation document

```json
{
    "schemaVersion": 1,
    "kind": "explanation",
    "exampleId": "M4.L1.T1.St1.E05.B",
    "body": "Detailed explanation, original code context, compiler/runtime behavior, performance and alternatives.",
    "provenance": "Source and review information"
}
```

An imported explanation requires the owning example to exist. Explain opens it and preserves the bookmark. Imported content is plain text, not executable HTML or C#.

## Backup format

Use the Data dialog to export the whole local snapshot: `schemaVersion`, `progress` (activeModule, histories, completed attempts), `documents`, and `explanations`. Importing a backup replaces local state after confirmation. It does not update the published files, and there is no network synchronization. Keep backups private. The seed files are available independently from the release. A local history may reference a document from a later release; install/import that document to restore exact navigation.
