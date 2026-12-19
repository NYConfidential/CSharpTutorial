import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { useCourse } from "../app/courseContext";
import { hierarchy } from "../core/baseline/CSharp_Tutorial_Master";
import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { adjacency, currentBookmark, moduleOf, nameOf } from "../core/engine";
import type { DisplayLevel } from "../core/model";
import { selectProgress, useAppSelector } from "../store";
import { BookmarkControl } from "./BookmarkControl";
export function Arrow({
    direction = "right",
    onClick,
    label,
    small = false,
}: {
    direction?: "left" | "right";
    onClick: () => void;
    label: string;
    small?: boolean;
}) {
    const componentPath = useComponentPath("Arrow");
    return (
        <Button data-testid={`Arrow.${label}`} data-component-path={componentPath}
            aria-label={label}
            title={label}
            onClick={onClick}
            sx={{
                minWidth: small ? 32 : 48,
                width: small ? 32 : 48,
                height: small ? 32 : 44,
                p: 0,
                flexShrink: 0,
                color: "#16803C",
            }}
        >
            <svg
                viewBox="0 0 48 48"
                width={small ? 28 : 34}
                height={small ? 28 : 34}
                aria-hidden="true"
            >
                <path
                    d={
                        direction === "left"
                            ? "M40 24H8M21 11L8 24L21 37"
                            : "M8 24H40M27 11L40 24L27 37"
                    }
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />
            </svg>
        </Button>
    );
}
export function Breadcrumbs({ displayed }: { displayed: string }) {
    const componentPath = useComponentPath("Breadcrumbs");
    const { nodes, indexes, mark, navigateTo } = useCourse();
    const history = useAppSelector((s) => s.learning.progress.histories[moduleOf(displayed)] ?? []);

    const crumbs: {
        id: string;
        title: string;
        level: DisplayLevel;
    }[] = nodes
        .filter((n) => displayed === n.id || displayed.startsWith(n.id + "."))
        .map((n) => ({ id: n.id, title: n.title, level: n.kind }));

    const local = indexes.flatMap((d) => d.headings);
    const examples = indexes.flatMap((d) => d.examples);
    const target = examples.find((e) => e.id === displayed);

    const extra = local.filter(
        (h) =>
            h.id === displayed ||
            displayed.startsWith(h.id + ".") ||
            h.id === target?.parent ||
            target?.parent.startsWith(h.id + "."),
    );

    for (const h of extra)
        if (!crumbs.some((c) => c.id === h.id))
            crumbs.push({ id: h.id, title: h.title, level: h.level });
    if (target) crumbs.push({ ...target, level: "Example" });
    return (
        <ComponentScope name="Breadcrumbs">
        <Box data-testid={`Breadcrumbs.${displayed}`} data-component-path={componentPath}
            aria-label="Current reading ancestry"
            sx={{ display: "flex", flexDirection: "column", gap: "6px", my: 2 }}
        >
            {crumbs.map((c, i) => (
                <Stack
                    key={c.id}
                    direction="row"
                    alignItems="center"
                    gap={0.5}
                    minHeight={30}
                    sx={{ pl: `${i * 8}px` }}
                >
                    <Typography
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            fontSize: 14,
                            color: hierarchy[c.level].color,
                            fontWeight: 600,
                            overflowWrap: "anywhere",
                        }}
                    >
                        {c.id} — {c.title}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            width: { xs: 58, sm: 80 },
                            textAlign: "right",
                            color: hierarchy[c.level].color,
                            flexShrink: 0,
                        }}
                    >
                        {c.level}
                    </Typography>
                    {hierarchy[c.level].bookmarkable ? (
                        <BookmarkControl
                            id={c.id}
                            checked={history.includes(c.id)}
                            onChange={(v) => mark(c.id, v)}
                        />
                    ) : (
                        <Box width={26} />
                    )}
                    <Box sx={{ width: { xs: 6, sm: 24 }, flexShrink: 0 }} />
                    <Arrow small label={`Navigate to ${c.id}`} onClick={() => navigateTo(c.id)} />
                </Stack>
            ))}
        </Box>
        </ComponentScope>
    );
}
export function Navigation({
    displayed,
    onQuiz,
    hasQuiz,
}: {
    displayed: string;
    onQuiz: () => void;
    hasQuiz: boolean;
}) {
    const componentPath = useComponentPath("Navigation");
    const { nodes, indexes, navigateTo } = useCourse();
    const nav = useNavigate();
    const progress = useAppSelector(selectProgress);
    const bookmark = currentBookmark(progress);
    const adjacent = adjacency(nodes, displayed);
    const cardTitle = (id: string) => nameOf(id, nodes, indexes);

    const panel = (items: string[], previous: boolean) => (
        <Box data-testid={previous ? "Navigation.previousSections" : "Navigation.forwardSections"} data-component-path={`${componentPath}.${previous ? "PreviousSections" : "ForwardSections"}`} sx={{ minWidth: 0 }}>
            <Typography fontWeight={700}>
                {previous ? "Previous sections" : "Forward sections"}
            </Typography>
            <Box className="current-reading">
                <Typography sx={{ fontWeight: 600 }}>{cardTitle(displayed)}</Typography>
                <Typography variant="caption">{displayed}</Typography>
            </Box>
            {items.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No adjacent reading unit in this module.
                </Typography>
            ) : (
                items.map((id) => {
                    const n = nodes.find((x) => x.id === id);
                    return (
                        <Stack
                            direction="row"
                            key={id}
                            alignItems="center"
                            gap={1}
                            sx={{ borderBottom: "1px solid #e2e7ee", py: 0.75 }}
                        >
                            {previous && (
                                <Arrow
                                    direction="left"
                                    label={`Previous: ${id}`}
                                    onClick={() => navigateTo(id)}
                                />
                            )}
                            <Box flex={1} minWidth={0}>
                                <Typography
                                    fontWeight={600}
                                    color={n ? hierarchy[n.kind].color : undefined}
                                >
                                    {cardTitle(id)}
                                </Typography>
                                <Typography variant="caption" display="block">
                                    {id}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {n?.kind === "Topic"
                                        ? nodes
                                              .filter((c) => c.parent === id)
                                              .map((c) => c.title)
                                              .join("; ")
                                        : `${n?.kind ?? "Unit"} introduction`}
                                </Typography>
                            </Box>
                            {!previous && (
                                <Arrow label={`Forward: ${id}`} onClick={() => navigateTo(id)} />
                            )}
                        </Stack>
                    );
                })
            )}
        </Box>
    );

    return (
        <ComponentScope name="Navigation">
        <Box data-testid={"Navigation"} data-component-path={componentPath} sx={{ mt: 3 }}>
            <Box
                sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}
            >
                {panel(adjacent.previous, true)}
                {panel(adjacent.forward, false)}
            </Box>
            <Paper
                variant="outlined"
                sx={{ border: "3px solid #b0b7c3", borderRadius: 3, p: 1.5, mt: 2 }}
            >
                <Box className="nav-grid">
                    <Button data-testid={`Navigation.contents`} data-component-path={`${componentPath}.contents`}
                        variant="outlined"
                        onClick={() => nav(`/contents/${moduleOf(displayed)}`)}
                    >
                        Contents
                    </Button>
                    <Box className="current-reading">
                        <Typography variant="caption">{displayed}</Typography>
                        <Typography sx={{ fontWeight: 600, fontSize: 13 }}>
                            {cardTitle(displayed)}
                        </Typography>
                    </Box>
                    <Button data-testid={`Navigation.resume`} data-component-path={`${componentPath}.resume`} variant="outlined" onClick={() => navigateTo(bookmark, false)}>
                        Resume
                    </Button>
                    <Button data-testid={`Navigation.back`} data-component-path={`${componentPath}.back`}
                        variant="outlined"
                        disabled={!adjacent.previous.length}
                        onClick={() => navigateTo(adjacent.previous[0])}
                    >
                        ← Back
                    </Button>
                    <Button data-testid={`Navigation.quiz`} data-component-path={`${componentPath}.quiz`} variant="outlined" disabled={!hasQuiz} onClick={onQuiz}>
                        Quiz
                    </Button>
                    <Button data-testid={`Navigation.next`} data-component-path={`${componentPath}.next`}
                        variant="contained"
                        disabled={!adjacent.forward.length}
                        onClick={() => navigateTo(adjacent.forward[0])}
                    >
                        Next →
                    </Button>
                </Box>
            </Paper>
            <Typography sx={{ mt: 2, color: "#16803C", fontWeight: 600 }}>
                Reading bookmark: {bookmark} — {cardTitle(bookmark)}
            </Typography>
        </Box>
        </ComponentScope>
    );
}
