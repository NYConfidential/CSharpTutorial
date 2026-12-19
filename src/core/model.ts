/** Runtime-independent domain contracts. JSON documents are the portable data format. */
export type CanonicalKind = "Module" | "Lesson" | "Topic" | "Subtopic";
export type HeadingLevel = "Subtopic" | "Section" | "Subsection";
export type DisplayLevel = CanonicalKind | "Section" | "Subsection" | "Example";
export interface CanonicalNode {
    kind: CanonicalKind;
    id: string;
    parent: string | null;
    title: string;
}
export interface Heading {
    kind: "heading";
    id: string;
    title: string;
    parent: string;
    level: HeadingLevel;
    text: string;
}
export interface Example {
    kind: "example";
    id: string;
    title: string;
    parent: string;
    code: string;
    language: "csharp" | "cil" | "text";
    output: string;
    /** Expected output is documented beside the producing statements. */
    outputInline?: boolean;
    explanation: string;
    isFragment: boolean;
}
export type Block =
    | Heading
    | Example
    | {
          kind: "text" | "diagram";
          text: string;
      }
    | {
          kind: "table";
          columns: string[];
          rows: string[][];
      };
export interface AdvancedReference {
    id: string;
    title: string;
    overview: string;
    details: string;
    examples: Example[];
}
export interface InterviewQuestion {
    id: string;
    question: string;
    answer: string;
}
export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    rationale: string;
}
export interface TutorialDocument {
    schemaVersion: 1;
    id: string;
    version: number;
    title: string;
    status: "draft" | "reviewed";
    provenance: string;
    introduction: string;
    blocks: Block[];
    references: AdvancedReference[];
    interview: {
        traps: string[];
        takeaway: string;
        questions: InterviewQuestion[];
        quiz: QuizQuestion[];
    };
}
export interface LocalHeading {
    id: string;
    parent: string;
    title: string;
    level: HeadingLevel;
}
export interface DocumentIndex {
    id: string;
    path: string;
    bookmarkIds: string[];
    headings: LocalHeading[];
    examples: {
        id: string;
        title: string;
        parent: string;
    }[];
}
export interface Manifest {
    schemaVersion: 1;
    contentVersion: string;
    documents: DocumentIndex[];
}
export interface ExplanationDocument {
    schemaVersion: 1;
    kind: "explanation";
    exampleId: string;
    body: string;
    provenance: string;
}
export interface QuizAttempt {
    id: string;
    unitId: string;
    documentVersion: number;
    completedAt: string;
    answers: Record<string, number>;
    correct: number;
    total: number;
}
export interface Progress {
    activeModule: string;
    histories: Record<string, string[]>;
    attempts: QuizAttempt[];
}
export interface Snapshot {
    schemaVersion: 1;
    progress: Progress;
    documents: Record<string, TutorialDocument>;
    explanations: Record<string, ExplanationDocument>;
}
