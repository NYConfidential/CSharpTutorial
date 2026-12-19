import { checkpoint, navigation } from "./baseline/CSharp_Tutorial_Master";
import type {
    CanonicalNode,
    DocumentIndex,
    Progress,
    QuizQuestion,
    Snapshot,
    TutorialDocument,
} from "./model";
export function moduleOf(id: string): string {
    return id.split(".")[0];
}
export function isWithin(id: string, ancestor: string): boolean {
    return id === ancestor || id.startsWith(ancestor + ".");
}
export function initialSnapshot(): Snapshot {
    return {
        schemaVersion: 1,
        progress: { activeModule: "M4", histories: { M4: [...checkpoint.history] }, attempts: [] },
        documents: {},
        explanations: {},
    };
}
export function currentBookmark(progress: Progress, module = progress.activeModule): string {
    return progress.histories[module]?.at(-1) ?? module;
}
export function indexDocument(doc: TutorialDocument, path = ""): DocumentIndex {
    const headings = doc.blocks.flatMap((b) =>
        b.kind === "heading"
            ? [{ id: b.id, title: b.title, parent: b.parent, level: b.level }]
            : [],
    );

    const mainExamples = doc.blocks.flatMap((b) => (b.kind === "example" ? [b] : []));
    const extraExamples = doc.references.flatMap((r) => r.examples);
    return {
        id: doc.id,
        path,
        headings,
        bookmarkIds: [
            ...doc.blocks.flatMap((b) =>
                b.kind === "example" || (b.kind === "heading" && b.level !== "Subsection")
                    ? [b.id]
                    : [],
            ),
            ...extraExamples.map((e) => e.id),
        ],
        examples: [...mainExamples, ...extraExamples].map((e) => ({
            id: e.id,
            title: e.title,
            parent: e.parent,
        })),
    };
}
export function mergeIndexes(
    bundled: readonly DocumentIndex[],
    docs: Record<string, TutorialDocument>,
): DocumentIndex[] {
    const byId = new Map(bundled.map((d) => [d.id, d]));
    for (const doc of Object.values(docs)) byId.set(doc.id, indexDocument(doc));
    return [...byId.values()];
}
export function readUnits(nodes: readonly CanonicalNode[], module: string): string[] {
    return nodes.filter((n) => isWithin(n.id, module) && n.kind !== "Subtopic").map((n) => n.id);
}
export function owningUnit(nodes: readonly CanonicalNode[], id: string): string | undefined {
    return nodes.filter((n) => n.kind !== "Subtopic" && isWithin(id, n.id)).at(-1)?.id;
}
export function adjacency(nodes: readonly CanonicalNode[], displayed: string) {
    const units = readUnits(nodes, moduleOf(displayed));
    const owner = owningUnit(nodes, displayed);
    const position = owner ? units.indexOf(owner) : -1;
    return {
        previous:
            position < 0
                ? []
                : units
                      .slice(Math.max(0, position - navigation.previous.count), position)
                      .reverse(),
        forward:
            position < 0 ? [] : units.slice(position + 1, position + 1 + navigation.forward.count),
    };
}
/** Order is structural and pedagogical, not lexicographic (E17.A can precede E15). */
export function knownOrder(
    nodes: readonly CanonicalNode[],
    indexes: readonly DocumentIndex[],
    module: string,
): string[] {
    const result: string[] = [];
    const indexById = new Map(indexes.map((d) => [d.id, d]));
    for (const unit of readUnits(nodes, module)) {
        result.push(unit);
        const idx = indexById.get(unit);
        if (idx) result.push(...idx.bookmarkIds);
        for (const n of nodes) {
            if (n.parent === unit && n.kind === "Subtopic" && !result.includes(n.id))
                result.push(n.id);
        }
    }
    return [...new Set(result)];
}
export function selectThrough(
    history: readonly string[],
    order: readonly string[],
    id: string,
): string[] {
    const index = order.indexOf(id);
    if (index < 0) throw new Error(`Unknown bookmark: ${id}`);
    return [...new Set([...history, ...order.slice(0, index + 1)])]
        .filter((x) => x !== id)
        .concat(id);
}
export function removeSelection(history: readonly string[], id: string): string[] {
    return history.filter((x) => x !== id);
}
export function scoreQuiz(
    questions: readonly QuizQuestion[],
    answers: Record<string, number>,
): {
    correct: number;
    total: number;
} {
    if (
        !questions.length ||
        questions.some(
            (q) =>
                !Number.isInteger(answers[q.id]) ||
                answers[q.id] < 0 ||
                answers[q.id] >= q.options.length,
        )
    ) {
        throw new Error("Answer every question before submitting.");
    }
    return {
        correct: questions.filter((q) => answers[q.id] === q.correctIndex).length,
        total: questions.length,
    };
}
/** For a non-bookmarkable subsection choose its nearest bookmarkable parent. */
export function bookmarkTarget(id: string, indexes: readonly DocumentIndex[]): string {
    const heading = indexes.flatMap((x) => x.headings).find((x) => x.id === id);
    return heading?.level === "Subsection" ? bookmarkTarget(heading.parent, indexes) : id;
}
export function nameOf(
    id: string,
    nodes: readonly CanonicalNode[],
    indexes: readonly DocumentIndex[],
): string {
    return (
        nodes.find((n) => n.id === id)?.title ??
        indexes.flatMap((x) => [...x.headings, ...x.examples]).find((n) => n.id === id)?.title ??
        id
    );
}
