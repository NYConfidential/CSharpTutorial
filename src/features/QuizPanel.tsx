import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import {
    Alert,
    Box,
    Button,
    FormControlLabel,
    Paper,
    Radio,
    RadioGroup,
    Stack,
    Typography,
} from "@mui/material";
import { useState } from "react";

import { scoreQuiz } from "../core/engine";
import type { TutorialDocument } from "../core/model";
import { actions, useAppDispatch } from "../store";
export function QuizPanel({
    doc,
    expanded,
    onToggle,
}: {
    doc: TutorialDocument;
    expanded: boolean;
    onToggle: () => void;
}) {
    const componentPath = useComponentPath("QuizPanel");
    const dispatch = useAppDispatch();
    const [revealed, setRevealed] = useState<string[]>([]);
    const [started, setStarted] = useState(false);
    const [answers, setAnswers] = useState<Record<string, number>>({});

    const [result, setResult] = useState<{
        correct: number;
        total: number;
    } | null>(null);

    const [error, setError] = useState("");
    function submit() {
        try {
            const score = scoreQuiz(doc.interview.quiz, answers);
            dispatch(
                actions.recordQuiz({
                    id:
                        globalThis.crypto?.randomUUID?.() ??
                        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                    unitId: doc.id,
                    documentVersion: doc.version,
                    completedAt: new Date().toISOString(),
                    answers: { ...answers },
                    ...score,
                }),
            );
            setResult(score);
            setError("");
        } catch (e) {
            setError(String(e));
        }
    }
    return (
        <Paper variant="outlined" sx={{ p: 2, mt: 2 }} id="quiz-panel" className="scroll-target">
            <Stack direction="row" alignItems="center">
                <Typography variant="h6" sx={{ flex: 1 }}>
                    Interview practice
                </Typography>
                <Button variant="outlined" aria-expanded={expanded} onClick={onToggle}>
                    {expanded ? "Collapse Quiz" : "Expand Quiz"}
                </Button>
            </Stack>
            {expanded && (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="h6">Common Interview Traps</Typography>
                    <Box component="ul">
                        {doc.interview.traps.map((trap, i) => (
                            <li key={i}>{trap}</li>
                        ))}
                    </Box>
                    <Typography variant="h6">Interview Takeaway</Typography>
                    <Typography sx={{ mb: 2, whiteSpace: "pre-wrap" }}>
                        {doc.interview.takeaway}
                    </Typography>
                    <Typography variant="h6">Technical Interview Questions</Typography>
                    {doc.interview.questions.map((q) => {
                        const open = revealed.includes(q.id);

                        const toggle = () =>
                            setRevealed((prev) =>
                                open ? prev.filter((id) => id !== q.id) : [...prev, q.id],
                            );

                        return (
        <ComponentScope name="QuizPanel">
                            <Paper data-testid={`QuizPanel.${doc.id}`} data-component-path={componentPath} key={q.id} variant="outlined" sx={{ p: 2, my: 1 }}>
                                <Stack direction="row" gap={1} alignItems="start">
                                    <Typography sx={{ flex: 1, color: "#005FB8", fontWeight: 600 }}>
                                        {q.id.split(".").at(-1)} — {q.question}
                                    </Typography>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        onClick={toggle}
                                        aria-expanded={open}
                                    >
                                        {open ? "Collapse" : "Reveal answer"}
                                    </Button>
                                </Stack>
                                {open && (
                                    <>
                                        <Typography sx={{ my: 1, whiteSpace: "pre-wrap" }}>
                                            {q.answer}
                                        </Typography>
                                        <Button fullWidth size="small" onClick={toggle}>
                                            Collapse answer
                                        </Button>
                                    </>
                                )}
                            </Paper>
                        );
                    })}
                    {doc.interview.quiz.length > 0 && (
                        <>
                            {!started ? (
                                <Button
                                    variant="contained"
                                    sx={{ my: 2 }}
                                    onClick={() => {
                                        setStarted(true);
                                        setResult(null);
                                        setAnswers({});
                                        setError("");
                                    }}
                                >
                                    Start scored interview
                                </Button>
                            ) : (
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="h6">Scored assessment</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Select one answer for each question. No score is recorded
                                        before submission.
                                    </Typography>
                                    {doc.interview.quiz.map((q) => (
                                        <Box key={q.id} sx={{ my: 2 }}>
                                            <Typography fontWeight={600}>{q.question}</Typography>
                                            <RadioGroup
                                                value={answers[q.id] ?? ""}
                                                onChange={(_, value) =>
                                                    setAnswers((prev) => ({
                                                        ...prev,
                                                        [q.id]: Number(value),
                                                    }))
                                                }
                                            >
                                                {q.options.map((option, i) => (
                                                    <FormControlLabel
                                                        disabled={result !== null}
                                                        key={i}
                                                        value={i}
                                                        control={<Radio />}
                                                        label={option}
                                                    />
                                                ))}
                                            </RadioGroup>
                                            {result && (
                                                <Alert
                                                    severity={
                                                        answers[q.id] === q.correctIndex
                                                            ? "success"
                                                            : "warning"
                                                    }
                                                >
                                                    {q.rationale}
                                                </Alert>
                                            )}
                                        </Box>
                                    ))}
                                    {error && <Alert severity="error">{error}</Alert>}
                                    {result ? (
                                        <Stack
                                            direction="row"
                                            flexWrap="wrap"
                                            alignItems="center"
                                            gap={2}
                                        >
                                            <Alert severity="info">
                                                Score: {result.correct} / {result.total}
                                            </Alert>
                                            <Button
                                                onClick={() => {
                                                    setStarted(false);
                                                    setAnswers({});
                                                    setResult(null);
                                                }}
                                            >
                                                Close assessment
                                            </Button>
                                        </Stack>
                                    ) : (
                                        <Stack direction="row" gap={1}>
                                            <Button
                                                variant="contained"
                                                disabled={doc.interview.quiz.some(
                                                    (q) => answers[q.id] === undefined,
                                                )}
                                                onClick={submit}
                                            >
                                                Submit assessment
                                            </Button>
                                            <Button
                                                onClick={() => {
                                                    setStarted(false);
                                                    setAnswers({});
                                                    setError("");
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                        </Stack>
                                    )}
                                </Box>
                            )}
                        </>
                    )}
                    <Button fullWidth variant="outlined" onClick={onToggle} sx={{ mt: 2 }}>
                        Collapse Interview Questions
                    </Button>
                </Box>
            )}
        </Paper>
        </ComponentScope>
    );
}
