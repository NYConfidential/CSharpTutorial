import { Box, Button, Divider, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useLayoutEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useCourse } from "../app/courseContext";
import { Arrow } from "../components/Navigation";
import { hierarchy } from "../core/baseline/CSharp_Tutorial_Master";
import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { currentBookmark, isWithin, nameOf } from "../core/engine";
import type { DisplayLevel } from "../core/model";
import { selectProgress, useAppSelector } from "../store";
interface TreeEntry {
    id: string;
    title: string;
    parent: string | null;
    level: DisplayLevel;
}
export function ContentsPage() {
    const componentPath = useComponentPath("ContentsPage");
    const { module = "M4" } = useParams();
    const { nodes, indexes } = useCourse();
    const nav = useNavigate();
    const progress = useAppSelector(selectProgress);
    const modules = nodes.filter((n) => n.kind === "Module");
    const current = modules.find((m) => m.id === module) ?? modules[0];

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [module]);

    const entries: TreeEntry[] = nodes.filter((n) => isWithin(n.id, current.id)).map((n) => ({ ...n, level: n.kind }));

    for (const h of indexes.flatMap((d) => d.headings))
        if (isWithin(h.id, current.id) && !entries.some((e) => e.id === h.id)) entries.push(h);
    return (
        <ComponentScope name="ContentsPage">
            <Box
                data-testid={"ContentsPage"}
                data-component-path={componentPath}
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "260px minmax(0,1fr)" },
                    gap: 2,
                }}
            >
                <TextField
                    select
                    fullWidth
                    size="small"
                    label="Module"
                    value={current.id}
                    onChange={(event) => nav(`/contents/${event.target.value}`)}
                    data-testid="ContentsPage.moduleSelector"
                    data-component-path={`${componentPath}.moduleSelector`}
                    sx={{ display: { xs: "block", md: "none" }, minWidth: 0 }}
                >
                    {modules.map((m) => (
                        <MenuItem key={m.id} value={m.id} sx={{ whiteSpace: "normal" }}>
                            {m.id} — {m.title}
                            {m.id === "M15" ? " (deferred)" : ""}
                        </MenuItem>
                    ))}
                </TextField>
                <Paper variant="outlined" sx={{ p: 2, alignSelf: "start", display: { xs: "none", md: "block" } }}>
                    <Typography variant="h6">All modules</Typography>
                    {modules.map((m) => (
                        <Button
                            data-testid={`ContentsPage.module.${m.id}`}
                            data-component-path={`${componentPath}.module`}
                            key={m.id}
                            fullWidth
                            onClick={() => nav(`/contents/${m.id}`)}
                            variant={m.id === current.id ? "contained" : "text"}
                            sx={{
                                justifyContent: "flex-start",
                                textAlign: "left",
                                my: 0.3,
                                whiteSpace: "normal",
                            }}
                        >
                            {m.id} — {m.title}
                            {m.id === "M15" ? " (deferred)" : ""}
                        </Button>
                    ))}
                </Paper>
                <ContentsTree key={current.id} root={current.id} entries={entries} />
                <Box sx={{ gridColumn: "1 / -1", color: "#16803C" }}>
                    Reading bookmark: {currentBookmark(progress)} — {nameOf(currentBookmark(progress), nodes, indexes)}
                </Box>
            </Box>
        </ComponentScope>
    );
}
function ContentsTree({ root, entries }: { root: string; entries: TreeEntry[] }) {
    const componentPath = useComponentPath("ContentsTree");
    const [collapsed, setCollapsed] = useState<string[]>([]);
    const { navigateTo, indexes, nodes } = useCourse();
    const progress = useAppSelector(selectProgress);
    const selected = progress.histories[root] ?? [];

    const toggle = (id: string) => setCollapsed((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    function render(entry: TreeEntry, depth: number) {
        const children = entries.filter((n) => n.parent === entry.id);
        const expanded = !collapsed.includes(entry.id);

        const desc =
            entry.level === "Topic"
                ? children
                      .filter((c) => c.level === "Subtopic")
                      .map((c) => c.title)
                      .join("; ")
                : entry.level === "Module"
                  ? `${children.length} lessons`
                  : entry.level === "Lesson"
                    ? `${children.length} topics`
                    : "";

        return (
            <Box key={entry.id}>
                <Stack
                    direction="row"
                    alignItems="center"
                    gap={0.75}
                    sx={{
                        pl: { xs: `${depth * 8}px`, sm: `${depth * 18}px` },
                        py: 0.7,
                        borderBottom: "1px solid #e6ebf1",
                    }}
                >
                    <Button
                        data-testid={`ContentsTree.entry.${entry.id}`}
                        data-component-path={`${componentPath}.entry`}
                        variant="text"
                        onClick={() => (children.length ? toggle(entry.id) : navigateTo(entry.id))}
                        aria-expanded={children.length ? expanded : undefined}
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            textAlign: "left",
                            justifyContent: "flex-start",
                            textTransform: "none",
                            p: 0.5,
                            color: hierarchy[entry.level].color,
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontWeight: entry.level === "Module" ? 800 : entry.level === "Lesson" ? 700 : 600,
                                    fontSize: 16,
                                }}
                            >
                                {children.length ? (expanded ? "▾ " : "▸ ") : ""}
                                {entry.title}
                            </Typography>
                            <Typography variant="caption" display="block">
                                {entry.id}
                            </Typography>
                            {desc && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {desc}
                                </Typography>
                            )}
                        </Box>
                    </Button>
                    <Typography
                        variant="caption"
                        sx={{
                            textAlign: "right",
                            width: { xs: 52, sm: 104 },
                            flexShrink: 0,
                            color: hierarchy[entry.level].color,
                        }}
                    >
                        {entry.level}
                    </Typography>
                    <Box sx={{ width: { xs: 2, sm: 32 }, flexShrink: 0 }} />
                    <Arrow label={`Navigate to ${entry.id}`} onClick={() => navigateTo(entry.id)} />
                </Stack>
                {expanded && children.map((n) => render(n, depth + 1))}
            </Box>
        );
    }
    const rootEntry = entries.find((n) => n.id === root)!;
    const total = nodes.filter((n) => isWithin(n.id, root) && n.kind === "Subtopic").length;

    const reached = nodes.filter((n) => isWithin(n.id, root) && n.kind === "Subtopic" && selected.includes(n.id)).length;

    return (
        <ComponentScope name="ContentsTree">
            <Paper
                data-testid={`ContentsTree.${root}`}
                data-component-path={componentPath}
                variant="outlined"
                sx={{ p: { xs: 1.5, sm: 2 } }}
            >
                <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
                    <Typography variant="h6" sx={{ flex: 1 }}>
                        Contents
                    </Typography>
                    <Button
                        data-testid={`ContentsTree.expandAll`}
                        data-component-path={`${componentPath}.expandAll`}
                        onClick={() => setCollapsed([])}
                    >
                        Expand all
                    </Button>
                    <Button
                        data-testid={`ContentsTree.collapseAll`}
                        data-component-path={`${componentPath}.collapseAll`}
                        onClick={() =>
                            setCollapsed(
                                entries.filter((e) => e.id !== root && entries.some((c) => c.parent === e.id)).map((e) => e.id),
                            )
                        }
                    >
                        Collapse all
                    </Button>
                    <Button
                        data-testid={`ContentsTree.backToLesson`}
                        data-component-path={`${componentPath}.backToLesson`}
                        variant="outlined"
                        onClick={() => navigateTo(currentBookmark(progress), false)}
                    >
                        Back to lesson
                    </Button>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                    {reached} of {total} canonical subtopics reached (not mastery).{" "}
                    {indexes.filter((x) => isWithin(x.id, root)).length} available document(s). Examples are excluded from this
                    index.
                </Typography>
                <Divider sx={{ my: 1 }} />
                {render(rootEntry, 0)}
            </Paper>
        </ComponentScope>
    );
}
