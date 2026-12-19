import { Alert, AppBar, Box, Button, CircularProgress, Container, Stack, Toolbar, Typography } from "@mui/material";
import { useCallback, useMemo } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { bookmarkTarget, currentBookmark, knownOrder, mergeIndexes, moduleOf } from "../core/engine";
import type { CanonicalNode, DocumentIndex } from "../core/model";
import { DataTransfer } from "../features/DataTransfer";
import { ConfigurationPage } from "../pages/Configuration";
import { ContentsPage } from "../pages/Contents";
import { ProgressPage } from "../pages/Progress";
import { ReaderPage } from "../pages/Reader";
import { useCurriculumQuery, useManifestQuery } from "../services/dataApi";
import { actions, selectDocuments, selectPersistence, selectProgress, useAppDispatch, useAppSelector } from "../store";
import { CourseContext } from "./courseContext";
const noNodes: CanonicalNode[] = [];
const noDocuments: DocumentIndex[] = [];

export function App({ retrySave }: { retrySave: () => void }) {
    const componentPath = useComponentPath("App");
    const nav = useNavigate();
    const dispatch = useAppDispatch();

    const { data: curriculum, isError: curriculumError, refetch: retryCurriculum } = useCurriculumQuery();

    const { data: manifest, isError: manifestError, refetch: retryManifest } = useManifestQuery();
    const localDocs = useAppSelector(selectDocuments);
    const progress = useAppSelector(selectProgress);
    const persistence = useAppSelector(selectPersistence);
    const nodes = curriculum?.nodes ?? noNodes;
    const bundled = manifest?.documents ?? noDocuments;
    const indexes = useMemo(() => mergeIndexes(bundled, localDocs), [bundled, localDocs]);

    const mark = useCallback(
        (id: string, checked: boolean) => {
            if (!checked) {
                dispatch(actions.unselect(id));
                return;
            }
            const target = bookmarkTarget(id, indexes);
            const order = knownOrder(nodes, indexes, moduleOf(target));
            if (order.includes(target)) dispatch(actions.select({ id: target, order }));
        },

        [dispatch, nodes, indexes],
    );

    const navigateTo = useCallback(
        (id: string, select = true) => {
            if (select) mark(id, true);
            else if (nodes.some((n) => n.kind === "Module" && n.id === moduleOf(id)))
                dispatch(actions.activateModule(moduleOf(id)));
            nav(`/read/${encodeURIComponent(id)}`);
        },
        [mark, nav, nodes, dispatch],
    );

    const context = useMemo(
        () => ({
            nodes,
            indexes,
            bundled,
            contentVersion: manifest?.contentVersion ?? "",
            mark,
            navigateTo,
            retrySave,
        }),
        [nodes, indexes, bundled, manifest?.contentVersion, mark, navigateTo, retrySave],
    );

    if (curriculumError || manifestError)
        return (
            <Container sx={{ py: 4 }}>
                <Alert severity="error">
                    Canonical curriculum or manifest failed to load or validate. Check the bundled JSON files.
                </Alert>
                <Button data-testid={`App.retry`} data-component-path={`${componentPath}.retry`}
                    onClick={() => {
                        void retryCurriculum();
                        void retryManifest();
                    }}
                >
                    Retry
                </Button>
            </Container>
        );
    if (!curriculum || !manifest)
        return (
            <Box sx={{ p: 5, textAlign: "center" }}>
                <CircularProgress />
                <Typography>Loading and validating course data…</Typography>
            </Box>
        );
    return (
        <ComponentScope name="App">
        <CourseContext.Provider value={context}>
            <AppBar data-testid={"App"} data-component-path={componentPath} position="sticky" color="primary" elevation={0}>
                <Toolbar sx={{ gap: 0.5, flexWrap: "wrap", minHeight: 64 }}>
                    <Button data-testid={`App.home`} data-component-path={`${componentPath}.home`}
                        color="inherit"
                        onClick={() => navigateTo(currentBookmark(progress), false)}
                        sx={{ fontWeight: 800, fontSize: 16, mr: 1 }}
                    >
                        C# Tutorial
                    </Button>
                    <Box sx={{ flex: 1 }} />
                    <Button data-testid={`App.contents`} data-component-path={`${componentPath}.contents`} color="inherit" onClick={() => nav(`/contents/${progress.activeModule}`)}>
                        Contents
                    </Button>
                    <Button data-testid={`App.progress`} data-component-path={`${componentPath}.progress`} color="inherit" onClick={() => nav("/progress")}>
                        Progress
                    </Button>
                    <Button data-testid={`App.configuration`} data-component-path={`${componentPath}.configuration`} color="inherit" onClick={() => nav("/configuration")}>
                        Configuration
                    </Button>
                    <DataTransfer />
                </Toolbar>
            </AppBar>
            <Container maxWidth="lg" sx={{ py: { xs: 1.5, md: 3 } }}>
                <Stack gap={1.5}>
                    {(persistence.status === "error" || persistence.status === "disabled") && (
                        <Alert
                            severity="error"
                            action={persistence.status === "error" ? <Button data-testid={`App.retrySave`} data-component-path={`${componentPath}.retrySave`} onClick={retrySave}>Retry save</Button> : undefined}
                        >
                            {persistence.message}
                        </Alert>
                    )}
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 1,
                        }}
                    >
                        <Typography variant="caption" color="text.secondary">
                            Local-first · Content {manifest.contentVersion} · A037 baseline
                        </Typography>
                        <Typography variant="caption" color={persistence.status === "error" ? "error.main" : "text.secondary"}>
                            {persistence.message || "Local persistence ready"}
                        </Typography>
                    </Box>
                    <Routes>
                        <Route
                            path="/"
                            element={<Navigate replace to={`/read/${encodeURIComponent(currentBookmark(progress))}`} />}
                        />
                        <Route path="/read/:id" element={<ReaderPage />} />
                        <Route path="/contents/:module?" element={<ContentsPage />} />
                        <Route path="/progress" element={<ProgressPage />} />
                        <Route path="/configuration" element={<ConfigurationPage />} />
                        <Route path="*" element={<Navigate replace to="/" />} />
                    </Routes>
                </Stack>
            </Container>
        </CourseContext.Provider>
        </ComponentScope>
    );
}
