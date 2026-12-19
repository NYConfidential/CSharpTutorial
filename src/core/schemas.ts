import { z } from "zod";

import { curriculum as originalCurriculum } from "./baseline/CSharp_NET_Course";
import { isWithin, moduleOf } from "./engine";
import type { Snapshot, TutorialDocument } from "./model";

const id = z
    .string()
    .min(1)
    .max(160)
    .regex(/^M[1-9]\d*(?:\.[A-Za-z0-9]+)*$/);

const text = z.string();
const title = z.string().min(1);

const node = z.object({
    kind: z.enum(["Module", "Lesson", "Topic", "Subtopic"]),
    id,
    parent: id.nullable(),
    title,
});

export const curriculumSchema = z
    .object({ schemaVersion: z.literal(1), nodes: z.array(node) })
    .superRefine((value, ctx) => {
        const ids = new Set<string>();
        value.nodes.forEach((n, i) => {
            if (ids.has(n.id) || (n.parent !== null && !ids.has(n.parent)))
                ctx.addIssue({
                    code: "custom",
                    path: ["nodes", i],
                    message: "Duplicate ID or missing preceding parent",
                });
            ids.add(n.id);
        });
        if (
            value.nodes.length !== originalCurriculum.length ||
            value.nodes.some((n, i) => {
                const original = originalCurriculum[i];
                return (
                    !original ||
                    n.id !== original.id ||
                    n.kind !== original.kind ||
                    n.title !== original.title ||
                    n.parent !== original.parent
                );
            })
        )
            ctx.addIssue({
                code: "custom",
                message:
                    "Canonical nodes differ from A037. Consolidate the baseline before changing canonical entries.",
            });
    });
const headingLevel = z.enum(["Subtopic", "Section", "Subsection"]);

const heading = z.object({
    kind: z.literal("heading"),
    id,
    parent: id,
    title,
    level: headingLevel,
    text,
});

const example = z.object({
    kind: z.literal("example"),
    id,
    parent: id,
    title,
    code: text,
    language: z.enum(["csharp", "cil", "text"]),
    output: text,
    outputInline: z.boolean().optional(),
    explanation: text,
    isFragment: z.boolean(),
});

const block = z.discriminatedUnion("kind", [
    heading,
    example,
    z.object({ kind: z.literal("text"), text }),
    z.object({ kind: z.literal("diagram"), text }),
    z.object({
        kind: z.literal("table"),
        columns: z.array(title).min(1),
        rows: z.array(z.array(text)),
    }),
]);

const reference = z.object({
    id,
    title,
    overview: text,
    details: text,
    examples: z.array(example),
});

const question = z.object({ id, question: title, answer: text });

const quiz = z.object({
    id,
    question: title,
    options: z.array(title).min(2),
    correctIndex: z.number().int().nonnegative(),
    rationale: text,
});

const documentSchema = z.object({
    schemaVersion: z.literal(1),
    id,
    version: z.number().int().positive(),
    title,
    status: z.enum(["draft", "reviewed"]),
    provenance: title,
    introduction: text,
    blocks: z.array(block),
    references: z.array(reference),
    interview: z.object({
        traps: z.array(text),
        takeaway: text,
        questions: z.array(question),
        quiz: z.array(quiz),
    }),
});

export const tutorialSchema = documentSchema.superRefine((doc, ctx) => {
    const canonical = originalCurriculum.find((n) => n.id === doc.id);
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    if (!canonical || canonical.kind === "Subtopic" || canonical.title !== doc.title)
        issue("Document ID and title must identify an existing Module, Lesson or Topic.");
    const seen = new Set([doc.id]);

    const add = (value: string, parent?: string) => {
        if (!isWithin(value, doc.id) || seen.has(value))
            issue(`Duplicate or out-of-document ID: ${value}`);
        if (parent && !seen.has(parent)) issue(`Unknown preceding parent ${parent} for ${value}`);
        seen.add(value);
    };

    for (const b of doc.blocks) {
        if (b.kind === "heading" || b.kind === "example") {
            add(b.id, b.parent);
            if (b.kind === "heading") {
                if (b.level === "Subtopic") {
                    const n = originalCurriculum.find((n) => n.id === b.id);
                    if (!n || n.kind !== "Subtopic" || n.parent !== b.parent || n.title !== b.title)
                        issue(`Invalid canonical subtopic ${b.id}`);
                } else if (
                    (b.level === "Section" && !/\.S[1-9]\d*$/.test(b.id)) ||
                    (b.level === "Subsection" && !/\.Ss[1-9]\d*$/.test(b.id))
                )
                    issue(`Invalid heading ID ${b.id}`);
            } else if (!/\.E\d{2,}(?:\.[A-Z0-9]+)?$/.test(b.id))
                issue(`Invalid example ID ${b.id}`);
        } else if (b.kind === "table" && b.rows.some((r) => r.length !== b.columns.length))
            issue("Table rows must match the column count.");
    }
    for (const r of doc.references) {
        add(r.id, doc.id);
        for (const e of r.examples) {
            add(e.id, e.parent);
            if (e.parent !== r.id || !/\.E\d{2,}(?:\.[A-Z0-9]+)?$/.test(e.id))
                issue(`Invalid reference example ${e.id}`);
        }
    }
    for (const q of [...doc.interview.questions, ...doc.interview.quiz]) add(q.id, doc.id);
    for (const q of doc.interview.quiz)
        if (q.correctIndex >= q.options.length) issue(`Invalid correct option in ${q.id}`);
    if (doc.status === "reviewed" && canonical?.kind === "Topic") {
        for (const n of originalCurriculum.filter((n) => n.parent === doc.id))
            if (!seen.has(n.id)) issue(`Reviewed topic missing canonical subtopic ${n.id}`);
    }
});
// Resolve the canonical publication path for a module, lesson or topic.
export function documentPath(id: string): string {
    const [module, lesson, topic, ...rest] = id.split(".");
    if (!/^M[1-9]\d*$/.test(module) || rest.length ||
        (lesson !== undefined && !/^L[1-9]\d*$/.test(lesson)) ||
        (topic !== undefined && !/^T[1-9]\d*$/.test(topic))) return "";
    return `modules/${module}${lesson ? `/lessons/${lesson}` : ""}${topic ? "/topics" : ""}/${id}.json`;
}
export const manifestSchema = z
    .object({
        schemaVersion: z.literal(1),
        contentVersion: title,
        documents: z.array(
            z.object({
                id,
                path: z.string().regex(/^modules\/M[1-9]\d*(?:\/lessons\/L[1-9]\d*(?:\/topics)?)?\/M[1-9]\d*(?:\.L[1-9]\d*(?:\.T[1-9]\d*)?)?\.json$/),
                bookmarkIds: z.array(id),
                headings: z.array(z.object({ id, parent: id, title, level: headingLevel })),
                examples: z.array(z.object({ id, title, parent: id })),
            }),
        ),
    })
    .superRefine((m, ctx) => {
        const seen = new Set<string>();
        for (const d of m.documents) {
            if (
                seen.has(d.id) ||
                d.path !== documentPath(d.id) ||
                d.bookmarkIds.some((b) => !isWithin(b, d.id)) ||
                new Set(d.bookmarkIds).size !== d.bookmarkIds.length
            )
                ctx.addIssue({ code: "custom", message: `Invalid manifest entry ${d.id}` });
            seen.add(d.id);
        }
    });
export const explanationSchema = z.object({
    schemaVersion: z.literal(1),
    kind: z.literal("explanation"),
    exampleId: id,
    body: title,
    provenance: title,
});

const attempt = z
    .object({
        id: title,
        unitId: id,
        documentVersion: z.number().int().positive(),
        completedAt: title,
        answers: z.record(z.number().int().nonnegative()),
        correct: z.number().int().nonnegative(),
        total: z.number().int().positive(),
    })
    .refine((a) => a.correct <= a.total, "Invalid score");

export const snapshotSchema = z
    .object({
        schemaVersion: z.literal(1),
        progress: z.object({
            activeModule: id,
            histories: z.record(z.array(id)),
            attempts: z.array(attempt),
        }),
        documents: z.record(tutorialSchema),
        explanations: z.record(explanationSchema),
    })
    .superRefine((s, ctx) => {
        const issue = (message: string) => ctx.addIssue({ code: "custom", message });

        const modules = new Set(
            originalCurriculum.filter((n) => n.kind === "Module").map((n) => String(n.id)),
        );

        if (!modules.has(s.progress.activeModule)) issue("Unknown active module");
        for (const [key, history] of Object.entries(s.progress.histories))
            if (
                !modules.has(key) ||
                history.some((h) => moduleOf(h) !== key) ||
                new Set(history).size !== history.length
            )
                issue(`Invalid bookmark history for ${key}`);
        for (const [key, d] of Object.entries(s.documents))
            if (key !== d.id) issue(`Document key mismatch ${key}`);
        for (const [key, d] of Object.entries(s.explanations))
            if (key !== d.exampleId) issue(`Explanation key mismatch ${key}`);
    });
export const configurationSchema = z
    .object({
        schemaVersion: z.literal(1),
        revision: title,
        policies: z.record(text),
        migration: z.object({
            fullMasterReading: z.literal(true),
            preRenderValidation: z.literal(true),
        }),
    })
    .passthrough()
    .refine(
        (c) => Array.from({ length: 25 }, (_, i) => String(i)).every((k) => Boolean(c.policies[k])),
        "Missing policy section",
    );
export function parseTutorial(value: unknown): TutorialDocument {
    return tutorialSchema.parse(value);
}
export function parseSnapshot(value: unknown): Snapshot {
    return snapshotSchema.parse(value);
}
