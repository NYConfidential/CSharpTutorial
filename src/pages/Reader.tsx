import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Divider,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useLocation,useNavigate, useParams } from "react-router-dom";

import { useCourse } from "../app/courseContext";
import { Breadcrumbs, Navigation } from "../components/Navigation";
import { BookmarkHeading, ReferenceCard, RenderBlock } from "../components/ReadingParts";
import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { moduleOf,nameOf, owningUnit } from "../core/engine";
import type { TutorialDocument } from "../core/model";
import { QuizPanel } from "../features/QuizPanel";
import { useDocumentQuery } from "../services/dataApi";
import { useAppSelector } from "../store";

export function ReaderPage() {
    const componentPath = useComponentPath("ReaderPage");
    const { id = "M4" } = useParams();
    const location = useLocation();
    const nav = useNavigate();
    const { nodes, indexes, bundled } = useCourse();
    const unit = owningUnit(nodes, id);
    const imported = useAppSelector((s) => (unit ? s.learning.documents[unit] : undefined));
    const entry = bundled.find((d) => d.id === unit);
    const query = useDocumentQuery(entry?.path ?? "", { skip: !entry || Boolean(imported) });
    const doc = imported ?? query.currentData;

    const valid =
        nodes.some((n) => n.id === id) ||
        indexes.some(
            (d) => d.headings.some((h) => h.id === id) || d.examples.some((e) => e.id === id),
        );

    if (!unit || !valid)
        return (
            <Alert severity="warning">
                Unknown tutorial location: {id}.{" "}
                <Button data-testid={`ReaderPage.openContents`} data-component-path={`${componentPath}.openContents`} onClick={() => nav("/contents")}>Open contents</Button>
            </Alert>
        );
    return (
        <ComponentScope name="ReaderPage">
        <div data-testid="ReaderPage" data-component-path={componentPath} style={{ display: "contents" }}>
        <ReaderContent
            key={`${id}:${location.key}`}
            id={id}
            unit={unit}
            doc={doc}
            loading={query.isFetching && !doc}
            loadError={query.isError && !doc}
            retry={query.refetch}
        />
        </div>
        </ComponentScope>
    );
}
function ReaderContent({
    id,
    unit,
    doc,
    loading,
    loadError,
    retry,
}: {
    id: string;
    unit: string;
    doc: TutorialDocument | undefined;
    loading: boolean;
    loadError: boolean;
    retry: () => unknown;
}) {
    const componentPath = useComponentPath("ReaderContent");
    const { nodes, indexes, mark, navigateTo } = useCourse();
    const nav = useNavigate();
    const [quiz, setQuiz] = useState(false);
    const [notice, setNotice] = useState("");
    const [request, setRequest] = useState(false);
    const current = nodes.find((n) => n.id === unit)!;
    const children = nodes.filter((n) => n.parent === unit);
    const prompt = `Generate the tutorial reading unit ${unit} — ${current.title}. Read the entire authoritative master configuration first. Preserve all A037 policies and canonical IDs. Include the complete applicable topic (all canonical subtopics), stable headings, code examples, expected output, advanced references, interview questions and quiz. Return one JSON TutorialDocument matching the application schema at src/core/model.ts and src/core/schemas.ts; use schemaVersion 1, id ${unit}, version 1, exact title ${JSON.stringify(current.title)}, status draft, provenance, introduction, blocks, references and interview. No fabricated canonical titles.\nCanonical immediate children:\n${children.map((n) => `${n.id} — ${n.title}`).join("\n")}`;

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            // Scroll to the top when opening a reading unit.
            if (id === unit) {
                window.scrollTo({
                    top: 0,
                    behavior: "instant",
                });
                return;
            }

            // Scroll to a specific section or example.
            const target = document.getElementById(`node-${id}`);

            if (target) {
                target.scrollIntoView({
                    behavior: "auto",
                    block: "start",
                });
            } else {
                window.scrollTo({
                    top: 0,
                    behavior: "instant",
                });
            }
        });

        return () => cancelAnimationFrame(frame);
    }, [id, unit, doc]);

    async function copyRequest() {
        try {
            await navigator.clipboard.writeText(prompt);
            setNotice("Request copied.");
        } catch {
            setRequest(true);
            setNotice("Clipboard unavailable; select the request text.");
        }
    }
    return (
        <ComponentScope name="ReaderContent">
        <Paper data-testid={`ReaderContent.${unit}`} data-component-path={componentPath} variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
            <Box className="triple-separator">
                <div />
                <div />
                <div />
            </Box>
            <Stack direction="row" gap={2} alignItems="center">
                <Box flex={1}>
                    <Typography component="h1" variant="h5" fontWeight={700}>
                        C# &amp; .NET — Technical Interview Preparation
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Senior · Lead · Principal · C# 14 / .NET 10
                    </Typography>
                </Box>
                <Button data-testid={`ReaderContent.contents`} data-component-path={`${componentPath}.contents`} variant="outlined" onClick={() => nav(`/contents/${moduleOf(unit)}`)}>
                    Contents
                </Button>
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Breadcrumbs displayed={id} />
            <Divider />
            <BookmarkHeading id={unit} title={current.title} level={current.kind} />
            {loading && (
                <Box sx={{ py: 4, textAlign: "center" }}>
                    <CircularProgress />
                    <Typography>Loading saved content…</Typography>
                </Box>
            )}
            {loadError && (
                <Alert
                    severity="error"
                    action={<Button data-testid={`ReaderContent.retry`} data-component-path={`${componentPath}.retry`} onClick={() => void retry()}>Retry</Button>}
                >
                    Could not load or validate the bundled JSON document.
                </Alert>
            )}
            {!loading && !loadError && !doc && (
                <Box>
                    <Alert severity="info" sx={{ my: 2 }}>
                        The canonical outline is available. Teaching content for this reading unit
                        has not yet been imported. This is not a completed tutorial.
                    </Alert>
                    {current.kind === "Module" && unit === "M15" && (
                        <Alert severity="warning">
                            ASP.NET Core is deferred in the original configuration unless explicitly
                            requested.
                        </Alert>
                    )}
                    <Typography variant="h6">
                        Canonical{" "}
                        {current.kind === "Module"
                            ? "lessons"
                            : current.kind === "Lesson"
                              ? "topics"
                              : "subtopics"}
                    </Typography>
                    {children.map((n) => (
                        <Stack
                            key={n.id}
                            direction="row"
                            alignItems="center"
                            gap={1}
                            sx={{ my: 1 }}
                        >
                            <Typography flex={1}>
                                {n.id} — {n.title}
                            </Typography>
                            <Button data-testid={`ReaderContent.openChild.${n.id}`} data-component-path={`${componentPath}.openChild`} size="small" onClick={() => navigateTo(n.id)}>
                                Open →
                            </Button>
                        </Stack>
                    ))}
                    <Stack direction="row" flexWrap="wrap" gap={1} sx={{ my: 2 }}>
                        <Button data-testid={`ReaderContent.toggleRequest`} data-component-path={`${componentPath}.toggleRequest`} variant="outlined" onClick={() => setRequest((v) => !v)}>
                            {request ? "Hide" : "Show"} content-generation request
                        </Button>
                        <Button data-testid={`ReaderContent.copyRequest`} data-component-path={`${componentPath}.copyRequest`} onClick={copyRequest}>Copy request</Button>
                    </Stack>
                    {request && <pre className="request-text">{prompt}</pre>}
                    {notice && <Typography role="status">{notice}</Typography>}
                </Box>
            )}
            {doc && (
                <Box>
                    <Alert severity={doc.status === "draft" ? "warning" : "info"} sx={{ my: 2 }}>
                        {doc.status === "draft"
                            ? "Draft / reconstructed content. "
                            : "Imported as reviewed; technical verification is not performed by this app. "}
                        {doc.provenance}
                    </Alert>
                    <Typography sx={{ whiteSpace: "pre-wrap", my: 2 }}>
                        {doc.introduction}
                    </Typography>
                    {doc.blocks.map((block, i) => (
                        <RenderBlock
                            key={"id" in block ? block.id : `block-${i}`}
                            block={block}
                            doc={doc}
                        />
                    ))}
                    {doc.references.length > 0 && (
                        <Typography variant="h6" sx={{ mt: 3 }}>
                            Advanced References
                        </Typography>
                    )}
                    {doc.references.map((r) => (
                        <ReferenceCard key={r.id} reference={r} doc={doc} requestedId={id} />
                    ))}
                    <QuizPanel doc={doc} expanded={quiz} onToggle={() => setQuiz((v) => !v)} />
                </Box>
            )}
            {!doc && id !== unit && (
                <Button data-testid={`ReaderContent.bookmark`} data-component-path={`${componentPath}.bookmark`} sx={{ mt: 2 }} onClick={() => mark(id, true)}>
                    Bookmark {nameOf(id, nodes, indexes)}
                </Button>
            )}
            <Navigation
                displayed={id}
                hasQuiz={Boolean(doc)}
                onQuiz={() => {
                    setQuiz(true);
                    requestAnimationFrame(() =>
                        document.getElementById("quiz-panel")?.scrollIntoView({ block: "start" }),
                    );
                }}
            />
            <Box
                sx={{
                    mt: 2,
                    p: 2,
                    border: `3px solid ${doc?.status === "reviewed" ? "#16803C" : "#9a6700"}`,
                    borderRadius: 2,
                }}
            >
                <Typography
                    fontWeight={700}
                    color={doc?.status === "reviewed" ? "#16803C" : "#8a6000"}
                >
                    {doc?.status === "reviewed"
                        ? `END OF ${current.kind.toUpperCase()}`
                        : doc
                          ? "END OF AVAILABLE DRAFT — NOT A COMPLETION CLAIM"
                          : "OUTLINE ONLY — CONTENT NOT AVAILABLE"}{" "}
                    — {unit} — {current.title}
                </Typography>
            </Box>
        </Paper>
        </ComponentScope>
    );
}
