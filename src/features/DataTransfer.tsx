import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from "@mui/material";
import { useRef, useState } from "react";

import { useCourse } from "../app/courseContext";
import type { Snapshot } from "../core/model";
import { explanationSchema, parseSnapshot, parseTutorial } from "../core/schemas";
import { actions, selectLearning, useAppDispatch, useAppSelector } from "../store";

async function downloadJson(name: string, value: unknown) {
    if (Capacitor.isNativePlatform()) {
        const file = await Filesystem.writeFile({
            path: name,
            directory: Directory.Cache,
            encoding: Encoding.UTF8,
            data: JSON.stringify(value, null, 4) + "\n",
        });

        await Share.share({
            title: "C# Tutorial backup",
            files: [file.uri],
            dialogTitle: "Save or share JSON backup",
        });
        return;
    }
    const blob = new Blob([JSON.stringify(value, null, 4) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function DataTransfer() {
    const componentPath = useComponentPath("DataTransfer");
    const { indexes, navigateTo } = useCourse();
    const snapshot = useAppSelector(selectLearning);
    const dispatch = useAppDispatch();
    const input = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    const [pending, setPending] = useState<
        | { type: "backup"; value: Snapshot }
        | { type: "document"; value: ReturnType<typeof parseTutorial> }
        | null
    >(null);

    async function importFile(file: File) {
        setError("");
        setNotice("");
        try {
            if (file.size > 25 * 1024 * 1024) throw new Error("Import limit: 25 MiB per file.");
            const value: unknown = JSON.parse(await file.text());
            if (typeof value !== "object" || value === null)
                throw new Error("Expected a JSON object.");
            if ("progress" in value && "documents" in value) {
                setPending({ type: "backup", value: parseSnapshot(value) });
                return;
            }
            if ("kind" in value && value.kind === "explanation") {
                const explanation = explanationSchema.parse(value);
                if (!indexes.some((d) => d.examples.some((e) => e.id === explanation.exampleId)))
                    throw new Error("Import the owning tutorial document first.");
                dispatch(actions.saveExplanation(explanation));
                setNotice(`Saved explanation ${explanation.exampleId}.`);
                return;
            }
            const doc = parseTutorial(value);
            setPending({ type: "document", value: doc });
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    }

    async function exportBackup() {
        setError("");
        setNotice("");
        try {
            await downloadJson(
                `progress-export-${new Date().toISOString().slice(0, 10)}.json`,
                snapshot,
            );
            setNotice("Backup export requested.");
        } catch (e) {
            setError(`Backup export failed: ${String(e)}`);
        }
    }

    function confirm() {
        if (!pending) return;
        if (pending.type === "backup") {
            dispatch(actions.restore(pending.value));
            setNotice("Backup restored on this device.");
        } else {
            dispatch(actions.saveDocument(pending.value));
            setNotice(`Imported ${pending.value.id}.`);
            navigateTo(pending.value.id, false);
        }
        setPending(null);
    }
    return (
        <ComponentScope name="DataTransfer">
        <>
            <Button data-testid={"DataTransfer"} data-component-path={componentPath}
                color="inherit"
                onClick={() => {
                    setOpen(true);
                    setError("");
                    setNotice("");
                }}
            >
                Data
            </Button>
            <Dialog data-testid="DataTransfer.dialog" data-component-path={`${componentPath}.Dialog`}
                open={open}
                fullWidth
                maxWidth="sm"
                onClose={() => {
                    setPending(null);
                    setOpen(false);
                }}
            >
                <DialogTitle>JSON data and backups</DialogTitle>
                <DialogContent dividers>
                    <Stack gap={2}>
                        <Typography>
                            Export progress, imported tutorial documents, cached explanations and
                            completed assessments. Import a backup on another device to transfer the
                            state. Bundled curriculum and seed content are supplied by the
                            application release.
                        </Typography>
                        <Alert severity="info">
                            No remote writes or automatic synchronization. Backups may contain
                            private learning data; do not publish them in a public repository.
                        </Alert>
                        <input data-testid="DataTransfer.fileInput" data-component-path={`${componentPath}.FileInput`}
                            ref={input}
                            type="file"
                            accept=".json,application/json"
                            hidden
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void importFile(file);
                                e.target.value = "";
                            }}
                        />
                        <Button data-testid={`DataTransfer.export`} data-component-path={`${componentPath}.export`} variant="contained" onClick={() => void exportBackup()}>
                            Export complete backup
                        </Button>
                        <Button data-testid={`DataTransfer.import`} data-component-path={`${componentPath}.import`} variant="outlined" onClick={() => input.current?.click()}>
                            Import JSON document or backup
                        </Button>
                        <Typography variant="caption" color="text.secondary">
                            On Android the native share sheet is used for backup export. Use the
                            text copy fallback if sharing or downloading does not work.
                        </Typography>
                        <Button data-testid={`DataTransfer.copy`} data-component-path={`${componentPath}.copy`}
                            size="small"
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        JSON.stringify(snapshot, null, 4),
                                    );
                                    setNotice("Backup JSON copied.");
                                } catch {
                                    setError("Clipboard unavailable. Try the PWA on this device.");
                                }
                            }}
                        >
                            Copy backup JSON
                        </Button>
                        {pending && (
                            <Alert severity="warning">
                                {pending.type === "backup"
                                    ? "This will replace all current progress and imported documents on this device. Export a backup first if needed."
                                    : `Import ${pending.value.id} version ${pending.value.version}? This replaces any local override of that document.`}
                                <Stack direction="row" gap={1} sx={{ mt: 1 }}>
                                    <Button data-testid={`DataTransfer.confirm`} data-component-path={`${componentPath}.confirm`} variant="contained" onClick={confirm}>
                                        Confirm import
                                    </Button>
                                    <Button data-testid={`DataTransfer.cancel`} data-component-path={`${componentPath}.cancel`} onClick={() => setPending(null)}>Cancel</Button>
                                </Stack>
                            </Alert>
                        )}
                        {notice && <Alert severity="success">{notice}</Alert>}
                        {error && (
                            <Alert severity="error">
                                <Box
                                    sx={{
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere",
                                        maxHeight: 240,
                                        overflow: "auto",
                                    }}
                                >
                                    {error}
                                </Box>
                            </Alert>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button data-testid={`DataTransfer.close`} data-component-path={`${componentPath}.close`}
                        onClick={() => {
                            setPending(null);
                            setOpen(false);
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
        </ComponentScope>
    );
}
