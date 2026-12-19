import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { AllCommunityModule, type ColDef,ModuleRegistry, themeQuartz } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { useMemo } from "react";

import { useCourse } from "../app/courseContext";
import { currentBookmark, isWithin } from "../core/engine";
import type { QuizAttempt } from "../core/model";
import { selectProgress, useAppSelector } from "../store";
ModuleRegistry.registerModules([AllCommunityModule]);
interface ProgressRow {
    module: string;
    title: string;
    reached: number;
    total: number;
    documents: number;
    bookmark: string;
}
export function ProgressPage() {
    const componentPath = useComponentPath("ProgressPage");
    const { nodes, indexes, navigateTo } = useCourse();
    const progress = useAppSelector(selectProgress);

    const rows = useMemo(
        () =>
            nodes
                .filter((n) => n.kind === "Module")
                .map((n) => {
                    const sub = nodes.filter((s) => s.kind === "Subtopic" && isWithin(s.id, n.id));
                    const history = progress.histories[n.id] ?? [];
                    return {
                        module: n.id,
                        title: n.title,
                        reached: sub.filter((s) => history.includes(s.id)).length,
                        total: sub.length,
                        documents: indexes.filter((d) => isWithin(d.id, n.id)).length,
                        bookmark: history.at(-1) ?? "",
                    };
                }),
        [nodes, indexes, progress.histories],
    );

    const columns = useMemo<ColDef<ProgressRow>[]>(
        () => [
            { field: "module", headerName: "ID", width: 90 },
            { field: "title", headerName: "Module", flex: 1, minWidth: 210 },
            { field: "reached", headerName: "Reached", width: 110 },
            { field: "total", headerName: "Total", width: 90 },
            { field: "documents", headerName: "Documents", width: 115 },
            { field: "bookmark", headerName: "Bookmark", minWidth: 185, flex: 1 },
        ],
        [],
    );

    const quizColumns = useMemo<ColDef<QuizAttempt>[]>(
        () => [
            { field: "unitId", headerName: "Unit", flex: 1, minWidth: 135 },
            { field: "documentVersion", headerName: "Version", width: 100 },
            { field: "correct", headerName: "Correct", width: 100 },
            { field: "total", headerName: "Total", width: 90 },
            { field: "completedAt", headerName: "Completed (UTC)", flex: 1, minWidth: 190 },
        ],
        [],
    );

    return (
        <ComponentScope name="ProgressPage">
        <Stack data-testid={"ProgressPage"} data-component-path={componentPath} gap={2}>
            <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" gap={1} alignItems="center">
                    <Typography variant="h6" sx={{ flex: 1 }}>
                        Reading progress
                    </Typography>
                    <Button data-testid={`ProgressPage.resume`} data-component-path={`${componentPath}.resume`}
                        variant="contained"
                        onClick={() => navigateTo(currentBookmark(progress), false)}
                    >
                        Resume
                    </Button>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Reached means selected in reading order, not verified mastery. Double-click a
                    module row to resume it. All data is stored on this device.
                </Typography>
                <Box sx={{ height: 460, width: "100%" }}>
                    <AgGridReact<ProgressRow>
                        theme={themeQuartz}
                        rowData={rows}
                        columnDefs={columns}
                        defaultColDef={{ sortable: true, filter: true, resizable: true }}
                        getRowId={(p) => p.data.module}
                        onRowDoubleClicked={(event) => {
                            if (event.data)
                                navigateTo(
                                    event.data.bookmark || event.data.module,
                                    !event.data.bookmark,
                                );
                        }}
                    />
                </Box>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>
                    Completed scored assessments
                </Typography>
                <Box sx={{ height: 250, width: "100%" }}>
                    <AgGridReact<QuizAttempt>
                        theme={themeQuartz}
                        rowData={progress.attempts}
                        columnDefs={quizColumns}
                        getRowId={(p) => p.data.id}
                        defaultColDef={{ sortable: true, resizable: true }}
                    />
                </Box>
            </Paper>
        </Stack>
        </ComponentScope>
    );
}
