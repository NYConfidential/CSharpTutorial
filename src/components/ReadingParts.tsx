import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { type ReactNode, useState } from "react";

import { useCourse } from "../app/courseContext";
import { dimensions, hierarchy } from "../core/baseline/CSharp_Tutorial_Master";
import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { moduleOf, nameOf } from "../core/engine";
import type { AdvancedReference, Block, DisplayLevel, Example, TutorialDocument } from "../core/model";
import { useAppSelector } from "../store";
import { BookmarkControl } from "./BookmarkControl";

export function BookmarkHeading({
    id,
    title,
    level,
    compact = false,
    extra,
}: {
    id: string;
    title: string;
    level: DisplayLevel;
    compact?: boolean;
    extra?: ReactNode;
}) {
    const componentPath = useComponentPath("BookmarkHeading");
    const { mark } = useCourse();

    const checked = useAppSelector((s) => s.learning.progress.histories[moduleOf(id)]?.includes(id) ?? false);

    return (
        <ComponentScope name="BookmarkHeading">
            <Stack
                data-testid={`BookmarkHeading.${id}`}
                data-component-path={componentPath}
                direction="row"
                alignItems="center"
                gap={1}
                flexWrap="wrap"
                id={`node-${id}`}
                className="scroll-target"
                sx={{ my: compact ? 0 : 1.5, minHeight: 30 }}
            >
                <Box sx={{ flex: 1, minWidth: 160 }}>
                    <Typography
                        component={compact ? "span" : "h3"}
                        sx={{
                            fontSize: compact ? 14 : 18,
                            fontWeight: 700,
                            color: hierarchy[level].color,
                        }}
                    >
                        {title}
                    </Typography>
                    <Typography variant="caption" display="block" color="text.secondary">
                        {id}
                    </Typography>
                </Box>
                {extra}
                <Typography variant="caption" sx={{ color: hierarchy[level].color }}>
                    {level}
                </Typography>
                {hierarchy[level].bookmarkable ? (
                    <BookmarkControl id={id} checked={checked} onChange={(v) => mark(id, v)} />
                ) : null}
            </Stack>
        </ComponentScope>
    );
}

const keywordPattern =
    /("(?:\\.|[^"\\])*"|\/\/[^\n]*|\b(?:using|public|private|protected|static|sealed|readonly|struct|class|interface|void|int|long|decimal|string|bool|object|new|default|ref|out|in|return|if|else|throw|try|catch|override|where|get|set|true|false|null|var)\b)/g;

function CodeText({ code, language }: { code: string; language: string }) {
    if (language !== "csharp") return <>{code}</>;
    return (
        <>
            {code.split(keywordPattern).map((part, i) => (
                <span
                    key={i}
                    style={{
                        color: part.startsWith("//")
                            ? "#008000"
                            : part.startsWith('"')
                              ? "#A31515"
                              : i % 2 === 1
                                ? "#0000FF"
                                : undefined,
                    }}
                >
                    {part}
                </span>
            ))}
        </>
    );
}
export function CodePanel({ example }: { example: Example }) {
    const componentPath = useComponentPath("CodePanel");
    return (
        <ComponentScope name="CodePanel">
            <Box data-testid={`CodePanel.${example.id}`} data-component-path={componentPath} className="code-panel">
                <Typography variant="caption" sx={{ display: "block", color: "text.secondary", mb: 0.6 }}>
                    {example.language.toUpperCase()} · {example.isFragment ? "Contextual fragment" : "Standalone example"}
                </Typography>
                <pre>
                    <code>
                        <CodeText code={example.code} language={example.language} />
                    </code>
                </pre>
                <Typography variant="caption" sx={{ mt: 1, display: "block", fontWeight: 600 }}>
                    Expected output / result (not execution-tested)
                </Typography>
                <pre className="output">
                    <code>{example.output}</code>
                </pre>
            </Box>
        </ComponentScope>
    );
}
export function ExampleCard({ example, doc }: { example: Example; doc: TutorialDocument }) {
    const componentPath = useComponentPath("ExampleCard");
    const [open, setOpen] = useState(false);
    const [notice, setNotice] = useState("");
    const { mark, nodes, indexes } = useCourse();
    const cached = useAppSelector((s) => s.learning.explanations[example.id]);

    const history = useAppSelector((s) => s.learning.progress.histories[moduleOf(example.id)] ?? []);

    const baseId = example.id.replace(/\.[A-Z0-9]+$/, (suffix) =>
        /^[.][A-Z]/.test(suffix) && !/^\.E/.test(suffix) ? "" : suffix,
    );

    const base = doc.blocks.find((b): b is Example => b.kind === "example" && b.id === baseId && b.id !== example.id);

    const supporting = base ? `\n\nSupporting example ${base.id}:\n${base.code}` : "";
    const prompt = `Explain ${example.id} — ${example.title} in maximum technical detail. Read the entire authoritative master configuration first; follow A037. Reproduce the original code, supporting definitions, line-by-line execution, compiler and runtime behavior, memory implications, alternatives and edge cases. Return a JSON explanation document with schemaVersion: 1, kind: "explanation", exampleId: "${example.id}", body: string, provenance: string. Preserve the current bookmark.\n\nContext: ${doc.id} — ${nameOf(doc.id, nodes, indexes)}\n\n${example.code}${supporting}\n\nRegistered selection history: [${history.join(", ")}].`;
    async function copyPrompt() {
        try {
            await navigator.clipboard.writeText(prompt);
            setNotice("Request copied. Paste it into the tutorial chat.");
        } catch {
            setNotice("Clipboard not available. Select and copy the request below.");
        }
    }
    return (
        <ComponentScope name="ExampleCard">
            <Box data-testid={`ExampleCard.${example.id}`} data-component-path={componentPath} sx={{ mb: 2.5 }}>
                <BookmarkHeading
                    id={example.id}
                    title={`${example.id.split(".E").at(-1)?.replace(/^/, "E")} — ${example.title}`}
                    level="Example"
                    extra={
                        <Button
                            data-testid={`ExampleCard.explain.${example.id}`}
                            data-component-path={`${componentPath}.explain`}
                            size="small"
                            variant="outlined"
                            onClick={() => {
                                mark(example.id, true);
                                setOpen(true);
                            }}
                        >
                            Explain
                        </Button>
                    }
                />
                <CodePanel example={example} />
                <Dialog
                    data-testid={`ExampleCard.dialog.${example.id}`}
                    data-component-path={`${componentPath}.Dialog`}
                    open={open}
                    onClose={() => setOpen(false)}
                    maxWidth="md"
                    fullWidth
                    scroll="paper"
                >
                    <DialogTitle>
                        {example.title}
                        <Typography variant="caption" display="block">
                            {example.id}
                        </Typography>
                    </DialogTitle>
                    <DialogContent dividers>
                        <CodePanel example={example} />
                        <Typography variant="h6" sx={{ mt: 2 }}>
                            {cached ? "Imported explanation" : "Stored explanation (starter)"}
                        </Typography>
                        <Typography sx={{ whiteSpace: "pre-wrap" }}>
                            {cached?.body ?? example.explanation ?? "No detailed explanation saved."}
                        </Typography>
                        {cached && <Typography variant="caption">{cached.provenance}</Typography>}
                        <Typography sx={{ mt: 2 }} color="text.secondary">
                            AI generation is not connected. For a deeper explanation, copy this request into ChatGPT and import
                            the returned JSON document.
                        </Typography>
                        <pre className="request-text">{prompt}</pre>
                        {notice && (
                            <Typography role="status" color="primary">
                                {notice}
                            </Typography>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button
                            data-testid={`ExampleCard.copyRequest.${example.id}`}
                            data-component-path={`${componentPath}.copyRequest`}
                            onClick={copyPrompt}
                        >
                            Copy AI request
                        </Button>
                        <Button
                            data-testid={`ExampleCard.resume.${example.id}`}
                            data-component-path={`${componentPath}.resume`}
                            onClick={() => setOpen(false)}
                            variant="contained"
                        >
                            Resume tutorial
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </ComponentScope>
    );
}
export function RenderBlock({ block, doc }: { block: Block; doc: TutorialDocument }) {
    const componentPath = useComponentPath("RenderBlock");
    return (
        <ComponentScope name="RenderBlock">
            <Box data-testid={"id" in block ? `RenderBlock.${block.id}` : undefined} data-component-path={componentPath}>
                <BlockContent block={block} doc={doc} />
            </Box>
        </ComponentScope>
    );
}

function BlockContent({ block, doc }: { block: Block; doc: TutorialDocument }) {
    switch (block.kind) {
        case "heading":
            return (
                <Box>
                    <BookmarkHeading id={block.id} title={block.title} level={block.level} />
                    <Typography sx={{ whiteSpace: "pre-wrap", mb: 1 }}>{block.text}</Typography>
                </Box>
            );
        case "example":
            return <ExampleCard example={block} doc={doc} />;
        case "text":
            return <Typography sx={{ whiteSpace: "pre-wrap", my: 1 }}>{block.text}</Typography>;
        case "diagram":
            return (
                <Box component="pre" className="diagram">
                    {block.text}
                </Box>
            );
        case "table":
            return (
                <TableContainer component={Paper} variant="outlined" sx={{ my: 2 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                {block.columns.map((c, i) => (
                                    <TableCell key={i}>{c}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {block.rows.map((row, i) => (
                                <TableRow key={i}>
                                    {row.map((c, j) => (
                                        <TableCell key={j}>{c}</TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            );
    }
}
export function ReferenceCard({
    reference,
    doc,
    requestedId,
}: {
    reference: AdvancedReference;
    doc: TutorialDocument;
    requestedId: string;
}) {
    const componentPath = useComponentPath("ReferenceCard");
    const targeted = reference.examples.some((e) => e.id === requestedId);
    const [expanded, setExpanded] = useState(targeted);
    return (
        <ComponentScope name="ReferenceCard">
            <Paper
                data-testid={`ReferenceCard.${reference.id}`}
                data-component-path={componentPath}
                variant="outlined"
                sx={{
                    border: `${dimensions.referenceBorder}px solid #005FB8`,
                    borderRadius: 2,
                    p: 2,
                    my: 2,
                }}
                id={`node-${reference.id}`}
            >
                <Stack direction="row" gap={1} alignItems="start">
                    <Typography sx={{ flex: 1, color: "#005FB8", fontWeight: 700, textDecoration: "underline" }}>
                        {reference.id.split(".").at(-1)} — {reference.title}
                    </Typography>
                    <Button
                        data-testid={`ReferenceCard.toggleReference.${reference.id}`}
                        data-component-path={`${componentPath}.toggleReference`}
                        size="small"
                        variant="outlined"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                    >
                        {expanded ? "Collapse" : "Expand"}
                    </Button>
                </Stack>
                <Typography sx={{ whiteSpace: "pre-wrap", mt: 1 }}>{reference.overview}</Typography>
                {expanded && (
                    <Box sx={{ mt: 2 }}>
                        <Typography sx={{ whiteSpace: "pre-wrap", mb: 2 }}>{reference.details}</Typography>
                        {reference.examples.map((e) => (
                            <ExampleCard key={e.id} example={e} doc={doc} />
                        ))}
                        <Button
                            data-testid={`ReferenceCard.collapseReference.${reference.id}`}
                            data-component-path={`${componentPath}.collapseReference`}
                            fullWidth
                            variant="outlined"
                            onClick={() => setExpanded(false)}
                        >
                            Collapse reference
                        </Button>
                    </Box>
                )}
            </Paper>
        </ComponentScope>
    );
}
